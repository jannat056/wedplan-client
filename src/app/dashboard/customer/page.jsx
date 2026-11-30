"use client";

import React, { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";

const INITIAL_CUSTOMER_BOOKINGS = [
  {
    id: "BK-101",
    serviceName: "Momo Inn Park & Resort",
    image:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=600&q=80",
    vendorName: "Momo Inn Hospitality",
    eventDate: "2027-01-18",
    eventLocation: "Bogura",
    requestedAt: "2026-11-20",
    status: "Pending",
  },
  {
    id: "BK-102",
    serviceName: "Naz Garden Banquet & Lawn",
    image:
      "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=600&q=80",
    vendorName: "Naz Garden Events",
    eventDate: "2027-02-05",
    eventLocation: "Bogura",
    requestedAt: "2026-11-15",
    status: "Accepted",
  },
];

async function uploadProfileImageToImgBB(file) {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!apiKey) {
    throw new Error("NEXT_PUBLIC_IMGBB_API_KEY is not configured in .env.local");
  }
  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
    method: "POST",
    body: formData,
  });
  const data = await res.json();
  if (!res.ok || !data?.success || !data?.data?.url) {
    throw new Error(data?.error?.message || "ImgBB upload failed");
  }
  return data.data.url;
}

export default function CustomerDashboardPage() {
  const [tab, setTab] = useState("overview");
  const [bookings, setBookings] = useState(INITIAL_CUSTOMER_BOOKINGS);
  const [profileName, setProfileName] = useState("Customer User");
  const [profileImage, setProfileImage] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [statusNote, setStatusNote] = useState("");
  useEffect(() => {
    let active = true;

    async function loadCustomerData() {
      try {
        const res = await fetch("/api/auth/get-session", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (active && data?.user?.name) {
            setProfileName(data.user.name);
          }
          if (active && data?.user?.image) {
            setProfileImage(data.user.image);
          }
        }
      } catch {
        // Fallback to localStorage below
      }

      try {
        const savedUser = JSON.parse(
          localStorage.getItem("wedplan_user") || "{}"
        );
        if (active && savedUser?.name) setProfileName(savedUser.name);
        if (active && savedUser?.image) setProfileImage(savedUser.image);

        const savedCustomer = JSON.parse(
          localStorage.getItem("wedplan_customer_bookings") || "null"
        );
        const savedServiceBookings = JSON.parse(
          localStorage.getItem("wedplan_service_bookings") || "null"
        );

        if (active && Array.isArray(savedCustomer) && savedCustomer.length > 0) {
          setBookings(savedCustomer);
        } else if (
          active &&
          Array.isArray(savedServiceBookings) &&
          savedServiceBookings.length > 0
        ) {
          const mapped = savedServiceBookings.map((b, idx) => ({
            id: b.id || `BK-${200 + idx}`,
            serviceName: b.serviceName || "Wedding Service",
            image:
              b.image ||
              "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=600&q=80",
            vendorName: b.vendorName || "WedPlan Vendor",
            eventDate: b.eventDate || "2027-01-25",
            eventLocation: b.eventLocation || "Bangladesh",
            requestedAt: b.createdAt || "2026-11-30",
            status: b.status || "Pending",
          }));
          setBookings(mapped);
        }
      } catch {
        // Ignore localStorage read errors
      }
    }

    loadCustomerData();
    return () => {
      active = false;
    };
  }, []);

  const handleCancelBooking = async (id) => {
    const target = bookings.find((b) => b.id === id);
    if (!target || target.status !== "Pending") return;

    try {
      await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Cancelled" }),
      });
    } catch {
      // Keep local update synced
    }

    const updated = bookings.map((b) => {
      if (b.id === id && b.status === "Pending") {
        return { ...b, status: "Cancelled" };
      }
      return b;
    });
    setBookings(updated);
    localStorage.setItem("wedplan_customer_bookings", JSON.stringify(updated));
    setStatusNote(`Booking ${id} has been cancelled.`);
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setStatusNote("");
    try {
      const url = await uploadProfileImageToImgBB(file);
      setProfileImage(url);
      setStatusNote("Profile image uploaded via ImgBB.");
    } catch (err) {
      setStatusNote(err.message || "Failed to upload profile image.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    try {
      const prev = JSON.parse(localStorage.getItem("wedplan_user") || "{}");
      localStorage.setItem(
        "wedplan_user",
        JSON.stringify({ ...prev, name: profileName, image: profileImage })
      );
      setStatusNote("Customer profile updated (role remains unchanged).");
    } catch {
      setStatusNote("Could not save profile.");
    }
  };

  const pendingCount = bookings.filter((b) => b.status === "Pending").length;
  const acceptedCount = bookings.filter((b) => b.status === "Accepted").length;
  const rejectedCount = bookings.filter((b) => b.status === "Rejected").length;
  return (
    <DashboardShell
      requiredRole="Customer"
      activeTab={tab}
      onSelectTab={setTab}
      title="Customer Dashboard"
      subtitle="Track your booking requests, manage pending reservations, and update profile settings."
    >
      {statusNote && (
        <div
          style={{
            background: "#ecfdf5",
            border: "1px solid #a7f3d0",
            color: "#065f46",
            padding: 12,
            borderRadius: 12,
            fontWeight: 600,
            fontSize: 13,
          }}
        >
          {statusNote}
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 14,
        }}
      >
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 18 }}>
          <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 700 }}>TOTAL BOOKING REQUESTS</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: "#0f3d6e", marginTop: 4 }}>
            {bookings.length}
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 18 }}>
          <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 700 }}>PENDING BOOKINGS</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: "#b45309", marginTop: 4 }}>
            {pendingCount}
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 18 }}>
          <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 700 }}>ACCEPTED BOOKINGS</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: "#065f46", marginTop: 4 }}>
            {acceptedCount}
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 18 }}>
          <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 700 }}>REJECTED BOOKINGS</div>
          <div style={{ fontSize: 26, fontWeight: 800, color: "#991b1b", marginTop: 4 }}>
            {rejectedCount}
          </div>
        </div>
      </div>

      {(tab === "overview" || tab === "bookings") && (
        <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 22 }}>
          <h2 style={{ margin: "0 0 14px", fontSize: 18, fontWeight: 800 }}>My Bookings</h2>
          <div style={{ display: "grid", gap: 12 }}>
            {bookings.map((b) => (
              <div
                key={b.id}
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 14,
                  padding: 14,
                  border: "1px solid #e5e7eb",
                  borderRadius: 12,
                  background: "#fafafa",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <img
                    src={b.image}
                    alt={b.serviceName}
                    style={{ width: 72, height: 54, objectFit: "cover", borderRadius: 8 }}
                  />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>
                      {b.serviceName} ({b.id})
                    </div>
                    <div style={{ fontSize: 12, color: "#4b5563" }}>
                      Vendor: {b.vendorName} · Location: {b.eventLocation} · Event Date: {b.eventDate} · Requested:{" "}
                      {b.requestedAt}
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span
                    style={{
                      padding: "4px 10px",
                      borderRadius: 999,
                      fontSize: 12,
                      fontWeight: 700,
                      background: "#eef2ff",
                      color: "#0f3d6e",
                    }}
                  >
                    {b.status}
                  </span>
                  {b.status === "Pending" && (
                    <button
                      type="button"
                      onClick={() => handleCancelBooking(b.id)}
                      style={{
                        padding: "7px 12px",
                        borderRadius: 8,
                        border: "none",
                        background: "#dc2626",
                        color: "#fff",
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === "profile" && (
        <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 22 }}>
          <h2 style={{ margin: "0 0 14px", fontSize: 18, fontWeight: 800 }}>Profile Settings</h2>
          <form onSubmit={handleProfileSave} style={{ display: "grid", gap: 12, maxWidth: 480 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 700 }}>Full Name</label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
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
              <label style={{ fontSize: 13, fontWeight: 700 }}>Upload Profile Photo (ImgBB)</label>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                disabled={uploadingPhoto}
                style={{ display: "block", marginTop: 6 }}
              />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 700 }}>Profile Image URL</label>
              <input
                type="text"
                placeholder="https://..."
                value={profileImage}
                onChange={(e) => setProfileImage(e.target.value)}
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
            {profileImage && (
              <img
                src={profileImage}
                alt="Customer avatar"
                style={{ width: 68, height: 68, borderRadius: 999, objectFit: "cover" }}
              />
            )}
            <button
              type="submit"
              disabled={uploadingPhoto}
              style={{
                padding: "10px 18px",
                borderRadius: 10,
                border: "none",
                background: "#0f3d6e",
                color: "#fff",
                fontWeight: 700,
                cursor: "pointer",
                width: "fit-content",
              }}
            >
              {uploadingPhoto ? "Uploading..." : "Save Profile"}
            </button>
          </form>
        </section>
      )}
    </DashboardShell>
  );
}
