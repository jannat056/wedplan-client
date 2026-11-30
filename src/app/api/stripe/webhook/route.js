import { NextResponse } from "next/server";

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
export async function POST(request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("stripe-signature");

    if (process.env.STRIPE_WEBHOOK_SECRET && !signature) {
      return NextResponse.json(
        { message: "Missing Stripe signature header" },
        { status: 400 }
      );
    }

    let event;
    try {
      event = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { message: "Invalid webhook payload" },
        { status: 400 }
      );
    }

    const eventType = event?.type || "";
    const session = event?.data?.object || {};
    const metadata = session?.metadata || {};

    if (
      eventType === "checkout.session.completed" ||
      eventType === "invoice.paid"
    ) {
      const store = getGlobalTransactionsStore();
      const amountTotal =
        Number(metadata.amount) ||
        (typeof session.amount_total === "number"
          ? Math.round(session.amount_total / 100)
          : 2500);

      const tx = {
        id: session.id || `TX-${Date.now().toString().slice(-5)}`,
        vendor:
          metadata.vendorName ||
          session.customer_email ||
          "WedPlan Premium Vendor",
        plan: metadata.plan || "Premium",
        amount: amountTotal,
        status: "Succeeded",
        date: new Date().toISOString().slice(0, 10),
      };

      const exists = store.some((item) => item.id === tx.id);
      if (!exists) {
        store.unshift(tx);
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Webhook processing failed" },
      { status: 500 }
    );
  }
}