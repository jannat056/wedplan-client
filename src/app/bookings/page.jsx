"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import CancelBookingButton from "@/components/CancelBookingButton";

function BookingsContent() {
  const searchParams = useSearchParams();

  const initialVenue = searchParams.get("venue") || "Momo Inn Park & Resort";
  const initialDistrict = searchParams.get("district") || "Bogura";
  const initialPrice = Number(searchParams.get("price") || 210000);
  const serviceId = searchParams.get("serviceId") || "";
  const vendorId = searchParams.get("vendorId") || "";
  const paymentStatusParam = (searchParams.get("payment") || "").toLowerCase();

  const [venue, setVenue] = useState(initialVenue);
  const [district, setDistrict] = useState(initialDistrict);
  const [price, setPrice] = useState(initialPrice);
  const [eventDate, setEventDate] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [authToken, setAuthToken] = useState("");

  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [payingBookingId, setPayingBookingId] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setVenue(initialVenue);
    setDistrict(initialDistrict);
    setPrice(initialPrice);
  }, [initialVenue, initialDistrict, initialPrice]);

  useEffect(() => {
    let active = true;

    async function initUserAndBookings() {
      setLoadingBookings(true);
      let resolvedId = "";
      let sessionUser = null;

      try {
        const { data } = await authClient.getSession();
        sessionUser = data?.user || null;
      } catch {
        // Ignore if not signed in via BetterAuth
      }

      if (!sessionUser) {
        try {
          const res = await fetch("/api/auth/phone-session", {
            cache: "no-store",
          });
          if (res.ok) {
            const data = await res.json();
            sessionUser = data?.user || null;
          }
        } catch {
          // Ignore error
        }
      }

      let syncedToken =
        typeof window !== "undefined"
          ? localStorage.getItem("wedplan_token") || ""
          : "";

      if (sessionUser && active) {
        resolvedId =
          sessionUser.id || sessionUser.email || sessionUser.phoneNumber || "";
        setCustomerId(resolvedId);
        if (sessionUser.name) {
          setCustomerName((prev) => prev || sessionUser.name);
        }

        try {
          const syncRes = await apiRequest("/api/auth/sync", {
            method: "POST",
            body: {
              name: sessionUser.name || sessionUser.email || "Customer",
              email: sessionUser.email || "",
              phoneNumber: sessionUser.phoneNumber || sessionUser.phone || "",
              role: sessionUser.role || "Customer",
            },
          });
          if (syncRes?.token) {
            syncedToken = syncRes.token;
            if (typeof window !== "undefined") {
              localStorage.setItem("wedplan_token", syncedToken);
            }
          }
        } catch {
          // Keep existing token if sync fails
        }
      }

      if (active) {
        setAuthToken(syncedToken);
      }

      try {
        const query = resolvedId
          ? `/api/bookings?customerId=${encodeURIComponent(resolvedId)}`
          : "/api/bookings";
        const data = await apiRequest(query, { token: syncedToken });
        const list = Array.isArray(data) ? data : data?.bookings;
        if (active && Array.isArray(list)) {
          setBookings(list);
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

  const startStripeCheckoutForBooking = async (bookingId) => {
    const tokenToUse =
      authToken ||
      (typeof window !== "undefined"
        ? localStorage.getItem("wedplan_token") || ""
        : "");

    const checkoutRes = await apiRequest(
      "/api/payments/create-checkout-session",
      {
        method: "POST",
        token: tokenToUse,
        body: { bookingId },
      }
    );

    if (!checkoutRes?.url) {
      throw new Error("Stripe Checkout URL was not returned.");
    }

    window.location.href = checkoutRes.url;
  };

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
        String(b?.serviceName || "")
          .trim()
          .toLowerCase() === String(venue || "").trim().toLowerCase();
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
      const tokenToUse =
        authToken ||
        (typeof window !== "undefined"
          ? localStorage.getItem("wedplan_token") || ""
          : "");

      const createdRes = await apiRequest("/api/bookings", {
        method: "POST",
        token: tokenToUse,
        body: {
          serviceId: serviceId || "",
          serviceName: venue,
          vendorId: vendorId || "",
          eventLocation: district,
          eventDate,
          customerId: customerId || phone.trim(),
          customerName: customerName.trim(),
          phone: phone.trim(),
          amount: Number(price || 0),
          price: Number(price || 0),
          status: "Pending",
        },
      });

      const bookingObj = createdRes?.booking || createdRes;
      const bookingId = bookingObj?._id || bookingObj?.id;

      if (!bookingId) {
        throw new Error("Booking created, but booking ID was missing.");
      }

      await startStripeCheckoutForBooking(bookingId);
    } catch (err) {
      setErrorMsg(err?.message || "Could not start Stripe Checkout.");
      setSubmitting(false);
    }
  };

  const handlePayExistingBooking = async (bookingId) => {
    setErrorMsg("");
    setPayingBookingId(bookingId);
    try {
      await startStripeCheckoutForBooking(bookingId);
    } catch (err) {
      setErrorMsg(err?.message || "Could not start Stripe Checkout.");
      setPayingBookingId("");
    }
  };

  return (
    <main
      style={{
        maxWidth: 960,
        margin: "0 auto",
        padding: "32px 20px 72px",
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        color: "#1f2937",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          marginBottom: 18,
          flexWrap: "wrap",
        }}
      >
        <Link
          href="/venues"
          style={{
            textDecoration: "none",
            color: "#0f3d6e",
            fontWeight: 700,
            fontSize: 14,
          }}
        >
          Back to Venues & Services
        </Link>

        <Link
          href="/dashboard"
          style={{
            textDecoration: "none",
            color: "#0f3d6e",
            fontWeight: 700,
            fontSize: 14,
          }}
        >
          Go to Dashboard
        </Link>
      </div>

      {paymentStatusParam === "success" && (
        <div
          style={{
            background: "#ecfdf5",
            border: "1px solid #a7f3d0",
            color: "#065f46",
            padding: "14px 18px",
            borderRadius: 14,
            marginBottom: 18,
            fontWeight: 600,
            fontSize: 14,
          }}
        >
          Payment completed on Stripe! Your booking status is shown below.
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
            marginBottom: 18,
            fontWeight: 600,
            fontSize: 14,
          }}
        >
          Stripe Checkout was cancelled. You can retry payment anytime from your
          bookings below.
        </div>
      )}

      <section
        style={{
          background: "#fff",
          border: "1px solid #e5e7eb",
          borderRadius: 18,
          padding: 24,
          marginBottom: 24,
        }}
      >
        <h1 style={{ margin: "0 0 16px", fontSize: 24, fontWeight: 800 }}>
          Book Venue or Service
        </h1>

        {errorMsg && (
          <div
            style={{
              background: "#fef2f2",
              border: "1px solid #fecaca",
              color: "#b91c1c",
              padding: "12px 14px",
              borderRadius: 12,
              marginBottom: 16,
              fontSize: 14,
            }}
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleStripeCheckout} style={{ display: "grid", gap: 16 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  fontWeight: 700,
                  marginBottom: 6,
                }}
              >
                Venue / Service Name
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
              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  fontWeight: 700,
                  marginBottom: 6,
                }}
              >
                District / Location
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
              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  fontWeight: 700,
                  marginBottom: 6,
                }}
              >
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
              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  fontWeight: 700,
                  marginBottom: 6,
                }}
              >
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
              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  fontWeight: 700,
                  marginBottom: 6,
                }}
              >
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
              <label
                style={{
                  display: "block",
                  fontSize: 13,
                  fontWeight: 700,
                  marginBottom: 6,
                }}
              >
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
            {bookings.map((b, idx) => {
              const bookingId = b._id || b.id;
              const amountValue = Number(b.amount || b.price || 0);
              const paymentState = b.paymentStatus || "Unpaid";
              const isPaid = String(paymentState).toLowerCase() === "paid";

              return (
                <div
                  key={bookingId || idx}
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
                      {amountValue.toLocaleString()} · {paymentState}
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
                          b.status === "Accepted" || b.status === "Confirmed"
                            ? "#ecfdf5"
                            : b.status === "Rejected" || b.status === "Cancelled"
                            ? "#fef2f2"
                            : "#fffbeb",
                        color:
                          b.status === "Accepted" || b.status === "Confirmed"
                            ? "#065f46"
                            : b.status === "Rejected" || b.status === "Cancelled"
                            ? "#991b1b"
                            : "#b45309",
                      }}
                    >
                      {b.status || "Pending"}
                    </span>

                    {!isPaid &&
                      b.status !== "Cancelled" &&
                      b.status !== "Rejected" && (
                        <button
                          type="button"
                          disabled={payingBookingId === bookingId}
                          onClick={() => handlePayExistingBooking(bookingId)}
                          style={{
                            padding: "6px 12px",
                            borderRadius: 8,
                            border: "none",
                            background: "#0f3d6e",
                            color: "#fff",
                            fontSize: 12,
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          {payingBookingId === bookingId
                            ? "Redirecting..."
                            : "Pay via Stripe"}
                        </button>
                      )}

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
              );
            })}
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
