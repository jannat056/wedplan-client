"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ALL_VENUES } from "@/data/venues";

const PAYMENT_METHODS = ["bKash", "Nagad", "Rocket", "Card", "Bank"];

export default function BookingsAndPaymentsPage() {
  const [venueId, setVenueId] = useState(ALL_VENUES[0]?.id || "");
  const [eventDate, setEventDate] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("bKash");
  const [accountOrTrx, setAccountOrTrx] = useState("");
  const [bookings, setBookings] = useState([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const selectedVenue = ALL_VENUES.find((v) => v.id === venueId) || ALL_VENUES[0];

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("wedplan_bookings") || "[]");
      if (Array.isArray(saved)) setBookings(saved);
    } catch {
      setBookings([]);
    }

    const params = new URLSearchParams(window.location.search);
    const vParam = params.get("venue");
    if (vParam) {
      const matched = ALL_VENUES.find(
        (v) => v.name.toLowerCase() === vParam.toLowerCase()
      );
      if (matched) setVenueId(matched.id);
    }
  }, []);

  const handleConfirm = (e) => {
    e.preventDefault();
    setErr("");
    setMsg("");

    if (!eventDate) {
      setErr("Please select an event date to book the venue.");
      return;
    }

    const entry = {
      id: `WP-${Date.now().toString().slice(-6)}`,
      venueName: selectedVenue?.name || "Venue",
      district: selectedVenue?.district || "Bangladesh",
      amount: selectedVenue?.price || 150000,
      eventDate,
      paymentMethod,
      reference: accountOrTrx.trim() || "ADVANCE-HOLD",
      status: "Booked & Payment Initiated",
    };

    const next = [entry, ...bookings];
    setBookings(next);
    localStorage.setItem("wedplan_bookings", JSON.stringify(next));
    setMsg(`Venue booked (${entry.venueName}) via ${paymentMethod}!`);
    setAccountOrTrx("");
  };

  return (
    <main style={{ minHeight: "100vh", background: "#fffdfb", color: "#1f2937", padding: "32px 20px 64px", fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <div style={{ maxWidth: 1020, margin: "0 auto", display: "grid", gap: 20 }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 30, fontWeight: 800 }}>Venue Booking &amp; Payment</h1>
            <p style={{ margin: "6px 0 0", color: "#6b7280", fontSize: 14 }}>Book your selected venue and choose your preferred payment option.</p>
          </div>
          <Link href="/venues" style={{ padding: "9px 15px", borderRadius: 999, border: "1px solid #d1d5db", textDecoration: "none", color: "#111827", fontWeight: 600, fontSize: 13 }}>← Back to Venues</Link>
        </div>

        <form onSubmit={handleConfirm} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 24, display: "grid", gap: 16 }}>
          <div>
            <label style={{ fontSize: 13, fontWeight: 700 }}>Selected Venue</label>
            <select value={venueId} onChange={(e) => setVenueId(e.target.value)} style={{ width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 10, border: "1px solid #d1d5db", marginTop: 6 }}>
              {ALL_VENUES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.district} — {v.name} (৳{Number(v.price).toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 700 }}>Event Date</label>
              <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} style={{ width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 10, border: "1px solid #d1d5db", marginTop: 6 }} />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 700 }}>Payment Method</label>
              <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} style={{ width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 10, border: "1px solid #d1d5db", marginTop: 6 }}>
                {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 700 }}>Account / TrxID / Card Ref (optional)</label>
              <input type="text" placeholder="e.g. 017XXXXXXXX or TRX9912" value={accountOrTrx} onChange={(e) => setAccountOrTrx(e.target.value)} style={{ width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 10, border: "1px solid #d1d5db", marginTop: 6 }} />
            </div>
          </div>

          <div style={{ background: "#f8fafc", border: "1px solid #e5e7eb", borderRadius: 12, padding: 14, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <span style={{ fontSize: 14 }}>Selected: <strong>{selectedVenue?.name}</strong> ({selectedVenue?.district})</span>
            <strong style={{ fontSize: 16, color: "#0f3d6e" }}>Total: ৳{Number(selectedVenue?.price || 0).toLocaleString()}</strong>
          </div>

          <button type="submit" style={{ padding: 12, borderRadius: 10, border: "none", background: "#0f3d6e", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
            Confirm Booking &amp; Proceed with {paymentMethod}
          </button>
        </form>

        {err && <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b", padding: 14, borderRadius: 12, fontWeight: 600 }}>{err}</div>}
        {msg && <div style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#065f46", padding: 14, borderRadius: 12, fontWeight: 600 }}>{msg}</div>}

        <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 22 }}>
          <h2 style={{ margin: "0 0 12px", fontSize: 18, fontWeight: 700 }}>Confirmed Bookings ({bookings.length})</h2>
          {bookings.length === 0 ? (
            <p style={{ margin: 0, color: "#6b7280", fontSize: 14 }}>No bookings yet. Select a venue and date above.</p>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {bookings.map((b) => (
                <div key={b.id} style={{ padding: 14, borderRadius: 12, border: "1px solid #e5e7eb", background: "#fafafa" }}>
                  <strong>{b.venueName}</strong> — {b.district} <span style={{ fontSize: 12, color: "#0f3d6e", fontWeight: 700 }}>({b.id})</span>
                  <p style={{ margin: "4px 0 0", fontSize: 13, color: "#4b5563" }}>
                    Date: {b.eventDate} · Payment: {b.paymentMethod} ({b.reference}) · Amount: ৳{Number(b.amount).toLocaleString()} · {b.status}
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