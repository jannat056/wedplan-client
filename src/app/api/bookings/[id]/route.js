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

function buildBookingFilter(id) {
  const cleanId = String(id || "").trim();
  if (!cleanId) return null;

  const conditions = [{ id: cleanId }];
  if (ObjectId.isValid(cleanId) && String(new ObjectId(cleanId)) === cleanId) {
    conditions.push({ _id: new ObjectId(cleanId) });
  }
  return { $or: conditions };
}

function isSameCustomer(booking, actorId, actorEmail) {
  const cleanActorId = String(actorId || "").trim().toLowerCase();
  const cleanActorEmail = String(actorEmail || "").trim().toLowerCase();
  const bookingCustomerId = String(booking?.customerId || "").trim().toLowerCase();
  const bookingCustomerEmail = String(booking?.customerEmail || "").trim().toLowerCase();

  if (cleanActorId && bookingCustomerId && cleanActorId === bookingCustomerId) {
    return true;
  }
  if (cleanActorEmail && bookingCustomerEmail && cleanActorEmail === bookingCustomerEmail) {
    return true;
  }
  if (cleanActorEmail && bookingCustomerId && cleanActorEmail === bookingCustomerId) {
    return true;
  }
  return false;
}

export async function PATCH(request, context) {
  try {
    const params = await context.params;
    const bookingId = params?.id;
    const filter = buildBookingFilter(bookingId);

    if (!filter) {
      return NextResponse.json({ message: "Invalid booking ID." }, { status: 400 });
    }

    const body = await request.json().catch(() => ({}));
    const action = String(body.action || body.status || "").trim().toLowerCase();
    const actorId = body.customerId || body.userId || "";
    const actorEmail = body.customerEmail || body.email || "";

    const db = await getDb();
    const bookingsCol = db.collection("bookings");
    const booking = await bookingsCol.findOne(filter);

    if (!booking) {
      return NextResponse.json({ message: "Booking not found." }, { status: 404 });
    }

    if (action === "cancel" || action === "cancelled") {
      if (!isSameCustomer(booking, actorId, actorEmail)) {
        return NextResponse.json(
          { message: "Forbidden: You cannot cancel another customer's booking." },
          { status: 403 }
        );
      }

      const currentStatus = String(booking.status || "Pending");
      if (currentStatus !== "Pending") {
        return NextResponse.json(
          {
            message: `Cannot cancel a booking that is already ${currentStatus}. Only Pending bookings can be cancelled.`,
          },
          { status: 400 }
        );
      }

      await bookingsCol.updateOne(
        { _id: booking._id },
        {
          $set: {
            status: "Cancelled",
            cancelledAt: new Date(),
            updatedAt: new Date(),
          },
        }
      );

      const updated = await bookingsCol.findOne({ _id: booking._id });
      return NextResponse.json(
        { message: "Booking cancelled successfully.", booking: updated },
        { status: 200 }
      );
    }

    return NextResponse.json(
      { message: "Unsupported booking update action." },
      { status: 400 }
    );
  } catch (error) {
    console.error("PATCH /api/bookings/[id] error:", error);
    return NextResponse.json(
      { message: error.message || "Failed to update booking." },
      { status: 500 }
    );
  }
}

export async function DELETE(request, context) {
  try {
    const params = await context.params;
    const bookingId = params?.id;
    const filter = buildBookingFilter(bookingId);

    if (!filter) {
      return NextResponse.json({ message: "Invalid booking ID." }, { status: 400 });
    }

    const { searchParams } = new URL(request.url);
    const actorId = searchParams.get("customerId") || "";
    const actorEmail = searchParams.get("customerEmail") || "";

    const db = await getDb();
    const bookingsCol = db.collection("bookings");
    const booking = await bookingsCol.findOne(filter);

    if (!booking) {
      return NextResponse.json({ message: "Booking not found." }, { status: 404 });
    }

    if (!isSameCustomer(booking, actorId, actorEmail)) {
      return NextResponse.json(
        { message: "Forbidden: You cannot cancel another customer's booking." },
        { status: 403 }
      );
    }

    const currentStatus = String(booking.status || "Pending");
    if (currentStatus !== "Pending") {
      return NextResponse.json(
        {
          message: `Cannot cancel a booking that is already ${currentStatus}. Only Pending bookings can be cancelled.`,
        },
        { status: 400 }
      );
    }

    await bookingsCol.updateOne(
      { _id: booking._id },
      {
        $set: {
          status: "Cancelled",
          cancelledAt: new Date(),
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json(
      { message: "Booking cancelled successfully.", status: "Cancelled" },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE /api/bookings/[id] error:", error);
    return NextResponse.json(
      { message: error.message || "Failed to cancel booking." },
      { status: 500 }
    );
  }
}