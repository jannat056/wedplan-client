"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import LocalPaymentForm from "@/components/LocalPaymentModalOrForm";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80";

function ServiceDetailsContent() {
  const params = useParams();
  const router = useRouter();
  const serviceId = params?.id ? String(params.id) : "";

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const [currentUser, setCurrentUser] = useState(null);
  const [authToken, setAuthToken] = useState("");
  const [authChecked, setAuthChecked] = useState(false);

  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookingFeedback, setBookingFeedback] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [createdBooking, setCreatedBooking] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadSessionAndSync() {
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

      let syncedToken = "";
      if (sessionUser) {
        try {
          const syncRes = await apiRequest("/api/auth/sync", {
            method: "POST",
            body: {
              name: sessionUser.name || sessionUser.email || "User",
              email: sessionUser.email || "",
              phoneNumber: sessionUser.phoneNumber || sessionUser.phone || "",
              role: sessionUser.role || "Customer",
            },
          });
          syncedToken = syncRes?.token || "";
          if (syncedToken && typeof window !== "undefined") {
            localStorage.setItem("wedplan_token", syncedToken);
          }
        } catch {
          if (typeof window !== "undefined") {
            syncedToken = localStorage.getItem("wedplan_token") || "";
          }
        }
      }

      if (active) {
        setCurrentUser(sessionUser);
        setAuthToken(syncedToken);
        setAuthChecked(true);
      }
    }

    loadSessionAndSync();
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
        const data = await apiRequest(
          `/api/services/${encodeURIComponent(serviceId)}`
        );
        const foundService = data?.service || data;

        if (!active) return;

        if (!foundService || (!foundService._id && !foundService.id)) {
          setErrorMsg(data?.message || "Service not found or invalid ID.");
          setService(null);
        } else {
          setService(foundService);
          if (foundService.location) {
            setEventLocation((prev) => prev || foundService.location);
          }
        }
      } catch (err) {
        if (active) {
          setErrorMsg(err?.message || "Could not load service details.");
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
      router.push(
        `/sign-in?next=${encodeURIComponent(`/services/${serviceId}`)}`
      );
      return;
    }

    if (userRole === "vendor" || isOwnService) {
      setBookingError("Vendors cannot book their own services.");
      return;
    }

    if (!isApprovedAndActive) {
      setBookingError(
        "Only approved and active services are available for booking."
      );
      return;
    }

    if (!eventDate.trim() || !eventLocation.trim()) {
      setBookingError("Please provide both Event Date and Event Location.");
      return;
    }

    setSubmitting(true);
    try {
      const tokenToUse =
        authToken ||
        (typeof window !== "undefined"
          ? localStorage.getItem("wedplan_token") || ""
          : "");

      const data = await apiRequest("/api/bookings", {
        method: "POST",
        token: tokenToUse,
        body: {
          serviceId: service._id || service.id,
          serviceName: service.serviceName || service.name,
          vendorId: service.vendorId || "",
          vendorName: service.vendorName || service.vendor || "WedPlan Vendor",
          customerId: userId,
          customerName: currentUser.name || currentUser.email || "Customer",
          eventDate: eventDate.trim(),
          eventLocation: eventLocation.trim(),
          message: message.trim(),
          amount: Number(service.price || service.basePrice || 0),
          image:
            service.image ||
            (Array.isArray(service.images) && service.images[0]) ||
            FALLBACK_IMAGE,
          status: "Pending",
        },
      });

      const bookingObj = data?.booking || data;
      setCreatedBooking(bookingObj);
      setBookingFeedback(
        "Booking created! Now proceed to Stripe Checkout to pay."
      );
      setEventDate("");
      setMessage("");
    } catch (err) {
      setBookingError(err?.message || "Could not submit booking request.");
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
            Back to Services & Venues
          </Link>
        </div>

        {loading && (
          <div style={{ background: "#fff", padding: 24, borderRadius: 12 }}>
            Loading service details...
          </div>
        )}

        {!loading && errorMsg && (
          <div
            style={{
              background: "#fff",
              padding: 24,
              borderRadius: 12,
              color: "#b91c1c",
            }}
          >
            {errorMsg}
          </div>
        )}

        {!loading && service && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: 24,
              alignItems: "start",
            }}
          >
            <section
              style={{
                background: "#fff",
                borderRadius: 14,
                padding: 20,
                boxShadow: "0 4px 16px rgba(15, 23, 42, 0.06)",
                display: "grid",
                gap: 14,
              }}
            >
              <img
                src={galleryImages[0]}
                alt={service.serviceName || service.name || "Service"}
                style={{
                  width: "100%",
                  height: 280,
                  objectFit: "cover",
                  borderRadius: 10,
                }}
              />
              <h1 style={{ margin: 0, fontSize: 24 }}>
                {service.serviceName || service.name}
              </h1>
              <p style={{ margin: 0, color: "#4b5563", lineHeight: 1.6 }}>
                {service.description || "Wedding service package details."}
              </p>
              <div style={{ fontWeight: 700, fontSize: 18, color: "#0f3d6e" }}>
                Price: ৳{service.price || service.basePrice || 0}
              </div>
              <div style={{ fontSize: 14, color: "#475569" }}>
                Location: {service.location || "Bangladesh"}
              </div>
            </section>

            <section
              style={{
                background: "#fff",
                borderRadius: 14,
                padding: 20,
                boxShadow: "0 4px 16px rgba(15, 23, 42, 0.06)",
                display: "grid",
                gap: 16,
              }}
            >
              <h2 style={{ margin: 0, fontSize: 20 }}>Book This Service</h2>

              {authChecked && !currentUser && (
                <p style={{ margin: 0, fontSize: 14, color: "#475569" }}>
                  Please sign in to submit a booking and pay via Stripe.
                </p>
              )}

              <form onSubmit={handleBookingSubmit} style={{ display: "grid", gap: 12 }}>
                <div>
                  <label style={{ display: "block", fontSize: 14, marginBottom: 4 }}>
                    Event Date
                  </label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    required
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: 8,
                      border: "1px solid #cbd5e1",
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 14, marginBottom: 4 }}>
                    Event Location
                  </label>
                  <input
                    type="text"
                    value={eventLocation}
                    onChange={(e) => setEventLocation(e.target.value)}
                    placeholder="Venue or address"
                    required
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: 8,
                      border: "1px solid #cbd5e1",
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 14, marginBottom: 4 }}>
                    Notes / Message
                  </label>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Any special requests..."
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: 8,
                      border: "1px solid #cbd5e1",
                    }}
                  />
                </div>

                {bookingError && (
                  <p style={{ margin: 0, color: "#dc2626", fontSize: 14 }}>
                    {bookingError}
                  </p>
                )}

                {bookingFeedback && (
                  <p style={{ margin: 0, color: "#15803d", fontSize: 14 }}>
                    {bookingFeedback}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    padding: "11px 16px",
                    borderRadius: 8,
                    border: "none",
                    background: "#0f3d6e",
                    color: "#fff",
                    fontWeight: 600,
                    cursor: submitting ? "not-allowed" : "pointer",
                    opacity: submitting ? 0.6 : 1,
                  }}
                >
                  {submitting ? "Submitting Booking..." : "Create Booking"}
                </button>
              </form>

              {createdBooking && (
                <div style={{ marginTop: 8 }}>
                  <LocalPaymentForm
                    booking={{
                      _id: createdBooking._id || createdBooking.id,
                      amount:
                        createdBooking.amount ||
                        service.price ||
                        service.basePrice ||
                        0,
                    }}
                    token={authToken}
                  />
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}

export default function ServiceDetailsPage() {
  return (
    <Suspense
      fallback={
        <main
          style={{
            minHeight: "100vh",
            background: "#f8fafc",
            padding: "32px 20px 72px",
            fontFamily: "'Segoe UI', system-ui, sans-serif",
            color: "#1f2937",
          }}
        >
          <div style={{ maxWidth: 1060, margin: "0 auto" }}>
            <div style={{ background: "#fff", padding: 24, borderRadius: 12 }}>
              Loading service details...
            </div>
          </div>
        </main>
      }
    >
      <ServiceDetailsContent />
    </Suspense>
  );
}
