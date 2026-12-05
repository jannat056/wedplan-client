import { NextResponse } from "next/server";
import { MongoClient, ObjectId } from "mongodb";

export const runtime = "nodejs";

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

function buildUserFilter(id) {
  const cleanId = String(id || "").trim();
  if (!cleanId) return null;
  const conditions = [{ id: cleanId }, { email: cleanId.toLowerCase() }];
  if (ObjectId.isValid(cleanId) && String(new ObjectId(cleanId)) === cleanId) {
    conditions.push({ _id: new ObjectId(cleanId) });
  }
  return { $or: conditions };
}

export async function PATCH(request, context) {
  try {
    const params = await context.params;
    const filter = buildUserFilter(params?.id);
    if (!filter) {
      return NextResponse.json({ message: "Invalid user ID." }, { status: 400 });
    }

    const body = await request.json().catch(() => ({}));
    if (typeof body.isBlocked !== "boolean") {
      return NextResponse.json(
        { message: "Boolean field isBlocked is required." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const usersCol = db.collection("users");
    const targetUser = await usersCol.findOne(filter);

    if (!targetUser) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    if (String(targetUser.role || "").trim().toLowerCase() === "admin") {
      return NextResponse.json(
        { message: "Admin accounts cannot be blocked." },
        { status: 403 }
      );
    }

    await usersCol.updateOne(
      { _id: targetUser._id },
      {
        $set: {
          isBlocked: body.isBlocked,
          updatedAt: new Date(),
        },
      }
    );

    const updated = await usersCol.findOne(
      { _id: targetUser._id },
      { projection: { password: 0 } }
    );

    return NextResponse.json(
      {
        message: body.isBlocked ? "User blocked." : "User unblocked.",
        user: updated,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH /api/admin/users/[id] error:", error);
    return NextResponse.json(
      { message: error.message || "Failed to update user status." },
      { status: 500 }
    );
  }
}