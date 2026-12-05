import { NextResponse } from "next/server";
import { MongoClient } from "mongodb";

export const runtime = "nodejs";

const uri = process.env.MONGODB_URI;
const globalForMongo = globalThis;

function getClientPromise() {
  if (!uri) return null;
  if (!globalForMongo._wedplanMongoClientPromise) {
    const client = new MongoClient(uri);
    globalForMongo._wedplanMongoClientPromise = client.connect();
  }
  return globalForMongo._wedplanMongoClientPromise;
}

async function getDb() {
  const clientPromise = getClientPromise();
  if (!clientPromise) return null;
  const client = await clientPromise;
  return client.db(process.env.MONGODB_DB_NAME || "wedplan_db");
}

function getGlobalTransactionsStore() {
  if (!globalThis.__wedplanTransactionsStore) {
    globalThis.__wedplanTransactionsStore = [
      {
        id: "TX-901",
        vendor: "Momo Inn Resort",
        plan: "Premium",
        amount: 2500,
        status: "Succeeded",
        date: "2026-11-22",
      },
    ];
  }
  return globalThis.__wedplanTransactionsStore;
}

export async function GET() {
  try {
    const db = await getDb();
    if (db) {
      const dbTransactions = await db
        .collection("transactions")
        .find({})
        .sort({ createdAt: -1 })
        .toArray();
      return NextResponse.json({ transactions: dbTransactions }, { status: 200 });
    }

    const transactions = getGlobalTransactionsStore();
    return NextResponse.json({ transactions }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Failed to load transactions" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const newTransaction = {
      id: body.id || `TX-${Date.now().toString().slice(-5)}`,
      vendor: body.vendor || "WedPlan Vendor",
      plan: body.plan || "Premium",
      amount: Number(body.amount || 2500),
      status: body.status || "Succeeded",
      date: body.date || new Date().toISOString().slice(0, 10),
      createdAt: new Date(),
    };

    const db = await getDb();
    if (db) {
      await db.collection("transactions").insertOne(newTransaction);
    } else {
      const store = getGlobalTransactionsStore();
      store.unshift(newTransaction);
    }

    return NextResponse.json(
      { id: newTransaction.id, transaction: newTransaction },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Failed to record transaction" },
      { status: 500 }
    );
  }
}

export async function PATCH() {
  return NextResponse.json(
    {
      message:
        "Forbidden: Payment records cannot be manually modified to mark a payment as successful.",
    },
    { status: 403 }
  );
}

export async function PUT() {
  return NextResponse.json(
    {
      message:
        "Forbidden: Payment records cannot be manually modified to mark a payment as successful.",
    },
    { status: 403 }
  );
}