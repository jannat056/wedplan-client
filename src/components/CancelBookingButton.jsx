"use client";

import React, { useState } from "react";

export default function CancelBookingButton({
  booking,
  customerId = "",
  customerEmail = "",
  onCancelled,
  onError,
}) {
  const [cancelling, setCancelling] = useState(false);

  const status = String(booking?.status || "Pending");
  if (status !== "Pending") {
    return null;
  }

  const bookingId = booking?.id || booking?._id;
  if (!bookingId) return null;

  const handleCancel = async () => {
    if (cancelling) return;
    setCancelling(true);

    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(bookingId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "cancel",
          customerId: customerId || booking?.customerId || "",
          customerEmail: customerEmail || booking?.customerEmail || "",
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data?.message || "Failed to cancel booking.";
        if (onError) onError(msg);
        return;
      }

      if (onCancelled) {
        onCancelled(bookingId, data?.booking);
      }
    } catch {
      const msg = "Network error while cancelling booking.";
      if (onError) onError(msg);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCancel}
      disabled={cancelling}
      style={{
        padding: "6px 12px",
        borderRadius: 9,
        border: "1px solid #fecaca",
        background: cancelling ? "#f3f4f6" : "#fef2f2",
        color: cancelling ? "#6b7280" : "#991b1b",
        fontSize: 12,
        fontWeight: 700,
        cursor: cancelling ? "not-allowed" : "pointer",
      }}
    >
      {cancelling ? "Cancelling..." : "Cancel Booking"}
    </button>
  );
}