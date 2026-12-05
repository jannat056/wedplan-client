import { NextResponse } from "next/server";
import crypto from "crypto";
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

function verifyStripeSignature(rawBody, sigHeader, secret) {
  if (!rawBody || !sigHeader || !secret) return false;

  const parts = sigHeader.split(",").map((p) => p.trim());
  const timestampPart = parts.find((p) => p.startsWith("t="));
  const v1Signatures = parts
    .filter((p) => p.startsWith("v1="))
    .map((p) => p.slice(3));

  if (!timestampPart || v1Signatures.length === 0) return false;

  const timestamp = timestampPart.slice(2);
  const tsNum = Number(timestamp);
  if (!Number.isFinite(tsNum)) return false;

  // Reject stale webhooks older than 5 minutes
  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - tsNum) > 300) return false;

  const signedPayload = `${timestamp}.${rawBody}`;
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(signedPayload, "utf8")
    .digest("hex");

  const expectedBuf = Buffer.from(expectedSig, "utf8");

  return v1Signatures.some((sig) => {
    const sigBuf = Buffer.from(sig, "utf8");
    if (sigBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(sigBuf, expectedBuf);
  });
}

function buildUserFilter(userId, email) {
  const conditions = [];
  const cleanId = String(userId || "").trim();
  const cleanEmail = String(email || "").trim().toLowerCase();

  if (cleanId) {
    conditions.push({ id: cleanId });
    if (ObjectId.isValid(cleanId) && String(new ObjectId(cleanId)) === cleanId) {
      conditions.push({ _id: new ObjectId(cleanId) });
    }
  }
  if (cleanEmail) {
    conditions.push({ email: cleanEmail });
  }

  return conditions.length > 0 ? { $or: conditions } : null;
}

export async function POST(request) {
  try {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!webhookSecret) {
      return NextResponse.json(
        { message: "STRIPE_WEBHOOK_SECRET is not configured." },
        { status: 500 }
      );
    }

    const rawBody = await request.text();
    const sigHeader = request.headers.get("stripe-signature");

    if (!verifyStripeSignature(rawBody, sigHeader, webhookSecret)) {
      return NextResponse.json(
        { message: "Invalid Stripe webhook signature." },
        { status: 400 }
      );
    }

    const event = JSON.parse(rawBody);

    if (event.type === "checkout.session.completed") {
      const session = event.data?.object || {};
      const sessionId = String(session.id || "").trim();
      const metadata = session.metadata || {};
      const amount =
        typeof session.amount_total === "number"
          ? session.amount_total / 100
          : Number(metadata.amount || 0);
      const currency = (session.currency || metadata.currency || "bdt").toUpperCase();

      const db = await getDb();
      const transactionsCol = db.collection("transactions");
      const usersCol = db.collection("users");
      const bookingsCol = db.collection("bookings");

      const txResult = await transactionsCol.updateOne(
        { stripeSessionId: sessionId },
        {
          $setOnInsert: {
            id: `TXN-${Date.now().toString().slice(-6)}`,
            stripeEventId: event.id,
            stripeSessionId: sessionId,
            type: metadata.type || "subscription",
            vendorId: metadata.vendorId || null,
            vendorEmail: (metadata.vendorEmail || session.customer_email || "").toLowerCase() || null,
            vendor: metadata.vendorName || metadata.vendorEmail || "WedPlan Vendor",
            customerId: metadata.customerId || null,
            customerName: metadata.customerName || null,
            plan: metadata.plan || metadata.planName || null,
            amount,
            currency,
            status: "Paid",
            createdAt: new Date(),
          },
        },
        { upsert: true }
      );

      // Avoid duplicating side effects on retried webhook deliveries
      if (txResult.upsertedCount === 0) {
        return NextResponse.json({ received: true, duplicate: true }, { status: 200 });
      }

      if (metadata.type === "booking") {
        await bookingsCol.insertOne({
          id: `BKG-${Date.now().toString().slice(-6)}`,
          serviceId: metadata.serviceId || "",
          serviceName: metadata.serviceName || metadata.venue || "Wedding Service",
          vendorId: metadata.vendorId || "",
          vendorName: metadata.vendorName || "WedPlan Vendor",
          customerId: metadata.customerId || metadata.phone || metadata.customerName || "",
          customerName: metadata.customerName || "Customer",
          phone: metadata.phone || "",
          eventDate: metadata.eventDate || "",
          eventLocation: metadata.district || metadata.eventLocation || "Bangladesh",
          price: amount,
          paymentMethod: "Stripe Card",
          paymentStatus: "Paid",
          stripeSessionId: sessionId,
          status: "Pending",
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      } else {
        const plan = metadata.plan || metadata.planName || "Premium";
        const vendorEmail = (
          metadata.vendorEmail ||
          session.customer_details?.email ||
          session.customer_email ||
          ""
        )
          .trim()
          .toLowerCase();
        const vendorId = String(metadata.vendorId || "").trim();
        const userFilter = buildUserFilter(vendorId, vendorEmail);

        if (userFilter) {
          const expiresAt = new Date();
          expiresAt.setDate(expiresAt.getDate() + 30);

          await usersCol.updateOne(userFilter, {
            $set: {
              subscriptionPlan: plan,
              subscriptionStatus: "active",
              subscriptionExpiresAt: expiresAt,
              updatedAt: new Date(),
            },
          });
        }
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (err) {
    console.error("Stripe webhook error:", err);
    return NextResponse.json(
      { message: "Webhook handling failed." },
      { status: 500 }
    );
  }
}