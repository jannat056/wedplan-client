import { NextResponse } from "next/server";
import { MongoClient, ObjectId } from "mongodb";
import { WEDPLAN_SERVICES } from "@/data/services";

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

async function getServicesCollection() {
  const clientPromise = getClientPromise();
  if (!clientPromise) return null;
  const client = await clientPromise;
  return client.db(process.env.MONGODB_DB_NAME || "wedplan_db").collection("services");
}

function buildIdFilter(id) {
  const cleanId = String(id || "").trim();
  if (!cleanId) return null;
  if (ObjectId.isValid(cleanId) && String(new ObjectId(cleanId)) === cleanId) {
    return { $or: [{ _id: new ObjectId(cleanId) }, { id: cleanId }] };
  }
  return { id: cleanId };
}

function serializeService(doc) {
  if (!doc) return null;
  const { _id, ...rest } = doc;
  const id = rest.id || String(_id);
  const images = Array.isArray(rest.images)
    ? rest.images
    : rest.image
    ? [rest.image]
    : [];
  return {
    ...rest,
    id,
    _id: String(_id),
    images,
    image: rest.image || images[0] || "",
  };
}

export async function GET(_request, context) {
  try {
    const { id } = await context.params;
    const filter = buildIdFilter(id);
    if (!filter) {
      return NextResponse.json({ message: "Invalid service ID" }, { status: 400 });
    }

    const col = await getServicesCollection();
    if (col) {
      const doc = await col.findOne(filter);
      if (doc) {
        return NextResponse.json({ service: serializeService(doc) }, { status: 200 });
      }
    }

    const fallback = (WEDPLAN_SERVICES || []).find(
      (item) => String(item.id) === String(id)
    );
    if (!fallback) {
      return NextResponse.json({ message: "Service not found" }, { status: 404 });
    }

    return NextResponse.json({ service: serializeService(fallback) }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Failed to fetch service" },
      { status: 500 }
    );
  }
}

export async function PATCH(request, context) {
  try {
    const { id } = await context.params;
    const filter = buildIdFilter(id);
    if (!filter) {
      return NextResponse.json({ message: "Invalid service ID" }, { status: 400 });
    }

    const body = await request.json();
    const updateFields = { updatedAt: new Date() };

    if (body.serviceName !== undefined) {
      updateFields.serviceName = String(body.serviceName).trim();
    }
    if (body.category !== undefined) {
      updateFields.category = String(body.category).trim();
    }
    if (body.location !== undefined) {
      updateFields.location = String(body.location).trim();
    }
    if (body.price !== undefined) {
      const parsedPrice = Number(body.price);
      if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
        return NextResponse.json({ message: "Invalid price value" }, { status: 400 });
      }
      updateFields.price = parsedPrice;
    }
    if (body.description !== undefined) {
      updateFields.description = String(body.description).trim();
    }
    if (body.status !== undefined) {
      updateFields.status = String(body.status).trim();
    }
    if (body.active !== undefined) {
      updateFields.active = Boolean(body.active);
    }
    if (body.image !== undefined) {
      const cleanImg = String(body.image || "").trim();
      updateFields.image = cleanImg;
      updateFields.images = cleanImg ? [cleanImg] : [];
    }

    const col = await getServicesCollection();
    if (!col) {
      return NextResponse.json(
        { message: "Database is not configured" },
        { status: 500 }
      );
    }

    const result = await col.findOneAndUpdate(
      filter,
      { $set: updateFields },
      { returnDocument: "after" }
    );

    const updatedDoc = result?.value || result;
    if (!updatedDoc) {
      return NextResponse.json({ message: "Service not found" }, { status: 404 });
    }

    return NextResponse.json(
      { service: serializeService(updatedDoc) },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Failed to update service" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, context) {
  try {
    const { id } = await context.params;
    const filter = buildIdFilter(id);
    if (!filter) {
      return NextResponse.json({ message: "Invalid service ID" }, { status: 400 });
    }

    const col = await getServicesCollection();
    if (!col) {
      return NextResponse.json(
        { message: "Database is not configured" },
        { status: 500 }
      );
    }

    const existing = await col.findOne(filter);
    if (!existing) {
      return NextResponse.json({ message: "Service not found" }, { status: 404 });
    }

    await col.deleteOne({ _id: existing._id });
    return NextResponse.json(
      { deleted: serializeService(existing) },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Failed to delete service" },
      { status: 500 }
    );
  }
}