"use client";

import React, { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import { apiRequest } from "@/lib/api";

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
  const [currentUser, setCurrentUser] = useState(null);
  const [authToken, setAuthToken] = useState("");
  const [bookings, setBookings] = useState([]);
  const [profileName, setProfileName] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [payingBookingId, setPayingBookingId] = useState("");
  const [statusNote, setStatusNote] = useState("");

  useEffect(() => {
    let active = true;

    async function loadCustomerData() {
      let sessionUser = null;

      try {
        const res = await fetch("/api/auth/get-session", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          sessionUser = data?.user || null;
        }
      } catch {
        // Fallback to phone session below
      }

      if (!sessionUser) {
        try {
          const phoneRes = await fetch("/api/auth/phone-session", {
            cache: "no-store",
          });
          if (phoneRes.ok) {
            const phoneData = await phoneRes.json();
            sessionUser = phoneData?.user || null;
          }
        } catch {
          // Ignore phone session fetch errors
        }
      }

      if (!active || !sessionUser) return;

      const userKey =
        sessionUser.id || sessionUser.email || sessionUser.phoneNumber || "guest";
      setCurrentUser(sessionUser);

      let syncedToken =
        typeof window !== "undefined"
          ? localStorage.getItem("wedplan_token") || ""
          : "";

      try {
        const syncRes = await apiRequest("/api/auth/sync", {
          method: "POST",
          body: {
            name: sessionUser.name || sessionUser.email || "Customer",
            email: sessionUser.email || "",
            phoneNumber: sessionUser.phoneNumber || sessionUser.phone || "",
            role: sessionUser.role || "Customer",
          },
        });
        if (syncRes?.token) {
          syncedToken = syncRes.token;
          if (typeof window !== "undefined") {
            localStorage.setItem("wedplan_token", syncedToken);
          }
        }
      } catch {
        // Keep existing token if sync fails
      }

      if (active) {
        setAuthToken(syncedToken);
      }

      try {
        localStorage.removeItem("wedplan_user");
        localStorage.removeItem("wedplan_customer_bookings");
      } catch {
        // Ignore storage cleanup errors
      }

      let resolvedName = sessionUser.name || "Customer User";
      let resolvedImage = sessionUser.image || "";

      try {
        const savedProfile = JSON.parse(
          localStorage.getItem(`wedplan_profile_${userKey}`) || "null"
        );
        if (savedProfile?.name) resolvedName = savedProfile.name;
        if (savedProfile?.image) resolvedImage = savedProfile.image;
      } catch {
        // Ignore storage read errors
      }

      if (active) {
        setProfileName(resolvedName);
        setProfileImage(resolvedImage);
      }

      try {
        const bookingsData = await apiRequest(
          `/api/bookings?customerId=${encodeURIComponent(userKey)}`,
          { token: syncedToken }
        );
        const list = Array.isArray(bookingsData)
          ? bookingsData
          : Array.isArray(bookingsData?.bookings)
          ? bookingsData.bookings
          : null;

        if (active && Array.isArray(list)) {
          setBookings(list);
          return;
        }
      } catch {
        // Fallback to user-scoped local bookings
      }

      try {
        const savedBookings = JSON.parse(
          localStorage.getItem(`wedplan_customer_bookings_${userKey}`) || "[]"
        );
        if (active && Array.isArray(savedBookings)) {
          setBookings(savedBookings);
        }
      } catch {
        if (active) setBookings([]);
      }
    }

    loadCustomerData();
    return () => {
      active = false;
    };
  }, []);

  const userKey =
    currentUser?.id || currentUser?.email || currentUser?.phoneNumber || "guest";

  const getToken = () =>
    authToken ||
    (typeof window !== "undefined"
      ? localStorage.getItem("wedplan_token") || ""
      : "");

  const handlePayBooking = async (bookingId) => {
    setStatusNote("");
    setPayingBookingId(bookingId);
    try {
      const checkoutRes = await apiRequest(
        "/api/payments/create-checkout-session",
        {
          method: "POST",
          token: getToken(),
          body: { bookingId },
        }
      );
      if (!checkoutRes?.url) {
        throw new Error("Stripe Checkout URL was not returned.");
      }
      window.location.href = checkoutRes.url;
    } catch (err) {
      setStatusNote(err?.message || "Could not start Stripe Checkout.");
      setPayingBookingId("");
    }
  };

  const handleCancelBooking = async (id) => {
    const target = bookings.find((b) => (b.id || b._id) === id);
    if (!target || target.status !== "Pending") return;

    try {
      await apiRequest(`/api/bookings/${encodeURIComponent(id)}`, {
        method: "PATCH",
        token: getToken(),
        body: { status: "Cancelled" },
      });
    } catch {
      // Keep local state synced
    }

    const updated = bookings.map((b) => {
      if ((b.id || b._id) === id && b.status === "Pending") {
        return { ...b, status: "Cancelled" };
      }
      return b;
    });
    setBookings(updated);
    localStorage.setItem(
      `wedplan_customer_bookings_${userKey}`,
      JSON.stringify(updated)
    );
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

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setStatusNote("");
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: profileName, image: profileImage }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatusNote(data?.message || "Could not save profile.");
        return;
      }

      const savedName = data?.user?.name ?? profileName;
      const savedImage = data?.user?.image ?? profileImage;
      setProfileName(savedName);
      setProfileImage(savedImage);

      localStorage.setItem(
        `wedplan_profile_${userKey}`,
        JSON.stringify({ name: savedName, image: savedImage })
      );

      window.dispatchEvent(
        new CustomEvent("wedplan:profile-updated", {
          detail: { name: savedName, image: savedImage },
        })
      );

      setStatusNote("Customer profile updated (role remains unchanged).");
    } catch {
      setStatusNote("Could not save profile.");
    }
  };

  const pendingCount = bookings.filter((b) => b.status === "Pending").length;
  const acceptedCount = bookings.filter(
    (b) => b.status === "Accepted" || b.status === "Confirmed"
  ).length;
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
          {bookings.length === 0 ? (
            <p style={{ margin: 0, fontSize: 14, color: "#6b7280" }}>
              No booking requests yet. Browse venues and services to make your first booking!
            </p>
          ) : (
            <div style={{ display: "grid", gap: 12 }}>
              {bookings.map((b) => {
                const bookingId = b.id || b._id;
                const paymentState = b.paymentStatus || "Unpaid";
                const isPaid = String(paymentState).toLowerCase() === "paid";

                return (
                  <div
                    key={bookingId}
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
                        src={
                          b.image ||
                          "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=600&q=80"
                        }
                        alt={b.serviceName}
                        style={{ width: 72, height: 54, objectFit: "cover", borderRadius: 8 }}
                      />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>
                          {b.serviceName} ({bookingId})
                        </div>
                        <div style={{ fontSize: 12, color: "#4b5563" }}>
                          Vendor: {b.vendorName || "WedPlan Vendor"} · Location:{" "}
                          {b.eventLocation || "Bangladesh"} · Event Date: {b.eventDate} · Payment:{" "}
                          <strong>{paymentState}</strong>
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
                      {!isPaid &&
                        b.status !== "Cancelled" &&
                        b.status !== "Rejected" && (
                          <button
                            type="button"
                            disabled={payingBookingId === bookingId}
                            onClick={() => handlePayBooking(bookingId)}
                            style={{
                              padding: "7px 12px",
                              borderRadius: 8,
                              border: "none",
                              background: "#0f3d6e",
                              color: "#fff",
                              fontSize: 12,
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                          >
                            {payingBookingId === bookingId
                              ? "Redirecting..."
                              : "Pay via Stripe"}
                          </button>
                        )}
                      {b.status === "Pending" && (
                        <button
                          type="button"
                          onClick={() => handleCancelBooking(bookingId)}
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
                );
              })}
            </div>
          )}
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
