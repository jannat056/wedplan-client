"use client";

import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import LocalPaymentForm from "@/components/LocalPaymentModalOrForm";

const styles = {
  page: {
    minHeight: "100vh",
    background:
      "radial-gradient(circle at top right, #fff1f5 0%, #fdf8f4 45%, #f7efe8 100%)",
    color: "#231921",
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
    padding: "32px 18px 64px",
  },
  container: {
    maxWidth: "1040px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: "22px",
  },
  hero: {
    background: "linear-gradient(135deg, #3b1429 0%, #682245 60%, #8f3b5b 100%)",
    color: "#fff8f3",
    borderRadius: "20px",
    padding: "28px 28px",
    boxShadow: "0 18px 40px rgba(59, 20, 41, 0.16)",
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "16px",
    border: "1px solid rgba(243, 205, 145, 0.35)",
  },
  badge: {
    display: "inline-block",
    fontSize: "12px",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    background: "rgba(243, 205, 145, 0.18)",
    color: "#f7d794",
    padding: "5px 12px",
    borderRadius: "999px",
    marginBottom: "8px",
    fontWeight: 600,
  },
  title: {
    margin: 0,
    fontSize: "30px",
    fontWeight: 700,
    letterSpacing: "-0.02em",
  },
  subtitle: {
    margin: "6px 0 0",
    fontSize: "14px",
    color: "#f6e5ec",
  },
  refreshBtn: {
    background: "#f3cd91",
    color: "#2c1020",
    border: "none",
    borderRadius: "12px",
    padding: "11px 18px",
    fontWeight: 700,
    fontSize: "13px",
    cursor: "pointer",
    boxShadow: "0 6px 16px rgba(0, 0, 0, 0.15)",
  },
  card: {
    background: "#ffffff",
    borderRadius: "18px",
    padding: "22px 24px",
    border: "1px solid #efe2e6",
    boxShadow: "0 10px 28px rgba(44, 16, 32, 0.05)",
  },
  sectionTitle: {
    margin: "0 0 14px",
    fontSize: "18px",
    fontWeight: 700,
    color: "#3b1429",
  },
  label: {
    display: "block",
    fontSize: "13px",
    fontWeight: 600,
    color: "#5b3a4a",
    marginBottom: "6px",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px 14px",
    borderRadius: "11px",
    border: "1px solid #dcc7cf",
    fontSize: "14px",
    color: "#231921",
    background: "#fffdfd",
    outline: "none",
  },
  grid3: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "14px",
  },
  primaryBtn: {
    marginTop: "14px",
    background: "linear-gradient(135deg, #682245 0%, #8f3b5b 100%)",
    color: "#ffffff",
    border: "none",
    borderRadius: "12px",
    padding: "11px 22px",
    fontSize: "14px",
    fontWeight: 600,
    cursor: "pointer",
  },
  bookingsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
    gap: "16px",
  },
  bookingCard: {
    background: "#ffffff",
    borderRadius: "16px",
    padding: "18px 20px",
    border: "1px solid #ead8df",
    boxShadow: "0 8px 22px rgba(44, 16, 32, 0.05)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    gap: "12px",
  },
  pill: {
    background: "#fdf2f6",
    color: "#7a254d",
    padding: "4px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 600,
    textTransform: "capitalize",
  },
  payBtn: {
    background: "#2c1020",
    color: "#f7d794",
    border: "none",
    borderRadius: "10px",
    padding: "9px 16px",
    fontSize: "13px",
    fontWeight: 600,
    cursor: "pointer",
    alignSelf: "flex-start",
  },
};

export default function BookingsPage() {
  const [token, setToken] = useState("");
  const [bookings, setBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [serviceId, setServiceId] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const savedToken =
      localStorage.getItem("wedplan_token") ||
      localStorage.getItem("token") ||
      "";
    if (savedToken) {
      setToken(savedToken);
    }
  }, []);

  const fetchBookings = useCallback(async (activeToken) => {
    const authToken = (activeToken || "").trim();
    if (!authToken) {
      setError("Please paste a valid JWT token to load bookings.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const data = await apiRequest("/api/bookings", {
        method: "GET",
        token: authToken,
      });
      setBookings(data.bookings || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      localStorage.setItem("wedplan_token", token);
      fetchBookings(token);
    }
  }, [token, fetchBookings]);

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!token.trim()) {
      setError("JWT token is required to create a booking.");
      return;
    }

    try {
      setCreating(true);
      const res = await apiRequest("/api/bookings", {
        method: "POST",
        token: token.trim(),
        body: {
          serviceId: serviceId.trim(),
          eventDate: eventDate.trim(),
          notes: notes.trim(),
        },
      });

      setServiceId("");
      setEventDate("");
      setNotes("");
      setMessage(res.message || "Booking created successfully.");
      await fetchBookings(token);
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handlePaymentSuccess = async (res) => {
    setSelectedBooking(null);
    setMessage(res.message || "Payment submitted and booking updated.");
    await fetchBookings(token);
  };

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <header style={styles.hero}>
          <div>
            <div style={styles.badge}>WedPlan • Bangladesh Wedding Concierge</div>
            <h1 style={styles.title}>Bookings & Local Payments</h1>
            <p style={styles.subtitle}>
              Seamless bookings with bKash, Nagad, Rocket, Card, and Bank settlement.
            </p>
          </div>
          <button
            type="button"
            onClick={() => fetchBookings(token)}
            style={styles.refreshBtn}
          >
            Refresh Bookings
          </button>
        </header>

        <section style={styles.card}>
          <label style={styles.label}>
            JWT Bearer Token (auto-saved in browser localStorage)
          </label>
          <input
            type="text"
            placeholder="Paste your JWT token here..."
            value={token}
            onChange={(e) => setToken(e.target.value)}
            style={styles.input}
          />
        </section>

        <section style={styles.card}>
          <h2 style={styles.sectionTitle}>Create New Booking</h2>
          <form onSubmit={handleCreateBooking}>
            <div style={styles.grid3}>
              <div>
                <label style={styles.label}>Service ID</label>
                <input
                  type="text"
                  placeholder="e.g. 674a..."
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                  style={styles.input}
                  required
                />
              </div>
              <div>
                <label style={styles.label}>Event Date</label>
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  style={styles.input}
                />
              </div>
              <div>
                <label style={styles.label}>Notes (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Holud & reception coverage"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  style={styles.input}
                />
              </div>
            </div>
            <button type="submit" disabled={creating} style={styles.primaryBtn}>
              {creating ? "Creating Booking..." : "Book Service"}
            </button>
          </form>
        </section>

        {message && (
          <div
            style={{
              ...styles.card,
              padding: "14px 18px",
              background: "#ecfdf5",
              borderColor: "#a7f3d0",
              color: "#065f46",
              fontWeight: 500,
            }}
          >
            {message}
          </div>
        )}

        {error && (
          <div
            style={{
              ...styles.card,
              padding: "14px 18px",
              background: "#fef2f2",
              borderColor: "#fecaca",
              color: "#991b1b",
              fontWeight: 500,
            }}
          >
            {error}
          </div>
        )}

        {selectedBooking && (
          <section style={styles.card}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "12px",
              }}
            >
              <h2 style={{ ...styles.sectionTitle, margin: 0 }}>
                Pay for: {selectedBooking.serviceTitle}
              </h2>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "#682245",
                  fontWeight: 600,
                  cursor: "pointer",
                  textDecoration: "underline",
                }}
              >
                Close
              </button>
            </div>
            <LocalPaymentForm
              booking={selectedBooking}
              token={token.trim()}
              onSuccess={handlePaymentSuccess}
            />
          </section>
        )}

        <section>
          <h2 style={styles.sectionTitle}>Your Bookings ({bookings.length})</h2>
          {loading ? (
            <div style={styles.card}>Loading bookings...</div>
          ) : bookings.length === 0 ? (
            <div style={styles.card}>No bookings found yet.</div>
          ) : (
            <div style={styles.bookingsGrid}>
              {bookings.map((booking) => (
                <div key={booking._id} style={styles.bookingCard}>
                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: "10px",
                      }}
                    >
                      <div>
                        <h3 style={{ margin: 0, fontSize: "17px", color: "#2c1020" }}>
                          {booking.serviceTitle}
                        </h3>
                        <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#8c727e" }}>
                          ID: {booking._id}
                        </p>
                      </div>
                      <span style={styles.pill}>{booking.status}</span>
                    </div>

                    <p style={{ margin: "12px 0 4px", fontSize: "14px" }}>
                      <strong>Amount:</strong> ৳{booking.amount} ·{" "}
                      <strong>Payment:</strong>{" "}
                      <span style={{ textTransform: "capitalize" }}>
                        {booking.paymentStatus}
                      </span>
                    </p>

                    {booking.eventDate && (
                      <p style={{ margin: "4px 0", fontSize: "13px", color: "#5b3a4a" }}>
                        <strong>Event Date:</strong> {booking.eventDate}
                      </p>
                    )}

                    {booking.paymentMethod && (
                      <p style={{ margin: "6px 0 0", fontSize: "12px", color: "#6e525f" }}>
                        Method: {booking.paymentMethod} · TrxID: {booking.transactionId}
                      </p>
                    )}
                  </div>

                  {booking.paymentStatus !== "paid" && (
                    <button
                      type="button"
                      onClick={() => setSelectedBooking(booking)}
                      style={styles.payBtn}
                    >
                      Pay Now
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}