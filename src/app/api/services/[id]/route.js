import { NextResponse } from "next/server";
import { WEDPLAN_SERVICES } from "@/data/services";

function getGlobalServicesStore() {
  if (!globalThis.__wedplanServicesStore) {
    globalThis.__wedplanServicesStore = Array.isArray(WEDPLAN_SERVICES)
      ? [...WEDPLAN_SERVICES]
      : [];
  }
  return globalThis.__wedplanServicesStore;
}

function findServiceIndex(store, id) {
  return store.findIndex((item) => String(item.id) === String(id));
}
export async function GET(_request, context) {
  try {
    const { id } = await context.params;
    const store = getGlobalServicesStore();
    const service = store.find((item) => String(item.id) === String(id));

    if (!service) {
      return NextResponse.json({ message: "Service not found" }, { status: 404 });
    }

    return NextResponse.json({ service }, { status: 200 });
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
    const body = await request.json();
    const store = getGlobalServicesStore();
    const idx = findServiceIndex(store, id);

    if (idx === -1) {
      return NextResponse.json({ message: "Service not found" }, { status: 404 });
    }

    const updated = {
      ...store[idx],
      ...(body.serviceName !== undefined ? { serviceName: body.serviceName } : {}),
      ...(body.category !== undefined ? { category: body.category } : {}),
      ...(body.location !== undefined ? { location: body.location } : {}),
      ...(body.price !== undefined ? { price: Number(body.price) } : {}),
      ...(body.description !== undefined ? { description: body.description } : {}),
      ...(body.status !== undefined ? { status: body.status } : {}),
      ...(body.active !== undefined ? { active: Boolean(body.active) } : {}),
      ...(body.image !== undefined
        ? { images: body.image ? [body.image] : store[idx].images || [] }
        : {}),
    };

    store[idx] = updated;
    return NextResponse.json({ service: updated }, { status: 200 });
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
    const store = getGlobalServicesStore();
    const idx = findServiceIndex(store, id);

    if (idx === -1) {
      return NextResponse.json({ message: "Service not found" }, { status: 404 });
    }

    const [deleted] = store.splice(idx, 1);
    return NextResponse.json({ deleted }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Failed to delete service" },
      { status: 500 }
    );
  }
}
