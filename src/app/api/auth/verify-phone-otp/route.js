import { NextResponse } from "next/server";
import crypto from "crypto";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const globalForMongo = globalThis;

function getClientPromise() {
  if (!uri) {
    throw new Error("MONGODB_URI is missing in .env.local");
  }
  if (!globalForMongo._wedplanMongoClientPromise) {
    const client = new MongoClient(uri);
    globalForMongo._wedplanMongoClientPromise = client.connect();
  }
  return globalForMongo._wedplanMongoClientPromise;
}

async function getDb() {
  const client = await getClientPromise();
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
    if (!record || String(record.otp).trim() !== otp) {
      return NextResponse.json(
        { verified: false, message: "Invalid verification code." },
        { status: 400 }
      );
    }

    if (record.expiresAt && new Date() > new Date(record.expiresAt)) {
      return NextResponse.json(
        { verified: false, message: "Verification code expired. Please resend OTP." },
        { status: 400 }
      );
    }

    const pending = record.pendingUser || {};
    const existingUser = await usersCol.findOne({ phoneNumber: phone });
    const userId = existingUser?.id || crypto.randomUUID();
    const role = pending.role || existingUser?.role || "Customer";

    const insertFields = {
      id: userId,
      name: pending.name || existingUser?.name || "WedPlan User",
      email: existingUser?.email || `${phone.replace(/\+/g, "")}@phone.wedplan.local`,
      emailVerified: existingUser?.emailVerified ?? false,
      phoneNumber: phone,
      passwordHash: pending.passwordHash || existingUser?.passwordHash || null,
      role,
      image: pending.image ?? existingUser?.image ?? null,
      isBlocked: existingUser?.isBlocked ?? false,
      subscriptionPlan: existingUser?.subscriptionPlan || "Free",
      createdAt: existingUser?.createdAt || new Date(),
    };

    await usersCol.updateOne(
      { phoneNumber: phone },
      {
        $setOnInsert: insertFields,
        $set: {
          phoneVerified: true,
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    );

    await otpCol.deleteOne({ _id: record._id });

    return NextResponse.json({
      verified: true,
      message: "Phone number verified and account activated.",
      user: {
        id: insertFields.id,
        name: insertFields.name,
        phoneNumber: insertFields.phoneNumber,
        role: insertFields.role,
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