import { NextResponse, connection } from "next/server";
import crypto from "crypto";
import { MongoClient, ObjectId } from "mongodb";
import { auth } from "@/lib/auth";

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

function verifyPhoneSessionToken(token) {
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

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (!payload?.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

async function resolveAuthenticatedUserId(req) {
  try {
    if (auth?.api?.getSession) {
      const session = await auth.api.getSession({ headers: req.headers });
      if (session?.user?.id) return session.user.id;
    }
  } catch {
    // Fallback to phone session cookie
  }

  const token = req.cookies.get("wedplan_phone_session")?.value;
  const payload = verifyPhoneSessionToken(token);
  return payload?.userId || null;
}

  export async function PATCH(req) {
  await connection();
  try {
    const userId = await resolveAuthenticatedUserId(req);
    if (!userId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const nextName = typeof body?.name === "string" ? body.name.trim() : undefined;
    const nextImage = typeof body?.image === "string" ? body.image.trim() : undefined;

    const updateFields = {};
    if (nextName !== undefined) {
      if (!nextName) {
        return NextResponse.json({ message: "Name cannot be empty." }, { status: 400 });
      }
      updateFields.name = nextName;
    }
    if (nextImage !== undefined) {
      updateFields.image = nextImage;
    }
    if (Object.keys(updateFields).length === 0) {
      return NextResponse.json({ message: "Nothing to update." }, { status: 400 });
    }

    updateFields.updatedAt = new Date();

    const db = await getDb();
    const usersCollection = db.collection("user");

    const filter = ObjectId.isValid(userId)
      ? { $or: [{ id: userId }, { _id: new ObjectId(userId) }] }
      : { id: userId };

    const result = await usersCollection.findOneAndUpdate(
      filter,
      { $set: updateFields },
      { returnDocument: "after" }
    );

    const updatedUser = result?.value || result;
    if (!updatedUser) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      user: {
        id: updatedUser.id || String(updatedUser._id),
        name: updatedUser.name,
        email: updatedUser.email || null,
        phoneNumber: updatedUser.phoneNumber || null,
        image: updatedUser.image || "",
        role: updatedUser.role || "Customer",
        isBlocked: Boolean(updatedUser.isBlocked),
      },
    });
  } catch (err) {
    console.error("PATCH /api/profile error:", err);
    return NextResponse.json(
      { message: "Failed to update profile in database." },
      { status: 500 }
    );
  }
}
