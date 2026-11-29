"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { WEDPLAN_SERVICES } from "@/data/services";

export default function ServiceDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const pathname = usePathname();
  const serviceId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const [user, setUser] = useState(null);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [message, setMessage] = useState("");
  const [existingBookings, setExistingBookings] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const service = WEDPLAN_SERVICES.find((s) => s.id === serviceId);

  useEffect(() => {
    try {
      const rawUser = localStorage.getItem("wedplan_user");
      const parsedUser = rawUser ? JSON.parse(rawUser) : null;
      if (!parsedUser || !parsedUser.loggedIn) {
        router.replace(`/login?next=${encodeURIComponent(pathname || `/services/${serviceId}`)}`);
        return;
      }
      setUser(parsedUser);
    } catch {
      router.replace("/login");
    }

    try {
      const saved = JSON.parse(localStorage.getItem("wedplan_service_bookings") || "[]");
      if (Array.isArray(saved)) setExistingBookings(saved);
    } catch {
      setExistingBookings([]);
    }
  }, [pathname, router, serviceId]);

  useEffect(() => {
    if (service?.location && !eventLocation) {
      setEventLocation(service.location);
    }
  }, [service, eventLocation]);

  if (!service || service.status !== "Approved" || !service.active) {
    return (
      <main
        style={{
          minHeight: "100vh",
          background: "#fffdfb",
          display: "grid",
          placeItems: "center",
          padding: 24,
          fontFamily: "'Segoe UI', system-ui, sans-serif",
        }}
      >
        <div
          style={{
            maxWidth: 460,
            width: "100%",
            background: "#fff",
            border: "1px solid #fecaca",
            borderRadius: 16,
            padding: 26,
            textAlign: "center",
          }}
        >
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#991b1b" }}>
            Service Unavailable or Invalid ID
          </h1>
          <p style={{ margin: "10px 0 18px", fontSize: 14, color: "#4b5563" }}>
            The requested service ID was not found or is not currently approved and active.
          </p>
          <Link
            href="/services"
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
            Back to Browse Services
          </Link>
        </div>
      </main>
    );
  }

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!user?.loggedIn) {
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    if (user.role === "Admin") {
      setErrorMsg("Admins cannot submit customer booking requests.");
      return;
    }

    if (
      user.role === "Vendor" &&
      (user.vendorId === service.vendorId ||
        user.name === service.vendorName ||
        user.email === service.vendorEmail)
    ) {
      setErrorMsg("Vendors cannot book their own services.");
      return;
    }

    if (!eventDate || !eventLocation.trim()) {
      setErrorMsg("Please select an event date and enter the event location.");
      return;
    }

    const duplicateActive = existingBookings.some(
      (b) =>
        b.serviceId === service.id &&
        b.eventDate === eventDate &&
        b.status !== "Cancelled" &&
        b.status !== "Rejected"
    );

    if (duplicateActive) {
      setErrorMsg(
        "An active booking request already exists for this service on the selected event date."
      );
      return;
    }

    const record = {
      id: `REQ-${Date.now().toString().slice(-6)}`,
      serviceId: service.id,
      serviceName: service.serviceName,
      vendorId: service.vendorId,
      vendorName: service.vendorName,
      customerName: user.name || user.identifier || "Customer",
      eventDate,
      eventLocation: eventLocation.trim(),
      message: message.trim(),
      status: "Pending",
      createdAt: new Date().toISOString().slice(0, 10),
    };

    const next = [record, ...existingBookings];
    setExistingBookings(next);
    localStorage.setItem("wedplan_service_bookings", JSON.stringify(next));
    setSuccessMsg(`Booking request submitted (${record.id}) with status: Pending.`);
    setMessage("");
  };

  const images = service.images?.length ? service.images : [];
  const activePhoto = images[selectedImageIdx] || images[0];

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
      <div style={{ maxWidth: 1120, margin: "0 auto", display: "grid", gap: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <Link
            href="/services"
            style={{
              padding: "8px 14px",
              borderRadius: 999,
              border: "1px solid #d1d5db",
              textDecoration: "none",
              color: "#111827",
              fontWeight: 600,
              fontSize: 13,
            }}
          >
            ← Back to Services
          </Link>
          <span style={{ fontSize: 12, color: "#6b7280", fontWeight: 600 }}>
            Logged in as: {user?.name || user?.identifier || "Guest"} ({user?.role || "Customer"})
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 24,
            alignItems: "start",
          }}
        >
          <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 18 }}>
            <img
              src={activePhoto}
              alt={service.serviceName}
              style={{ width: "100%", height: 300, objectFit: "cover", borderRadius: 12, display: "block" }}
            />
            {images.length > 1 && (
              <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                {images.map((imgUrl, idx) => (
                  <button
                    key={imgUrl + idx}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    style={{
                      padding: 2,
                      borderRadius: 8,
                      border: selectedImageIdx === idx ? "2px solid #0f3d6e" : "1px solid #d1d5db",
                      background: "#fff",
                      cursor: "pointer",
                    }}
                  >
                    <img
                      src={imgUrl}
                      alt={`${service.serviceName} ${idx + 1}`}
                      style={{ width: 76, height: 54, objectFit: "cover", borderRadius: 6, display: "block" }}
                    />
                  </button>
                ))}
              </div>
            )}

            <div style={{ marginTop: 18 }}>
              <span
                style={{
                  display: "inline-block",
                  padding: "4px 10px",
                  borderRadius: 999,
                  background: "#eef2ff",
                  color: "#0f3d6e",
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {service.category}
              </span>
              <h1 style={{ margin: "10px 0 6px", fontSize: 26, fontWeight: 800 }}>
                {service.serviceName}
              </h1>
              <p style={{ margin: "0 0 10px", fontSize: 14, color: "#4b5563" }}>
                Location: <strong>{service.location}</strong> · Capacity: <strong>{service.capacity}</strong>
              </p>
              <p style={{ margin: "0 0 14px", fontSize: 20, fontWeight: 800, color: "#0f3d6e" }}>
                ৳{Number(service.price).toLocaleString()}
              </p>
              <p style={{ margin: "0 0 16px", fontSize: 14, lineHeight: 1.6, color: "#374151" }}>
                {service.description}
              </p>

              <div style={{ padding: 14, borderRadius: 12, background: "#f8fafc", border: "1px solid #e5e7eb" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#6b7280" }}>VENDOR INFORMATION</div>
                <div style={{ fontSize: 15, fontWeight: 700, marginTop: 4 }}>{service.vendorName}</div>
                <div style={{ fontSize: 13, color: "#4b5563" }}>{service.vendorEmail}</div>
              </div>
            </div>
          </section>

          <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 22 }}>
            <h2 style={{ margin: "0 0 6px", fontSize: 20, fontWeight: 800 }}>Request Booking</h2>
            <p style={{ margin: "0 0 16px", fontSize: 13, color: "#6b7280" }}>
              Customer: <strong>{user?.name || user?.identifier}</strong> · Vendor: <strong>{service.vendorName}</strong>
            </p>

            <form onSubmit={handleBookingSubmit} style={{ display: "grid", gap: 14 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 700 }}>Event Date</label>
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  style={{ width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 10, border: "1px solid #d1d5db", marginTop: 6 }}
                />
              </div>

              <div>
                <label style={{ fontSize: 13, fontWeight: 700 }}>Event Location</label>
                <input
                  type="text"
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  style={{ width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 10, border: "1px solid #d1d5db", marginTop: 6 }}
                />
              </div>

              <div>
                <label style={{ fontSize: 13, fontWeight: 700 }}>Additional Message</label>
                <textarea
                  rows={3}
                  placeholder="Share guest estimate, ceremony type, or special requirements..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  style={{ width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 10, border: "1px solid #d1d5db", marginTop: 6 }}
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
                Submit Booking Request
              </button>
            </form>

            {errorMsg && (
              <div style={{ marginTop: 14, background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b", padding: 12, borderRadius: 10, fontSize: 13, fontWeight: 600 }}>
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div style={{ marginTop: 14, background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#065f46", padding: 12, borderRadius: 10, fontSize: 13, fontWeight: 600 }}>
                {successMsg}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}