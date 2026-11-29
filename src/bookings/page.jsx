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
    padding: "32px 20px 60px",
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

export default function BookingsPage() {
  const [token, setToken] = useState("");
  const [selectedVenueId, setSelectedVenueId] = useState(ALL_VENUES[0]?.id || "");
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [messageText, setMessageText] = useState("");
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const saved =
      localStorage.getItem("wedplan_token") || localStorage.getItem("token") || "";
    if (saved) setToken(saved);

    const params = new URLSearchParams(window.location.search);
    const venueParam = params.get("venue");
    const districtParam = params.get("district");
    if (districtParam) {
      setEventLocation(districtParam);
    }
    if (venueParam) {
      const matched = ALL_VENUES.find(
        (v) => v.name.toLowerCase() === venueParam.toLowerCase()
      );
      if (matched) setSelectedVenueId(matched.id);
    }
  }, []);

  const loadBookings = useCallback(async (authToken) => {
    const cleanToken = (authToken || "").trim();
    if (!cleanToken) {
      setError(
        "No JWT token found. Paste a valid Bearer token above to load bookings from the backend."
      );
      return;
    }

    try {
      setLoading(true);
      setError("");
      const data = await apiRequest("/api/bookings", {
        method: "GET",
        token: cleanToken,
      });
      setBookings(Array.isArray(data.bookings) ? data.bookings : []);
    } catch (err) {
      setError(
        err.message ||
          "Could not fetch bookings. Ensure backend is running on port 5000 and token is valid."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (token.trim()) {
      localStorage.setItem("wedplan_token", token.trim());
      loadBookings(token.trim());
    }
  }, [token, loadBookings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFeedback("");

    if (!token.trim()) {
      setError("Please enter a valid JWT Bearer token before submitting a booking.");
      return;
    }
    if (!eventDate) {
      setError("Please choose an event date.");
      return;
    }

    const chosenVenue =
      ALL_VENUES.find((v) => v.id === selectedVenueId) || ALL_VENUES[0];

    try {
      setSubmitting(true);
      const res = await apiRequest("/api/bookings", {
        method: "POST",
        token: token.trim(),
        body: {
          venueName: chosenVenue?.name,
          district: chosenVenue?.district,
          eventDate,
          eventLocation: eventLocation.trim() || chosenVenue?.location,
          message: messageText.trim(),
        },
      });
      setFeedback(res.message || "Booking request submitted successfully.");
      setMessageText("");
      await loadBookings(token.trim());
    } catch (err) {
      setError(err.message || "Failed to submit booking request.");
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
              Venue Bookings &amp; Subscription Checkout
            </h1>
            <p style={{ margin: "4px 0 0", fontSize: "14px", color: "#6a525e" }}>
              Request bookings for wedding &amp; reception venues across 64 districts.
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
            ← Back to 64 Districts Venues
          </Link>
        </div>

        <section style={styles.card}>
          <label style={{ fontSize: "13px", fontWeight: 700 }}>
            JWT Bearer Token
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
          <h2 style={{ margin: "0 0 12px", fontSize: "18px", fontWeight: 700 }}>
            Submit Booking Request
          </h2>
          <form onSubmit={handleSubmit}>
            <div>
              <label style={{ fontSize: "13px", fontWeight: 600 }}>
                Select Venue ({ALL_VENUES.length} Venues in 64 Districts)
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
                  placeholder="e.g. Bogura Sadar or Gulshan, Dhaka"
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  style={styles.input}
                />
              </div>

              <div>
                <label style={{ fontSize: "13px", fontWeight: 600 }}>
                  Additional Message
                </label>
                <input
                  type="text"
                  placeholder="Wedding / Reception details..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  style={styles.input}
                />
              </div>
            </div>

            <button type="submit" disabled={submitting} style={styles.btn}>
              {submitting ? "Submitting..." : "Submit Booking Request"}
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

        {error && (
          <div
            style={{
              ...styles.card,
              backgroundColor: "#fef2f2",
              borderColor: "#fecaca",
              color: "#991b1b",
              fontWeight: 600,
            }}
          >
            {error}
          </div>
        )}

        <section style={styles.card}>
          <h2 style={{ margin: "0 0 12px", fontSize: "18px", fontWeight: 700 }}>
            Bookings List ({bookings.length})
          </h2>
          {loading ? (
            <p style={{ margin: 0, fontSize: "14px", color: "#6a525e" }}>
              Loading bookings...
            </p>
          ) : bookings.length === 0 ? (
            <p style={{ margin: 0, fontSize: "14px", color: "#6a525e" }}>
              No bookings displayed yet. Add a valid token or submit a request.
            </p>
          ) : (
            <div style={{ display: "grid", gap: "12px" }}>
              {bookings.map((b) => (
                <div
                  key={b._id || b.id}
                  style={{
                    padding: "14px",
                    borderRadius: "12px",
                    border: "1px solid #f0e1e6",
                    backgroundColor: "#fffdfd",
                  }}
                >
                  <strong>{b.venueName || b.serviceTitle || "Venue Booking"}</strong>
                  <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#6a525e" }}>
                    Date: {b.eventDate || "N/A"} · Location: {b.eventLocation || "N/A"}{" "}
                    · Status: {b.status || "Pending"}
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