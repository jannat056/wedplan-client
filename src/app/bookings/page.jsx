"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const PAYMENT_METHODS = [
  { id: "bKash", label: "bKash", hint: "Pay via bKash mobile wallet or merchant gateway" },
  { id: "Nagad", label: "Nagad", hint: "Instant payment via Nagad wallet" },
  { id: "Rocket", label: "Rocket", hint: "Pay using DBBL Rocket account" },
  { id: "Card", label: "Card", hint: "Visa / Mastercard debit or credit card" },
  { id: "Bank", label: "Bank", hint: "Direct bank transfer or deposit reference" },
];

export default function BookingsAndPaymentsPage() {
  const [venueName, setVenueName] = useState("Momo Inn Park & Resort");
  const [district, setDistrict] = useState("Bogura");
  const [amount, setAmount] = useState(220000);
  const [eventDate, setEventDate] = useState("");
  const [guestName, setGuestName] = useState("");
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("bKash");
  const [reference, setReference] = useState("");
  const [bookings, setBookings] = useState([]);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("wedplan_bookings") || "[]");
      if (Array.isArray(saved)) setBookings(saved);
    } catch {
      setBookings([]);
    }

    try {
      const params = new URLSearchParams(window.location.search);
      const qVenue = params.get("venue");
      const qDistrict = params.get("district");
      const qPrice = params.get("price");

      if (qVenue) setVenueName(qVenue);
      if (qDistrict) setDistrict(qDistrict);
      if (qPrice && !Number.isNaN(Number(qPrice))) setAmount(Number(qPrice));
    } catch {
      // ignore query parse issue
    }
  }, []);

  const handleConfirmBooking = (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!venueName.trim() || !eventDate) {
      setErrorMsg("Please select or enter a venue and choose an event date.");
      return;
    }

    const entry = {
      id: `WP-${Date.now().toString().slice(-6)}`,
      venueName: venueName.trim(),
      district: district.trim() || "Bangladesh",
      amount: Number(amount) || 150000,
      eventDate,
      guestName: guestName.trim() || "WedPlan Guest",
      phone: phone.trim() || "N/A",
      paymentMethod,
      reference: reference.trim() || "ADVANCE-PENDING",
      status: "Booked & Payment Initiated",
    };

    const nextList = [entry, ...bookings];
    setBookings(nextList);
    localStorage.setItem("wedplan_bookings", JSON.stringify(nextList));
    setSuccessMsg(
      `Booking confirmed for ${entry.venueName} (${entry.district}) via ${paymentMethod}!`
    );
    setReference("");
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#fffdfb",
        color: "#1f2937",
        padding: "32px 20px 64px",
        fontFamily: "'Segoe UI', system-ui, sans-serif",
      }}
    >
      <div style={{ maxWidth: 1020, margin: "0 auto", display: "grid", gap: 20 }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: 30, fontWeight: 800 }}>
              Bookings &amp; Payments
            </h1>
            <p style={{ margin: "6px 0 0", color: "#6b7280", fontSize: 14 }}>
              Book your selected venue and complete payment via bKash, Nagad,
              Rocket, Card, or Bank.
            </p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Link
              href="/"
              style={{
                padding: "9px 15px",
                borderRadius: 999,
                border: "1px solid #d1d5db",
                textDecoration: "none",
                color: "#111827",
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              Home
            </Link>
            <Link
              href="/venues"
              style={{
                padding: "9px 16px",
                borderRadius: 999,
                background: "#0f3d6e",
                textDecoration: "none",
                color: "#fff",
                fontWeight: 700,
                fontSize: 13,
              }}
            >
              Browse Venues
            </Link>
          </div>
        </div>
        <form
          onSubmit={handleConfirmBooking}
          style={{
            background: "#fff",
            border: "1px solid #e5e7eb",
            borderRadius: 16,
            padding: 24,
            display: "grid",
            gap: 16,
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 14,
            }}
          >
            <div>
              <label style={{ fontSize: 13, fontWeight: 700 }}>Selected Venue</label>
              <input
                type="text"
                value={venueName}
                onChange={(e) => setVenueName(e.target.value)}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: 11,
                  borderRadius: 10,
                  border: "1px solid #d1d5db",
                  marginTop: 6,
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: 13, fontWeight: 700 }}>District</label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: 11,
                  borderRadius: 10,
                  border: "1px solid #d1d5db",
                  marginTop: 6,
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: 13, fontWeight: 700 }}>Event Date</label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: 11,
                  borderRadius: 10,
                  border: "1px solid #d1d5db",
                  marginTop: 6,
                }}
              />
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 14,
            }}
          >
            <div>
              <label style={{ fontSize: 13, fontWeight: 700 }}>Your Name</label>
              <input
                type="text"
                placeholder="Enter full name"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: 11,
                  borderRadius: 10,
                  border: "1px solid #d1d5db",
                  marginTop: 6,
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: 13, fontWeight: 700 }}>Phone Number</label>
              <input
                type="text"
                placeholder="017XXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: 11,
                  borderRadius: 10,
                  border: "1px solid #d1d5db",
                  marginTop: 6,
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: 13, fontWeight: 700 }}>
                Package Amount (৳)
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: 11,
                  borderRadius: 10,
                  border: "1px solid #d1d5db",
                  marginTop: 6,
                }}
              />
            </div>
          </div>

          <div>
            <label
              style={{
                fontSize: 13,
                fontWeight: 700,
                display: "block",
                marginBottom: 8,
              }}
            >
              Payment Method
            </label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {PAYMENT_METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id)}
                  style={{
                    padding: "9px 15px",
                    borderRadius: 999,
                    border: "1px solid #d1d5db",
                    background: paymentMethod === m.id ? "#0f3d6e" : "#fff",
                    color: paymentMethod === m.id ? "#fff" : "#111827",
                    fontWeight: 700,
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <p style={{ margin: "8px 0 0", fontSize: 12, color: "#6b7280" }}>
              {PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.hint}
            </p>
          </div>

          <div>
            <label style={{ fontSize: 13, fontWeight: 700 }}>
              Transaction ID / Account / Card Reference
            </label>
            <input
              type="text"
              placeholder={`Enter ${paymentMethod} TrxID or reference`}
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: 11,
                borderRadius: 10,
                border: "1px solid #d1d5db",
                marginTop: 6,
              }}
            />
          </div>

          <button
            type="submit"
            style={{
              padding: 12,
              borderRadius: 10,
              border: "none",
              background: "#0f3d6e",
              color: "#fff",
              fontWeight: 700,
              fontSize: 14,
              cursor: "pointer",
            }}
          >
            Confirm Booking &amp; Pay via {paymentMethod} (৳
            {Number(amount || 0).toLocaleString()})
          </button>
        </form>

        {errorMsg && (
          <div
            style={{
              background: "#fef2f2",
              border: "1px solid #fecaca",
              color: "#991b1b",
              padding: 14,
              borderRadius: 12,
              fontWeight: 600,
            }}
          >
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div
            style={{
              background: "#ecfdf5",
              border: "1px solid #a7f3d0",
              color: "#065f46",
              padding: 14,
              borderRadius: 12,
              fontWeight: 600,
            }}
          >
            {successMsg}
          </div>
        )}

        <section
          style={{
            background: "#fff",
            border: "1px solid #e5e7eb",
            borderRadius: 16,
            padding: 22,
          }}
        >
          <h2 style={{ margin: "0 0 12px", fontSize: 18, fontWeight: 700 }}>
            Saved Bookings ({bookings.length})
          </h2>
          {bookings.length === 0 ? (
            <p style={{ margin: 0, color: "#6b7280", fontSize: 14 }}>
              No bookings submitted yet. Choose an event date and confirm above.
            </p>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {bookings.map((b) => (
                <div
                  key={b.id}
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    border: "1px solid #e5e7eb",
                    background: "#fafafa",
                  }}
                >
                  <strong>{b.venueName}</strong> — {b.district}{" "}
                  <span style={{ fontSize: 12, color: "#0f3d6e", fontWeight: 700 }}>
                    ({b.id})
                  </span>
                  <p style={{ margin: "4px 0 0", fontSize: 13, color: "#4b5563" }}>
                    Date: {b.eventDate} · Payment: {b.paymentMethod} ({b.reference})
                    · Amount: ৳{Number(b.amount).toLocaleString()} · {b.status}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}