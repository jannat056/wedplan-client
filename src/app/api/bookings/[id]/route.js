import { NextResponse } from "next/server";

function getGlobalBookingsStore() {
  if (!globalThis.__wedplanBookingsStore) {
    globalThis.__wedplanBookingsStore = [
      {
        id: "REQ-1",
        customer: "Nusrat Jahan",
        serviceName: "Momo Inn Park & Resort",
        eventDate: "2027-01-18",
        eventLocation: "Bogura",
        message: "Need banquet + lawn for 700 guests.",
        status: "Pending",
      },
    ];
  }
  return globalThis.__wedplanBookingsStore;
}
export async function GET(_request, context) {
  try {
    const { id } = await context.params;
    const store = getGlobalBookingsStore();
    const booking = store.find((b) => String(b.id) === String(id));

    if (!booking) {
      return NextResponse.json({ message: "Booking not found" }, { status: 404 });
    }

    return NextResponse.json({ booking }, { status: 200 });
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
    const body = await request.json();
    const store = getGlobalBookingsStore();
    const idx = store.findIndex((b) => String(b.id) === String(id));

    if (idx === -1) {
      return NextResponse.json({ message: "Booking not found" }, { status: 404 });
    }

    const current = store[idx];
    const nextStatus = body.status;
    const allowedNext = ["Accepted", "Rejected", "Cancelled"];

    if (nextStatus && allowedNext.includes(nextStatus)) {
      if (current.status !== "Pending") {
        return NextResponse.json(
          { message: `Booking already finalized as ${current.status}` },
          { status: 400 }
        );
      }
      current.status = nextStatus;
    }

    if (body.eventDate !== undefined) current.eventDate = body.eventDate;
    if (body.message !== undefined) current.message = body.message;

    store[idx] = current;
    return NextResponse.json({ booking: current }, { status: 200 });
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
    const store = getGlobalBookingsStore();
    const idx = store.findIndex((b) => String(b.id) === String(id));

    if (idx === -1) {
      return NextResponse.json({ message: "Booking not found" }, { status: 404 });
    }

    const [deleted] = store.splice(idx, 1);
    return NextResponse.json({ deleted }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Failed to delete booking" },
      { status: 500 }
    );
  }
}
