"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";
import { ALL_VENUES } from "@/data/venues";

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#fffdfb",
    color: "#241b22",
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
    padding: "32px 20px 64px",
  },
  container: {
    maxWidth: "1040px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: "16px",
    padding: "20px 24px",
    border: "1px solid #eed8e0",
    boxShadow: "0 8px 22px rgba(60, 21, 43, 0.05)",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "10px 13px",
    borderRadius: "10px",
    border: "1px solid #dfcbd3",
    fontSize: "14px",
    marginTop: "6px",
  },
  btn: {
    marginTop: "14px",
    backgroundColor: "#e64980",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    padding: "11px 20px",
    fontWeight: 700,
    fontSize: "14px",
    cursor: "pointer",
  },
};

export default function BookingsAndPaymentsPage() {
  const [token, setToken] = useState("");
  const [selectedVenueId, setSelectedVenueId] = useState(ALL_VENUES[0]?.id || "");
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [messageText, setMessageText] = useState("");
  const [bookings, setBookings] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [notice, setNotice] = useState("");

  const loadLocalBookings = useCallback(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("wedplan_bookings") || "[]");
      if (Array.isArray(saved)) setBookings(saved);
    } catch {
      setBookings([]);
    }
  }, []);

  useEffect(() => {
    const savedToken =
      localStorage.getItem("wedplan_token") || localStorage.getItem("token") || "";
    if (savedToken) setToken(savedToken);

    loadLocalBookings();

    const params = new URLSearchParams(window.location.search);
    const venueParam = params.get("venue");
    const districtParam = params.get("district");
    if (districtParam) setEventLocation(districtParam);
    if (venueParam) {
      const found = ALL_VENUES.find(
        (v) => v.name.toLowerCase() === venueParam.toLowerCase()
      );
      if (found) setSelectedVenueId(found.id);
    }
  }, [loadLocalBookings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback("");
    setNotice("");

    if (!eventDate) {
      setNotice("Please select an event date first.");
      return;
    }

    const venue = ALL_VENUES.find((v) => v.id === selectedVenueId) || ALL_VENUES[0];
    setSubmitting(true);

    try {
      if (token.trim()) {
        localStorage.setItem("wedplan_token", token.trim());
        await apiRequest("/api/bookings", {
          method: "POST",
          token: token.trim(),
          body: {
            venueName: venue?.name,
            district: venue?.district,
            eventDate,
            eventLocation: eventLocation.trim() || venue?.location,
            message: messageText.trim(),
          },
        });
      }

      const newEntry = {
        id: `bk-${Date.now()}`,
        venueName: venue?.name || "Wedding Venue",
        district: venue?.district || "Bangladesh",
        price: venue?.price || 150000,
        eventDate,
        eventLocation: eventLocation.trim() || venue?.location || "Bangladesh",
        message: messageText.trim(),
        status: "Pending",
      };

      const updated = [newEntry, ...bookings];
      setBookings(updated);
      localStorage.setItem("wedplan_bookings", JSON.stringify(updated));
      setFeedback(`Booking request saved for ${newEntry.venueName} (${newEntry.district}).`);
      setMessageText("");
    } catch (err) {
      setNotice(
        `Backend sync skipped (${err.message}). Saved locally so you can test the UI.`
      );
      const newEntry = {
        id: `bk-${Date.now()}`,
        venueName: venue?.name || "Wedding Venue",
        district: venue?.district || "Bangladesh",
        price: venue?.price || 150000,
        eventDate,
        eventLocation: eventLocation.trim() || venue?.location || "Bangladesh",
        message: messageText.trim(),
        status: "Pending (Local)",
      };
      const updated = [newEntry, ...bookings];
      setBookings(updated);
      localStorage.setItem("wedplan_bookings", JSON.stringify(updated));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: "28px", fontWeight: 800 }}>
              Venue Bookings &amp; Payments
            </h1>
            <p style={{ margin: "4px 0 0", fontSize: "14px", color: "#6a525e" }}>
              Book wedding &amp; reception venues across all 64 districts.
            </p>
          </div>
          <Link
            href="/"
            style={{
              color: "#3c152b",
              fontWeight: 700,
              textDecoration: "none",
              fontSize: "14px",
            }}
          >
            ← Back to Venues
          </Link>
        </div>

        <section style={styles.card}>
          <label style={{ fontSize: "13px", fontWeight: 700 }}>
            Optional JWT Bearer Token (for live backend sync)
          </label>
          <input
            type="text"
            placeholder="Paste JWT token if backend auth is active..."
            value={token}
            onChange={(e) => setToken(e.target.value)}
            style={styles.input}
          />
        </section>

        <section style={styles.card}>
          <h2 style={{ margin: "0 0 12px", fontSize: "18px", fontWeight: 700 }}>
            Book a Wedding / Reception Venue
          </h2>
          <form onSubmit={handleSubmit}>
            <div>
              <label style={{ fontSize: "13px", fontWeight: 600 }}>
                Choose Venue ({ALL_VENUES.length} Venues in 64 Districts)
              </label>
              <select
                value={selectedVenueId}
                onChange={(e) => setSelectedVenueId(e.target.value)}
                style={styles.input}
              >
                {ALL_VENUES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.district} — {v.name} (৳{Number(v.price).toLocaleString()})
                  </option>
                ))}
              </select>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "12px",
                marginTop: "12px",
              }}
            >
              <div>
                <label style={{ fontSize: "13px", fontWeight: 600 }}>
                  Event Date
                </label>
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  style={styles.input}
                />
              </div>

              <div>
                <label style={{ fontSize: "13px", fontWeight: 600 }}>
                  Event Location
                </label>
                <input
                  type="text"
                  placeholder="e.g. Bogura Sadar"
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  style={styles.input}
                />
              </div>

              <div>
                <label style={{ fontSize: "13px", fontWeight: 600 }}>
                  Notes / Program Type
                </label>
                <input
                  type="text"
                  placeholder="Wedding or Reception..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  style={styles.input}
                />
              </div>
            </div>

            <button type="submit" disabled={submitting} style={styles.btn}>
              {submitting ? "Saving..." : "Confirm Venue Booking"}
            </button>
          </form>
        </section>

        {feedback && (
          <div
            style={{
              ...styles.card,
              backgroundColor: "#ecfdf5",
              borderColor: "#a7f3d0",
              color: "#065f46",
              fontWeight: 600,
            }}
          >
            {feedback}
          </div>
        )}

        {notice && (
          <div
            style={{
              ...styles.card,
              backgroundColor: "#fffbeb",
              borderColor: "#fde68a",
              color: "#92400e",
              fontWeight: 600,
            }}
          >
            {notice}
          </div>
        )}

        <section style={styles.card}>
          <h2 style={{ margin: "0 0 12px", fontSize: "18px", fontWeight: 700 }}>
            Venue Bookings ({bookings.length})
          </h2>
          {bookings.length === 0 ? (
            <p style={{ margin: 0, fontSize: "14px", color: "#6a525e" }}>
              No venue bookings yet. Select a venue and event date above.
            </p>
          ) : (
            <div style={{ display: "grid", gap: "12px" }}>
              {bookings.map((b) => (
                <div
                  key={b.id}
                  style={{
                    padding: "14px",
                    borderRadius: "12px",
                    border: "1px solid #f0e1e6",
                    backgroundColor: "#fffdfd",
                  }}
                >
                  <strong>{b.venueName}</strong> — {b.district}
                  <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#6a525e" }}>
                    Date: {b.eventDate} · Location: {b.eventLocation} · Fee: ৳
                    {Number(b.price || 0).toLocaleString()} · Status: {b.status}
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