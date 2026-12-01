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

async function getDb() {
  const clientPromise = getClientPromise();
  if (!clientPromise) return null;
  const client = await clientPromise;
  return client.db(process.env.MONGODB_DB_NAME || "wedplan_db");
}

function buildServiceFilter(serviceId) {
  const cleanId = String(serviceId || "").trim();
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

export async function GET(request) {
  try {
    const db = await getDb();
    if (!db) {
      return NextResponse.json({ bookings: [] }, { status: 200 });
    }

    const { searchParams } = new URL(request.url);
    const vendorId = String(searchParams.get("vendorId") || "").trim();
    const customerId = String(searchParams.get("customerId") || "").trim();
    const serviceId = String(searchParams.get("serviceId") || "").trim();

    const query = {};
    if (vendorId) {
      query.vendorId = vendorId;
    }
    if (customerId) {
      query.customerId = customerId;
    }
    if (serviceId) {
      query.serviceId = serviceId;
    }

    const docs = await db
      .collection("bookings")
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json(
      { bookings: docs.map(serializeBooking) },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Failed to load bookings" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const db = await getDb();
    if (!db) {
      return NextResponse.json(
        { message: "Database is not configured" },
        { status: 500 }
      );
    }

    const body = await request.json();
    const serviceId = String(body.serviceId || "").trim();
    const customerId = String(body.customerId || "").trim();
    const customerName = String(body.customerName || "Customer").trim();
    const eventDate = String(body.eventDate || "").trim();
    const eventLocation = String(body.eventLocation || "").trim();
    const message = String(body.message || "").trim();

    if (!serviceId || !customerId || !eventDate || !eventLocation) {
      return NextResponse.json(
        {
          message:
            "serviceId, customerId, eventDate, and eventLocation are required.",
        },
        { status: 400 }
      );
    }

    const serviceFilter = buildServiceFilter(serviceId);
    const serviceDoc = serviceFilter
      ? await db.collection("services").findOne(serviceFilter)
      : null;

    if (!serviceDoc) {
      return NextResponse.json(
        { message: "Selected service was not found." },
        { status: 404 }
      );
    }

    const serviceStatus = String(serviceDoc.status || "").toLowerCase();
    const serviceActive =
      serviceDoc.active === undefined ? true : Boolean(serviceDoc.active);

    if (serviceStatus !== "approved" || !serviceActive) {
      return NextResponse.json(
        {
          message: "Only approved and active services can be booked.",
        },
        { status: 400 }
      );
    }

    const vendorKey = String(
      serviceDoc.vendorId || serviceDoc.vendorEmail || body.vendorId || ""
    ).trim();

    if (vendorKey && vendorKey.toLowerCase() === customerId.toLowerCase()) {
      return NextResponse.json(
        { message: "Vendors cannot book their own services." },
        { status: 403 }
      );
    }

    const normalizedServiceId = String(serviceDoc.id || serviceDoc._id);
    const duplicate = await db.collection("bookings").findOne({
      serviceId: { $in: [serviceId, normalizedServiceId] },
      customerId,
      eventDate,
      status: { $in: ["Pending", "Accepted"] },
    });

    if (duplicate) {
      return NextResponse.json(
        {
          message:
            "You already have an active or pending booking request for this service on this date.",
        },
        { status: 409 }
      );
    }

    const bookingDoc = {
      id: `BKG-${Date.now().toString().slice(-6)}`,
      serviceId: normalizedServiceId,
      serviceName:
        serviceDoc.serviceName ||
        serviceDoc.name ||
        body.serviceName ||
        "Wedding Service",
      vendorId: vendorKey,
      vendorName:
        serviceDoc.vendorName ||
        serviceDoc.vendor ||
        body.vendorName ||
        "WedPlan Vendor",
      customerId,
      customerName,
      eventDate,
      eventLocation,
      message,
      image:
        body.image ||
        serviceDoc.image ||
        (Array.isArray(serviceDoc.images) && serviceDoc.images[0]) ||
        "",
      price: Number(serviceDoc.price) || 0,
      status: "Pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const insertResult = await db.collection("bookings").insertOne(bookingDoc);
    const savedBooking = serializeBooking({
      ...bookingDoc,
      _id: insertResult.insertedId,
    });

    return NextResponse.json(
      { booking: savedBooking, id: savedBooking.id },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Failed to create booking request" },
      { status: 500 }
    );
  }
}