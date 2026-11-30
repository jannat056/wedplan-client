import { NextResponse } from "next/server";
import crypto from "crypto";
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
    const body = await req.json();
    const phone = normalizePhone(body.phone);
    const otp = String(body.otp || "").trim();

    if (!phone || otp.length !== 6) {
      return NextResponse.json(
        { verified: false, message: "Valid phone number and 6-digit OTP are required." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const otpCol = db.collection("phone_otps");
    const usersCol = db.collection("user");

    const record = await otpCol.findOne({ phone, purpose: "signup" });
    if (!record || record.otp !== otp) {
      return NextResponse.json(
        { verified: false, message: "Invalid verification code." },
        { status: 400 }
      );
    }

    if (new Date() > new Date(record.expiresAt)) {
      return NextResponse.json(
        { verified: false, message: "Verification code expired. Please resend OTP." },
        { status: 400 }
      );
    }

    const userId = crypto.randomUUID();
    const newUser = {
      id: userId,
      name: record.pendingUser.name,
      email: `${phone.replace(/\+/g, "")}@phone.wedplan.local`,
      emailVerified: false,
      phoneNumber: phone,
      phoneVerified: true,
      passwordHash: record.pendingUser.passwordHash,
      role: record.pendingUser.role,
      image: record.pendingUser.image,
      isBlocked: false,
      subscriptionPlan: "Free",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await usersCol.updateOne(
      { phoneNumber: phone },
      { $setOnInsert: newUser, $set: { phoneVerified: true, updatedAt: new Date() } },
      { upsert: true }
    );

    await otpCol.deleteOne({ _id: record._id });

    return NextResponse.json({
      verified: true,
      message: "Phone number verified and account activated.",
      user: {
        id: newUser.id,
        name: newUser.name,
        phoneNumber: newUser.phoneNumber,
        role: newUser.role,
      },
    });
  } catch (err) {
    console.error("verify-phone-otp error:", err);
    return NextResponse.json(
      { verified: false, message: "Failed to verify OTP." },
      { status: 500 }
    );
  }
}