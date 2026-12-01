"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80";

export default function ServiceDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const serviceId = params?.id ? String(params.id) : "";

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [currentUser, setCurrentUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookingFeedback, setBookingFeedback] = useState("");
  const [bookingError, setBookingError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadSession() {
      let sessionUser = null;
      try {
        const { data } = await authClient.getSession();
        sessionUser = data?.user || null;
      } catch {
        // Fallback to phone session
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

      if (active) {
        setCurrentUser(sessionUser);
        setAuthChecked(true);
      }
    }

    loadSession();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadService() {
      if (!serviceId) {
        setErrorMsg("Invalid service ID.");
        setLoading(false);
        return;
      }

      setLoading(true);
      setErrorMsg("");

      try {
        const res = await fetch(`/api/services/${encodeURIComponent(serviceId)}`, {
          cache: "no-store",
        });
        const data = await res.json().catch(() => ({}));

        if (!active) return;

        if (!res.ok || !data?.service) {
          setErrorMsg(data?.message || "Service not found or invalid ID.");
          setService(null);
        } else {
          setService(data.service);
          if (data.service.location) {
            setEventLocation((prev) => prev || data.service.location);
          }
        }
      } catch {
        if (active) {
          setErrorMsg("Could not load service details.");
          setService(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadService();
    return () => {
      active = false;
    };
  }, [serviceId]);

  const userRole = String(currentUser?.role || "Customer").toLowerCase();
  const userId =
    currentUser?.id || currentUser?.email || currentUser?.phoneNumber || "";
  const serviceVendorId = service?.vendorId || service?.vendorEmail || "";
  const isOwnService =
    Boolean(userId) &&
    Boolean(serviceVendorId) &&
    String(userId).toLowerCase() === String(serviceVendorId).toLowerCase();
  const isApprovedAndActive =
    String(service?.status || "").toLowerCase() === "approved" &&
    (service?.active === undefined ? true : Boolean(service?.active));

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setBookingFeedback("");
    setBookingError("");

    if (!currentUser) {
      router.push(`/sign-in?next=${encodeURIComponent(`/services/${serviceId}`)}`);
      return;
    }

    if (userRole === "admin") {
      setBookingError("Admins cannot submit customer booking requests.");
      return;
    }

    if (userRole === "vendor" || isOwnService) {
      setBookingError("Vendors cannot book their own services.");
      return;
    }

    if (!isApprovedAndActive) {
      setBookingError("Only approved and active services are available for booking.");
      return;
    }

    if (!eventDate.trim() || !eventLocation.trim()) {
      setBookingError("Please provide both Event Date and Event Location.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: service.id || service._id,
          serviceName: service.serviceName || service.name,
          vendorId: service.vendorId || "",
          vendorName: service.vendorName || service.vendor || "WedPlan Vendor",
          customerId: userId,
          customerName: currentUser.name || currentUser.email || "Customer",
          eventDate: eventDate.trim(),
          eventLocation: eventLocation.trim(),
          message: message.trim(),
          image:
            service.image ||
            (service.images && service.images[0]) ||
            FALLBACK_IMAGE,
          status: "Pending",
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setBookingError(data?.message || "Could not submit booking request.");
        return;
      }

      setBookingFeedback("Booking request submitted with Pending status.");
      setEventDate("");
      setMessage("");
    } catch {
      setBookingError("Network error while submitting booking request.");
    } finally {
      setSubmitting(false);
    }
  };

  const galleryImages =
    Array.isArray(service?.images) && service.images.length > 0
      ? service.images
      : service?.image
      ? [service.image]
      : [FALLBACK_IMAGE];

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f8fafc",
        padding: "32px 20px 72px",
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        color: "#1f2937",
      }}
    >
      <div style={{ maxWidth: 1060, margin: "0 auto", display: "grid", gap: 22 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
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
            ← Back to Services
          </Link>
          <Link
            href="/"
            style={{
              textDecoration: "none",
              color: "#4b5563",
              fontWeight: 600,
              fontSize: 13,
            }}
          >
            Home
          </Link>
        </div>

        {loading ? (
          <div
            style={{
              background: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: 16,
              padding: 32,
              textAlign: "center",
              fontWeight: 700,
              color: "#0f3d6e",
            }}
          >
            Loading service details...
          </div>
        ) : errorMsg || !service ? (
          <div
            style={{
              background: "#fff",
              border: "1px solid #fecaca",
              borderRadius: 16,
              padding: 28,
              textAlign: "center",
            }}
          >
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#991b1b" }}>
              Service Unavailable
            </h1>
            <p style={{ margin: "10px 0 18px", color: "#4b5563", fontSize: 14 }}>
              {errorMsg || "This service could not be found."}
            </p>
            <Link
              href="/venues"
              style={{
                display: "inline-block",
                padding: "10px 18px",
                borderRadius: 999,
                background: "#0f3d6e",
                color: "#fff",
                textDecoration: "none",
                fontWeight: 700,
                fontSize: 13,
              }}
            >
              Browse All Services
            </Link>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
              gap: 24,
              alignItems: "start",
            }}
          >
            <section
              style={{
                background: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: 18,
                padding: 22,
                display: "grid",
                gap: 16,
              }}
            >
              <img
                src={galleryImages[0]}
                alt={service.serviceName || service.name || "Wedding Service"}
                style={{
                  width: "100%",
                  height: 300,
                  objectFit: "cover",
                  borderRadius: 14,
                }}
              />

              {galleryImages.length > 1 && (
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  {galleryImages.map((img, idx) => (
                    <img
                      key={`${img}-${idx}`}
                      src={img}
                      alt={`Gallery ${idx + 1}`}
                      style={{
                        width: 78,
                        height: 60,
                        objectFit: "cover",
                        borderRadius: 10,
                        border: "1px solid #e5e7eb",
                      }}
                    />
                  ))}
                </div>
              )}

              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#0f3d6e" }}>
                  {service.category || "Wedding Service"} · {service.location || "Bangladesh"}
                </div>
                <h1 style={{ margin: "6px 0 0", fontSize: 26, fontWeight: 800 }}>
                  {service.serviceName || service.name}
                </h1>
                <div style={{ marginTop: 8, fontSize: 20, fontWeight: 800, color: "#065f46" }}>
                  ৳{Number(service.price || 0).toLocaleString()}
                </div>
              </div>

              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.65, color: "#374151" }}>
                {service.description || "No description provided for this service."}
              </p>

              <div
                style={{
                  padding: 14,
                  borderRadius: 12,
                  background: "#f8fafc",
                  border: "1px solid #e5e7eb",
                  fontSize: 13,
                }}
              >
                <strong>Vendor:</strong>{" "}
                {service.vendorName || service.vendor || "WedPlan Partner Vendor"}
                <div style={{ marginTop: 4, color: "#4b5563" }}>
                  Status: <strong>{service.status || "Pending"}</strong> ·{" "}
                  {service.active === false ? "Inactive" : "Active"}
                </div>
              </div>
            </section>

            <section
              style={{
                background: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: 18,
                padding: 22,
                display: "grid",
                gap: 14,
              }}
            >
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Request Booking</h2>

              {bookingError && (
                <div
                  style={{
                    background: "#fef2f2",
                    border: "1px solid #fecaca",
                    color: "#991b1b",
                    padding: 12,
                    borderRadius: 12,
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  {bookingError}
                </div>
              )}

              {bookingFeedback && (
                <div
                  style={{
                    background: "#ecfdf5",
                    border: "1px solid #a7f3d0",
                    color: "#065f46",
                    padding: 12,
                    borderRadius: 12,
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  {bookingFeedback}
                </div>
              )}

              {!authChecked ? (
                <p style={{ margin: 0, fontSize: 13, color: "#6b7280" }}>Checking account...</p>
              ) : !currentUser ? (
                <div style={{ display: "grid", gap: 10 }}>
                  <p style={{ margin: 0, fontSize: 13, color: "#4b5563" }}>
                    Please sign in with a customer account to submit a booking request.
                  </p>
                  <Link
                    href={`/sign-in?next=${encodeURIComponent(`/services/${serviceId}`)}`}
                    style={{
                      display: "inline-block",
                      padding: "10px 16px",
                      borderRadius: 10,
                      background: "#0f3d6e",
                      color: "#fff",
                      textDecoration: "none",
                      fontWeight: 700,
                      fontSize: 13,
                      width: "fit-content",
                    }}
                  >
                    Sign In to Book
                  </Link>
                </div>
              ) : userRole === "admin" ? (
                <p style={{ margin: 0, fontSize: 13, color: "#991b1b", fontWeight: 600 }}>
                  Admins cannot submit customer booking requests.
                </p>
              ) : userRole === "vendor" || isOwnService ? (
                <p style={{ margin: 0, fontSize: 13, color: "#991b1b", fontWeight: 600 }}>
                  Vendors cannot book their own services.
                </p>
              ) : !isApprovedAndActive ? (
                <p style={{ margin: 0, fontSize: 13, color: "#b45309", fontWeight: 600 }}>
                  Only approved and active services are available for booking.
                </p>
              ) : (
                <form onSubmit={handleBookingSubmit} style={{ display: "grid", gap: 12 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700 }}>Event Date</label>
                    <input
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      style={{
                        width: "100%",
                        boxSizing: "border-box",
                        padding: 10,
                        borderRadius: 10,
                        border: "1px solid #d1d5db",
                        marginTop: 6,
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700 }}>Event Location</label>
                    <input
                      type="text"
                      placeholder="District / Venue Address"
                      value={eventLocation}
                      onChange={(e) => setEventLocation(e.target.value)}
                      style={{
                        width: "100%",
                        boxSizing: "border-box",
                        padding: 10,
                        borderRadius: 10,
                        border: "1px solid #d1d5db",
                        marginTop: 6,
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700 }}>Additional Message</label>
                    <textarea
                      rows={3}
                      placeholder="Any special requirements or notes..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      style={{
                        width: "100%",
                        boxSizing: "border-box",
                        padding: 10,
                        borderRadius: 10,
                        border: "1px solid #d1d5db",
                        marginTop: 6,
                      }}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    style={{
                      padding: "11px 18px",
                      borderRadius: 10,
                      border: "none",
                      background: "#0f3d6e",
                      color: "#fff",
                      fontWeight: 700,
                      fontSize: 13,
                      cursor: "pointer",
                      width: "fit-content",
                    }}
                  >
                    {submitting ? "Submitting..." : "Submit Booking Request"}
                  </button>
                </form>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}