import { NextResponse } from "next/server";
import crypto from "crypto";
import { MongoClient } from "mongodb";

export const dynamic = "force-dynamic";

const uri = process.env.MONGODB_URI;
const globalForMongo = globalThis;

function getClientPromise() {
  if (!uri) throw new Error("MONGODB_URI is missing in .env.local");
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

function verifySessionToken(token) {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  const secret =
    process.env.BETTER_AUTH_SECRET || process.env.AUTH_SECRET || "dev-wedplan-secret";
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
  if (!payload?.exp || Date.now() > payload.exp) return null;
  return payload;
}

export async function GET(req) {
  try {
    const token = req.cookies.get("wedplan_phone_session")?.value;
    const payload = verifySessionToken(token);
    if (!payload?.userId) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    const db = await getDb();
    const user = await db.collection("user").findOne({ id: payload.userId });
    if (!user || user.isBlocked) {
      return NextResponse.json({ user: null }, { status: 401 });
    }

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        image: user.image || null,
        role: user.role || payload.role || "Customer",
        isBlocked: Boolean(user.isBlocked),
        subscriptionPlan: user.subscriptionPlan || "Free",
      },
    });
  } catch (err) {
    console.error("phone-session error:", err);
    return NextResponse.json({ user: null }, { status: 500 });
  }
}
