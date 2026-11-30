import { NextResponse } from "next/server";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const globalForMongo = globalThis;

async function getDb() {
  if (!uri) throw new Error("MONGODB_URI is missing in .env.local");
  const client = globalForMongo._wedplanMongoClient || new MongoClient(uri);
  if (!globalForMongo._wedplanMongoClient) {
    globalForMongo._wedplanMongoClient = client;
  }
  await client.connect();
  return client.db(process.env.MONGODB_DB_NAME || "wedplan_db");
}

function normalizePhone(rawPhone) {
  const cleaned = String(rawPhone || "").replace(/[^\d+]/g, "").trim();
  if (cleaned.startsWith("+")) return cleaned;
  if (cleaned.startsWith("01") && cleaned.length === 11) return `+88${cleaned}`;
  return cleaned;
}

export async function POST(req) {
  try {
    const { phone: rawPhone } = await req.json();
    const phone = normalizePhone(rawPhone);

    if (!phone) {
      return NextResponse.json(
        { message: "Phone number is required." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const user = await db.collection("user").findOne({ phoneNumber: phone });

    if (!user) {
      return NextResponse.json(
        { message: "No account found with this phone number." },
        { status: 404 }
      );
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await db.collection("phone_otps").updateOne(
      { phone, purpose: "reset-password" },
      { $set: { phone, purpose: "reset-password", otp, expiresAt } },
      { upsert: true }
    );

    console.log(`[WedPlan Phone Reset OTP] Phone: ${phone} | OTP: ${otp}`);

    return NextResponse.json({
      success: true,
      message: "6-digit password reset code sent.",
    });
  } catch (err) {
    console.error("send-phone-reset-otp error:", err);
    return NextResponse.json(
      { message: "Failed to send reset code." },
      { status: 500 }
    );
  }
}