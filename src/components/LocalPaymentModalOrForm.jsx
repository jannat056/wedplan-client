"use client";

import { useState } from "react";
import { apiRequest } from "@/lib/api";

export default function LocalPaymentForm({ booking, token }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError("");

    if (!booking?._id) {
      setError("Missing booking information.");
      return;
    }

    try {
      setLoading(true);
      const res = await apiRequest("/api/payments/create-checkout-session", {
        method: "POST",
        token,
        body: {
          bookingId: booking._id,
        },
      });

      if (!res?.url) {
        throw new Error("Stripe Checkout URL was not returned.");
      }

      window.location.href = res.url;
    } catch (err) {
      setError(err.message || "Failed to start Stripe Checkout.");
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleCheckout}
      className="space-y-3 rounded-lg border p-4 bg-white shadow-sm"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-base">Stripe Checkout Payment</h3>
        <span className="text-sm font-medium">Amount: ৳{booking?.amount ?? 0}</span>
      </div>

      <p className="text-sm text-gray-600">
        You will be redirected to Stripe Checkout to complete payment securely.
      </p>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {loading ? "Redirecting to Stripe..." : "Proceed to Stripe Checkout"}
      </button>
    </form>
  );
}