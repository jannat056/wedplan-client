import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const body = await request.json();
    const origin =
      request.headers.get("origin") ||
      process.env.NEXT_PUBLIC_APP_URL ||
      "http://localhost:3000";

    const vendorId = body.vendorId || "";
    const vendorName = body.vendorName || "WedPlan Vendor";
    const vendorEmail = body.vendorEmail || "";
    const plan = body.plan || "Premium";
    const amount = Number(body.amount || 2500);
    const currency = (body.currency || "bdt").toLowerCase();

    const secretKey = process.env.STRIPE_SECRET_KEY;

    if (!secretKey) {
      return NextResponse.json(
        {
          sessionId: `cs_test_${Date.now()}`,
          url: `${origin}/dashboard/vendor?tab=subscription&checkout=simulated&plan=${encodeURIComponent(
            plan
          )}`,
          simulated: true,
        },
        { status: 200 }
      );
    }

    const params = new URLSearchParams();
    params.append("mode", "payment");
    params.append(
      "success_url",
      `${origin}/dashboard/vendor?tab=subscription&checkout=success&session_id={CHECKOUT_SESSION_ID}`
    );
    params.append(
      "cancel_url",
      `${origin}/dashboard/vendor?tab=subscription&checkout=cancelled`
    );
    params.append("line_items[0][price_data][currency]", currency);
    params.append(
      "line_items[0][price_data][product_data][name]",
      `WedPlan ${plan} Subscription`
    );
    params.append(
      "line_items[0][price_data][product_data][description]",
      `Vendor listing upgrade for ${vendorName}`
    );
    params.append(
      "line_items[0][price_data][unit_amount]",
      String(Math.max(100, Math.round(amount * 100)))
    );
    params.append("line_items[0][quantity]", "1");
    params.append("metadata[vendorId]", vendorId);
    params.append("metadata[vendorName]", vendorName);
    params.append("metadata[vendorEmail]", vendorEmail);
    params.append("metadata[plan]", plan);
    params.append("metadata[amount]", String(amount));

    if (vendorEmail) {
      params.append("customer_email", vendorEmail);
    }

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

    return NextResponse.json(
      { id: session.id, url: session.url },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error.message || "Stripe checkout error" },
      { status: 500 }
    );
  }
}