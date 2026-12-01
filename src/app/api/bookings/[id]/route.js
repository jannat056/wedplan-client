import { NextResponse } from "next/server";
import { MongoClient, ObjectId } from "mongodb";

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

async function getBookingsCollection() {
  const clientPromise = getClientPromise();
  if (!clientPromise) return null;
  const client = await clientPromise;
  return client
    .db(process.env.MONGODB_DB_NAME || "wedplan_db")
    .collection("bookings");
}

function buildBookingFilter(id) {
  const cleanId = String(id || "").trim();
  if (!cleanId) return null;
  if (ObjectId.isValid(cleanId) && String(new ObjectId(cleanId)) === cleanId) {
    return { $or: [{ _id: new ObjectId(cleanId) }, { id: cleanId }] };
  }
  return { id: cleanId };
}

function serializeBooking(doc) {
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return {
    ...rest,
    id: rest.id || String(_id),
    _id: String(_id),
  };
}

export async function GET(_request, context) {
  try {
    const { id } = await context.params;
    const filter = buildBookingFilter(id);
    if (!filter) {
      return NextResponse.json({ message: "Invalid booking ID" }, { status: 400 });
    }

    const col = await getBookingsCollection();
    if (!col) {
      return NextResponse.json(
        { message: "Database is not configured" },
        { status: 500 }
      );
    }

    const doc = await col.findOne(filter);
    if (!doc) {
      return NextResponse.json({ message: "Booking not found" }, { status: 404 });
    }

    return NextResponse.json(
      { booking: serializeBooking(doc) },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Failed to load booking" },
      { status: 500 }
    );
  }
}

export async function PATCH(request, context) {
  try {
    const { id } = await context.params;
    const filter = buildBookingFilter(id);
    if (!filter) {
      return NextResponse.json({ message: "Invalid booking ID" }, { status: 400 });
    }

    const body = await request.json().catch(() => ({}));
    const nextStatus = String(body.status || "").trim();

    if (!["Accepted", "Rejected"].includes(nextStatus)) {
      return NextResponse.json(
        { message: "Status must be either 'Accepted' or 'Rejected'." },
        { status: 400 }
      );
    }

    const col = await getBookingsCollection();
    if (!col) {
      return NextResponse.json(
        { message: "Database is not configured" },
        { status: 500 }
      );
    }

    const existing = await col.findOne(filter);
    if (!existing) {
      return NextResponse.json({ message: "Booking not found" }, { status: 404 });
    }

    const currentStatus = String(existing.status || "Pending");
    if (currentStatus !== "Pending") {
      return NextResponse.json(
        {
          message: `Booking is already '${currentStatus}' and cannot be changed.`,
        },
        { status: 409 }
      );
    }

    const result = await col.findOneAndUpdate(
      { _id: existing._id },
      { $set: { status: nextStatus, updatedAt: new Date() } },
      { returnDocument: "after" }
    );

    const updatedDoc = result?.value || result;
    return NextResponse.json(
      { booking: serializeBooking(updatedDoc) },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Failed to update booking" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, context) {
  try {
    const { id } = await context.params;
    const filter = buildBookingFilter(id);
    if (!filter) {
      return NextResponse.json({ message: "Invalid booking ID" }, { status: 400 });
    }

    const col = await getBookingsCollection();
    if (!col) {
      return NextResponse.json(
        { message: "Database is not configured" },
        { status: 500 }
      );
    }

    const existing = await col.findOne(filter);
    if (!existing) {
      return NextResponse.json({ message: "Booking not found" }, { status: 404 });
    }

    await col.deleteOne({ _id: existing._id });
    return NextResponse.json(
      { deleted: serializeBooking(existing) },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Failed to delete booking" },
      { status: 500 }
    );
  }
}