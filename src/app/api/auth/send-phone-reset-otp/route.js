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
    const { phone: rawPhone, otp, newPassword } = await req.json();
    const phone = normalizePhone(rawPhone);
    const cleanOtp = String(otp || "").trim();
    const pwd = String(newPassword || "");

    if (!phone || cleanOtp.length !== 6 || pwd.length < 6) {
      return NextResponse.json(
        { message: "Phone number, 6-digit OTP, and valid new password are required." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const otpCol = db.collection("phone_otps");
    const record = await otpCol.findOne({ phone, purpose: "reset-password" });

    if (!record || record.otp !== cleanOtp) {
      return NextResponse.json(
        { message: "Invalid or expired reset OTP." },
        { status: 400 }
      );
    }

    if (new Date() > new Date(record.expiresAt)) {
      return NextResponse.json(
        { message: "Reset OTP expired. Please request a new code." },
        { status: 400 }
      );
    }

    await db.collection("user").updateOne(
      { phoneNumber: phone },
      {
        $set: {
          passwordHash: hashPassword(pwd),
          phoneVerified: true,
          updatedAt: new Date(),
        },
      }
    );

    await otpCol.deleteOne({ _id: record._id });

    return NextResponse.json({
      success: true,
      message: "Password reset successful. You can now log in.",
    });
  } catch (err) {
    console.error("reset-phone-password error:", err);
    return NextResponse.json(
      { message: "Failed to reset password." },
      { status: 500 }
    );
  }
}