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
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get("status");
    const activeParam = searchParams.get("active");

    let list = getGlobalServicesStore();

    if (statusParam) {
      list = list.filter(
        (item) =>
          String(item.status || "").toLowerCase() === statusParam.toLowerCase()
      );
    }

    if (activeParam === "true") {
      list = list.filter(
        (item) =>
          item.active !== false &&
          item.isActive !== false &&
          item.isAvailable !== false
      );
    } else if (activeParam === "false") {
      list = list.filter(
        (item) =>
          item.active === false ||
          item.isActive === false ||
          item.isAvailable === false
      );
    }

    return NextResponse.json({ services: list }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Failed to load services" },
      { status: 500 }
    );
  }
}
export async function POST(request) {
  try {
    const body = await request.json();
    const store = getGlobalServicesStore();

    const newService = {
      id: body.id || `SRV-${Date.now().toString().slice(-5)}`,
      serviceName: body.serviceName || "Wedding Service",
      category: body.category || "Wedding Venues",
      location: body.location || "Bangladesh",
      price: Number(body.price || 0),
      description: body.description || "",
      vendorId: body.vendorId || "",
      vendorName: body.vendorName || "WedPlan Vendor",
      vendorEmail: body.vendorEmail || "",
      images:
        Array.isArray(body.images) && body.images.length > 0
          ? body.images
          : body.image
          ? [body.image]
          : [],
      status: body.status || "Pending",
      active: body.active !== false,
    };

    store.unshift(newService);
    return NextResponse.json(
      { id: newService.id, service: newService },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Failed to create service" },
      { status: 500 }
    );
  }
}