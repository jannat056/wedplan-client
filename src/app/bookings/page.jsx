"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import CancelBookingButton from "@/components/CancelBookingButton";

function BookingsContent() {
  const searchParams = useSearchParams();

  const initialVenue = searchParams.get("venue") || "Momo Inn Park & Resort";
  const initialDistrict = searchParams.get("district") || "Bogura";
  const initialPrice = Number(searchParams.get("price") || 210000);
  const serviceId = searchParams.get("serviceId") || "";
  const vendorId = searchParams.get("vendorId") || "";
  const paymentStatusParam = searchParams.get("payment") || "";

  const [venue, setVenue] = useState(initialVenue);
  const [district, setDistrict] = useState(initialDistrict);
  const [price, setPrice] = useState(initialPrice);
  const [eventDate, setEventDate] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [customerId, setCustomerId] = useState("");

  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setVenue(initialVenue);
    setDistrict(initialDistrict);
    setPrice(initialPrice);
  }, [initialVenue, initialDistrict, initialPrice]);

  useEffect(() => {
    let active = true;

    async function initUserAndBookings() {
      let resolvedId = "";
      try {
        const { data } = await authClient.getSession();
        const u = data?.user;
        if (u && active) {
          resolvedId = u.id || u.email || "";
          setCustomerId(resolvedId);
          if (u.name) setCustomerName((prev) => prev || u.name);
        }
      } catch {
        // Ignore if not signed in via BetterAuth
      }

      try {
        const query = resolvedId
          ? `/api/bookings?customerId=${encodeURIComponent(resolvedId)}`
          : "/api/bookings";
        const res = await fetch(query, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data) ? data : data?.bookings;
          if (active && Array.isArray(list)) {
            setBookings(list);
          }
        }
      } catch {
        // Ignore network errors on initial load
      } finally {
        if (active) setLoadingBookings(false);
      }
    }

    initUserAndBookings();
    return () => {
      active = false;
    };
  }, [paymentStatusParam]);

  const handleStripeCheckout = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!eventDate || !customerName.trim() || !phone.trim()) {
      setErrorMsg("Please enter Event Date, Your Name, and Phone Number.");
      return;
    }

    const hasDuplicate = bookings.some((b) => {
      const status = String(b?.status || "Pending");
      if (status === "Cancelled" || status === "Rejected") return false;
      const sameDate = String(b?.eventDate || "") === String(eventDate);
      const sameItem =
        (serviceId && String(b?.serviceId || "") === String(serviceId)) ||
        String(b?.serviceName || "").trim().toLowerCase() ===
          String(venue || "").trim().toLowerCase();
      return sameDate && sameItem;
    });

    if (hasDuplicate) {
      setErrorMsg(
        "You already have an active booking for this venue/service on the selected event date."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/stripe/booking-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          venue,
          district,
          eventDate,
          customerName: customerName.trim(),
          phone: phone.trim(),
          customerId: customerId || phone.trim(),
          serviceId,
          vendorId,
          amount: price,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.url) {
        setErrorMsg(data?.message || "Could not start Stripe checkout.");
        return;
      }

      window.location.href = data.url;
    } catch {
      setErrorMsg("Network error while connecting to Stripe.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main
      style={{
        maxWidth: 960,
        margin: "0 auto",
        padding: "36px 20px 64px",
        fontFamily: "system-ui, -apple-system, sans-serif",
        color: "#111827",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 16,
          marginBottom: 24,
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: 30, fontWeight: 800 }}>
            Bookings &amp; Stripe Payment
          </h1>
          <p style={{ margin: "6px 0 0", color: "#4b5563", fontSize: 15 }}>
            Confirm your wedding date and pay securely online via Stripe.
          </p>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <Link
            href="/"
            style={{
              textDecoration: "none",
              padding: "9px 18px",
              borderRadius: 999,
              border: "1px solid #d1d5db",
              color: "#111827",
              fontWeight: 600,
              fontSize: 14,
              background: "#fff",
            }}
          >
            Home
          </Link>
          <Link
            href="/venues"
            style={{
              textDecoration: "none",
              padding: "9px 18px",
              borderRadius: 999,
              background: "#0f3d6e",
              color: "#fff",
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            Browse Venues
          </Link>
        </div>
      </div>

      {paymentStatusParam === "success" && (
        <div
          style={{
            background: "#ecfdf5",
            border: "1px solid #a7f3d0",
            color: "#065f46",
            padding: "14px 18px",
            borderRadius: 14,
            marginBottom: 20,
            fontSize: 14,
            fontWeight: 600,
          }}
        >
          Stripe payment completed! Your booking has been recorded and is awaiting vendor confirmation.
        </div>
      )}

      {paymentStatusParam === "cancelled" && (
        <div
          style={{
            background: "#fffbeb",
            border: "1px solid #fde68a",
            color: "#92400e",
            padding: "14px 18px",
            borderRadius: 14,
            marginBottom: 20,
            fontSize: 14,
            fontWeight: 600,
          }}
        >
          Stripe checkout was cancelled. You can review your details and try again below.
        </div>
      )}

      {errorMsg && (
        <div
          style={{
            background: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#991b1b",
            padding: "14px 18px",
            borderRadius: 14,
            marginBottom: 20,
            fontSize: 14,
            fontWeight: 600,
          }}
        >
          {errorMsg}
        </div>
      )}

      <section
        style={{
          background: "#fff",
          border: "1px solid #e5e7eb",
          borderRadius: 18,
          padding: 24,
          boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
          marginBottom: 24,
        }}
      >
        <form onSubmit={handleStripeCheckout} style={{ display: "grid", gap: 18 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                Selected Venue
              </label>
              <input
                type="text"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                required
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "11px 14px",
                  borderRadius: 12,
                  border: "1px solid #d1d5db",
                  fontSize: 14,
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                District
              </label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                required
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "11px 14px",
                  borderRadius: 12,
                  border: "1px solid #d1d5db",
                  fontSize: 14,
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                Event Date
              </label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                required
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "11px 14px",
                  borderRadius: 12,
                  border: "1px solid #d1d5db",
                  fontSize: 14,
                }}
              />
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                Your Name
              </label>
              <input
                type="text"
                placeholder="Enter full name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "11px 14px",
                  borderRadius: 12,
                  border: "1px solid #d1d5db",
                  fontSize: 14,
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                Phone Number
              </label>
              <input
                type="tel"
                placeholder="017XXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "11px 14px",
                  borderRadius: 12,
                  border: "1px solid #d1d5db",
                  fontSize: 14,
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                Package Amount (৳)
              </label>
              <input
                type="number"
                min="1"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                required
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "11px 14px",
                  borderRadius: 12,
                  border: "1px solid #d1d5db",
                  fontSize: 14,
                }}
              />
            </div>
          </div>

          <div
            style={{
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: 12,
              padding: "12px 14px",
              fontSize: 13,
              color: "#334155",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            <span>
              Payment Gateway: <strong>Stripe Secure Checkout (Card)</strong>
            </span>
            <span style={{ color: "#64748b" }}>
              Instant payment verification via Stripe
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            style={{
              width: "100%",
              padding: "14px 20px",
              borderRadius: 12,
              border: "none",
              background: submitting ? "#64748b" : "#0f3d6e",
              color: "#fff",
              fontWeight: 700,
              fontSize: 15,
              cursor: submitting ? "not-allowed" : "pointer",
            }}
          >
            {submitting
              ? "Redirecting to Stripe Checkout..."
              : `Confirm Booking & Pay via Stripe (৳${Number(price || 0).toLocaleString()})`}
          </button>
        </form>
      </section>

      <section
        style={{
          background: "#fff",
          border: "1px solid #e5e7eb",
          borderRadius: 18,
          padding: 24,
        }}
      >
        <h2 style={{ margin: "0 0 10px", fontSize: 20, fontWeight: 800 }}>
          Saved Bookings ({bookings.length})
        </h2>

        {loadingBookings ? (
          <p style={{ margin: 0, color: "#6b7280", fontSize: 14 }}>
            Loading your bookings...
          </p>
        ) : bookings.length === 0 ? (
          <p style={{ margin: 0, color: "#6b7280", fontSize: 14 }}>
            No bookings submitted yet. Choose an event date and confirm above.
          </p>
        ) : (
          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            {bookings.map((b, idx) => (
              <div
                key={b.id || b._id || idx}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 10,
                  padding: 14,
                  border: "1px solid #e5e7eb",
                  borderRadius: 12,
                }}
              >
                <div>
                  <strong>{b.serviceName || "Wedding Venue"}</strong> ·{" "}
                  <span style={{ fontSize: 13, color: "#4b5563" }}>
                    {b.eventLocation || "Bangladesh"}
                  </span>
                  <div style={{ fontSize: 12, color: "#6b7280", marginTop: 3 }}>
                    Date: {b.eventDate || "N/A"} · Amount: ৳
                    {Number(b.price || 0).toLocaleString()} ·{" "}
                    {b.paymentStatus || "Paid"}
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span
                    style={{
                      padding: "5px 12px",
                      borderRadius: 999,
                      fontSize: 12,
                      fontWeight: 700,
                      background:
                        b.status === "Accepted"
                          ? "#ecfdf5"
                          : b.status === "Rejected" || b.status === "Cancelled"
                          ? "#fef2f2"
                          : "#fffbeb",
                      color:
                        b.status === "Accepted"
                          ? "#065f46"
                          : b.status === "Rejected" || b.status === "Cancelled"
                          ? "#991b1b"
                          : "#b45309",
                    }}
                  >
                    {b.status || "Pending"}
                  </span>

                  <CancelBookingButton
                    booking={b}
                    customerId={customerId}
                    onCancelled={(cancelledId) => {
                      setBookings((prev) =>
                        prev.map((item) =>
                          (item.id || item._id) === cancelledId
                            ? { ...item, status: "Cancelled" }
                            : item
                        )
                      );
                    }}
                    onError={(msg) => setErrorMsg(msg)}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default function BookingsPage() {
  return (
    <Suspense
      fallback={
        <div style={{ padding: 40, textAlign: "center", color: "#6b7280" }}>
          Loading booking form...
        </div>
      }
    >
      <BookingsContent />
    </Suspense>
  );
}