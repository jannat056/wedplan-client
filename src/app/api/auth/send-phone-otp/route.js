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

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export async function POST(req) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const phone = normalizePhone(body.phone);
    const password = String(body.password || "");
    const role = body.role === "Vendor" ? "Vendor" : "Customer";
    const image = body.image ? String(body.image).trim() : null;

    if (!name || !phone || !password) {
      return NextResponse.json(
        { message: "Name, phone number, and password are required." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const usersCol = db.collection("user");
    const otpCol = db.collection("phone_otps");

    const existingVerified = await usersCol.findOne({
      phoneNumber: phone,
      phoneVerified: true,
    });

    if (existingVerified) {
      return NextResponse.json(
        { message: "An account with this phone number already exists. Please sign in." },
        { status: 409 }
      );
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await otpCol.updateOne(
      { phone, purpose: "signup" },
      {
        $set: {
          phone,
          purpose: "signup",
          otp,
          expiresAt,
          pendingUser: {
            name,
            phoneNumber: phone,
            passwordHash: hashPassword(password),
            role,
            image,
            phoneVerified: false,
            isBlocked: false,
            subscriptionPlan: "Free",
            createdAt: new Date(),
          },
        },
      },
      { upsert: true }
    );

    console.log(`[WedPlan Phone OTP] Phone: ${phone} | Purpose: signup | OTP: ${otp}`);

    return NextResponse.json({
      success: true,
      message: "6-digit phone verification code sent.",
    });
  } catch (err) {
    console.error("send-phone-otp error:", err);
    return NextResponse.json(
      { message: "Failed to send phone verification code." },
      { status: 500 }
    );
  }
}