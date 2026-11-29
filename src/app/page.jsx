"use client";

import { useCallback, useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import LocalPaymentForm from "@/components/LocalPaymentModalOrForm";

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
      setError("Please enter or save a valid JWT token to load bookings.");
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
    <main className="mx-auto max-w-5xl space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold">WedPlan Bookings & Local Payments</h1>
          <p className="text-sm text-gray-600">
            Manage bookings and pay via bKash, Nagad, Rocket, Card, or Bank.
          </p>
        </div>
        <button
          type="button"
          onClick={() => fetchBookings(token)}
          className="rounded border px-3 py-1.5 text-sm font-medium hover:bg-gray-50"
        >
          Refresh Bookings
        </button>
      </div>

      {/* JWT Token Box */}
      <section className="space-y-2 rounded-lg border p-4 bg-white shadow-sm">
        <label className="block text-sm font-medium">
          JWT Bearer Token (saved automatically in localStorage)
        </label>
        <input
          type="text"
          placeholder="Paste your JWT token here..."
          value={token}
          onChange={(e) => setToken(e.target.value)}
          className="w-full rounded border px-3 py-2 text-sm"
        />
      </section>

      {/* Quick Create Booking Form */}
      <section className="rounded-lg border p-4 bg-white shadow-sm">
        <h2 className="mb-3 text-lg font-semibold">Create New Booking</h2>
        <form onSubmit={handleCreateBooking} className="grid gap-3 md:grid-cols-3">
          <input
            type="text"
            placeholder="Service ID (e.g. 674a...)"
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
            className="rounded border px-3 py-2 text-sm"
            required
          />
          <input
            type="date"
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className="rounded border px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Notes (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="rounded border px-3 py-2 text-sm"
          />
          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={creating}
              className="rounded bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {creating ? "Creating Booking..." : "Book Service"}
            </button>
          </div>
        </form>
      </section>

      {message && (
        <div className="rounded border border-green-300 bg-green-50 p-3 text-sm text-green-800">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Active Local Payment Form */}
      {selectedBooking && (
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">
              Pay for: {selectedBooking.serviceTitle}
            </h2>
            <button
              type="button"
              onClick={() => setSelectedBooking(null)}
              className="text-sm text-gray-600 underline"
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

      {/* Bookings List */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Your Bookings ({bookings.length})</h2>

        {loading ? (
          <p className="text-sm text-gray-500">Loading bookings...</p>
        ) : bookings.length === 0 ? (
          <p className="rounded border p-4 text-sm text-gray-500 bg-white">
            No bookings found yet.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {bookings.map((booking) => (
              <div
                key={booking._id}
                className="space-y-2 rounded-lg border p-4 bg-white shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold">{booking.serviceTitle}</h3>
                    <p className="text-xs text-gray-500">
                      ID: {booking._id}
                    </p>
                  </div>
                  <span className="rounded bg-gray-100 px-2.5 py-1 text-xs font-medium capitalize">
                    {booking.status}
                  </span>
                </div>

                <p className="text-sm">
                  <strong>Amount:</strong> ৳{booking.amount} |{" "}
                  <strong>Payment:</strong>{" "}
                  <span className="capitalize">{booking.paymentStatus}</span>
                </p>

                {booking.eventDate && (
                  <p className="text-sm text-gray-600">
                    <strong>Event Date:</strong> {booking.eventDate}
                  </p>
                )}

                {booking.paymentMethod && (
                  <p className="text-xs text-gray-600">
                    Method: {booking.paymentMethod} | TrxID:{" "}
                    {booking.transactionId}
                  </p>
                )}

                {booking.paymentStatus !== "paid" && (
                  <button
                    type="button"
                    onClick={() => setSelectedBooking(booking)}
                    className="mt-2 rounded bg-black px-3 py-1.5 text-xs font-medium text-white"
                  >
                    Pay Now
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}