import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const body = await request.json();
    const origin =
      request.headers.get("origin") ||
      process.env.NEXT_PUBLIC_APP_URL ||
      "http://localhost:3000";

    const venue = String(body.venue || "Wedding Venue").trim();
    const district = String(body.district || "Bangladesh").trim();
    const eventDate = String(body.eventDate || "").trim();
    const customerName = String(body.customerName || "").trim();
    const phone = String(body.phone || "").trim();
    const customerId = String(body.customerId || phone || customerName).trim();
    const serviceId = String(body.serviceId || "").trim();
    const vendorId = String(body.vendorId || "").trim();
    const amount = Number(body.amount || 0);

    if (!eventDate || !customerName || !phone || amount <= 0) {
      return NextResponse.json(
        {
          message:
            "Event date, full name, phone number, and a valid amount are required.",
        },
        { status: 400 }
      );
    }

    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      return NextResponse.json(
        { message: "STRIPE_SECRET_KEY is not configured in .env.local" },
        { status: 500 }
      );
    }

    const params = new URLSearchParams();
    params.append("mode", "payment");
    params.append(
      "success_url",
      `${origin}/bookings?payment=success&session_id={CHECKOUT_SESSION_ID}`
    );
    params.append(
      "cancel_url",
      `${origin}/bookings?payment=cancelled&venue=${encodeURIComponent(
        venue
      )}&district=${encodeURIComponent(district)}&price=${amount}`
    );
    params.append("line_items[0][price_data][currency]", "bdt");
    params.append(
      "line_items[0][price_data][product_data][name]",
      `${venue} (${district})`
    );
    params.append(
      "line_items[0][price_data][product_data][description]",
      `Event Date: ${eventDate} · Customer: ${customerName}`
    );
    params.append(
      "line_items[0][price_data][unit_amount]",
      String(Math.max(100, Math.round(amount * 100)))
    );
    params.append("line_items[0][quantity]", "1");

    params.append("metadata[type]", "booking");
    params.append("metadata[serviceId]", serviceId);
    params.append("metadata[serviceName]", venue);
    params.append("metadata[district]", district);
    params.append("metadata[eventDate]", eventDate);
    params.append("metadata[customerId]", customerId);
    params.append("metadata[customerName]", customerName);
    params.append("metadata[phone]", phone);
    params.append("metadata[vendorId]", vendorId);
    params.append("metadata[amount]", String(amount));

    const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    const session = await stripeRes.json();
    if (!stripeRes.ok || !session?.url) {
      return NextResponse.json(
        {
          message:
            session?.error?.message || "Failed to create Stripe checkout session",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ id: session.id, url: session.url }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Stripe checkout error" },
      { status: 500 }
    );
  }
}