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

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, originalHex] = storedHash.split(":");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const originalBuf = Buffer.from(originalHex, "hex");
  if (derivedBuf.length !== originalBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, originalBuf);
}

export async function POST(req) {
  try {
    const { phone: rawPhone, password } = await req.json();
    const phone = normalizePhone(rawPhone);

    if (!phone || !password) {
      return NextResponse.json(
        { message: "Phone number and password are required." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const user = await db.collection("user").findOne({ phoneNumber: phone });

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { message: "Invalid phone number or password." },
        { status: 401 }
      );
    }

    if (!user.phoneVerified) {
      return NextResponse.json(
        { message: "Please verify your phone OTP first to activate your account." },
        { status: 403 }
      );
    }

    if (user.isBlocked) {
      return NextResponse.json(
        { message: "Your account has been blocked. Please contact support." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        phoneNumber: user.phoneNumber,
        role: user.role || "Customer",
        isBlocked: Boolean(user.isBlocked),
      },
    });
  } catch (err) {
    console.error("login-phone error:", err);
    return NextResponse.json(
      { message: "Failed to sign in with phone number." },
      { status: 500 }
    );
  }
}