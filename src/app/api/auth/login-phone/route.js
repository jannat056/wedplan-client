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

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, originalHex] = storedHash.split(":");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const originalBuf = Buffer.from(originalHex, "hex");
  if (derivedBuf.length !== originalBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, originalBuf);
}

function createSessionToken(payload) {
  const secret =
    process.env.BETTER_AUTH_SECRET || process.env.AUTH_SECRET || "dev-wedplan-secret";
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", secret)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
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

    const role = user.role || "Customer";
    const safeUser = {
      id: user.id || String(user._id),
      name: user.name,
      email: user.email,
      phoneNumber: user.phoneNumber,
      image: user.image || null,
      role,
      isBlocked: Boolean(user.isBlocked),
      subscriptionPlan: user.subscriptionPlan || "Free",
    };

    const token = createSessionToken({
      userId: safeUser.id,
      phoneNumber: safeUser.phoneNumber,
      role: safeUser.role,
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    const res = NextResponse.json({
      success: true,
      user: safeUser,
    });

    res.cookies.set("wedplan_phone_session", token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      secure: process.env.NODE_ENV === "production",
    });

    return res;
  } catch (err) {
    console.error("login-phone error:", err);
    return NextResponse.json(
      { message: "Failed to sign in with phone number." },
      { status: 500 }
    );
  }
}