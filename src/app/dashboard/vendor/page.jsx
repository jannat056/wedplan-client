"use client";

import React, { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import { apiRequest } from "@/lib/api";

async function uploadImageToImgBB(file) {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!apiKey) {
    throw new Error("NEXT_PUBLIC_IMGBB_API_KEY is not set in .env.local");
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

export default function VendorDashboardPage() {
  const [tab, setTab] = useState("overview");
  const [currentVendorId, setCurrentVendorId] = useState("");
  const [authToken, setAuthToken] = useState("");
  const [plan, setPlan] = useState("Free");
  const [services, setServices] = useState([]);
  const [requests, setRequests] = useState([]);

  const [serviceName, setServiceName] = useState("");
  const [category, setCategory] = useState("Wedding Venues");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState(150000);
  const [location, setLocation] = useState("Bogura");
  const [imageUrl, setImageUrl] = useState(
    "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80"
  );
  const [uploadingImg, setUploadingImg] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState(0);
  const [editLocation, setEditLocation] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const [businessName, setBusinessName] = useState("");
  const [profilePhoto, setProfilePhoto] = useState("");
  const [upgradingPlan, setUpgradingPlan] = useState(false);

  const [feedback, setFeedback] = useState("");
  const [errorText, setErrorText] = useState("");

  useEffect(() => {
    let active = true;

    async function loadVendorData() {
      let sessionUser = null;

      try {
        const sRes = await fetch("/api/auth/get-session", { cache: "no-store" });
        if (sRes.ok) {
          const sData = await sRes.json();
          sessionUser = sData?.user || null;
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
          // Ignore phone session error
        }
      }

      const vendorKey =
        sessionUser?.id ||
        sessionUser?.email ||
        sessionUser?.phoneNumber ||
        "";

      let syncedToken =
        typeof window !== "undefined"
          ? localStorage.getItem("wedplan_token") || ""
          : "";

      if (sessionUser && active) {
        setCurrentVendorId(vendorKey);
        if (sessionUser.subscriptionPlan) {
          setPlan(sessionUser.subscriptionPlan);
        }

        try {
          const syncRes = await apiRequest("/api/auth/sync", {
            method: "POST",
            body: {
              name: sessionUser.name || sessionUser.email || "Vendor",
              email: sessionUser.email || "",
              phoneNumber: sessionUser.phoneNumber || sessionUser.phone || "",
              role: sessionUser.role || "Vendor",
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

        setAuthToken(syncedToken);

        let resolvedName = sessionUser.name || "WedPlan Partner Vendor";
        let resolvedPhoto = sessionUser.image || "";

        if (vendorKey) {
          try {
            const savedProfile = JSON.parse(
              localStorage.getItem(`wedplan_vendor_profile_${vendorKey}`) ||
                "null"
            );
            if (savedProfile?.businessName) resolvedName = savedProfile.businessName;
            if (savedProfile?.profilePhoto) resolvedPhoto = savedProfile.profilePhoto;
          } catch {
            // Ignore localStorage read errors
          }
        }

        setBusinessName(resolvedName);
        setProfilePhoto(resolvedPhoto);
      }

      try {
        const srvQuery = vendorKey
          ? `/api/services?vendorId=${encodeURIComponent(vendorKey)}`
          : "/api/services";
        const srvData = await apiRequest(srvQuery, { token: syncedToken });
        const list = Array.isArray(srvData) ? srvData : srvData?.services;
        if (active && Array.isArray(list)) {
          setServices(
            list.map((item, idx) => ({
              id: item.id || item._id || `SRV-${idx + 1}`,
              serviceName: item.serviceName || item.name || "Service",
              category: item.category || "Wedding Venues",
              location: item.location || "Bangladesh",
              price: Number(item.price) || 0,
              description: item.description || "",
              image:
                item.image ||
                "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80",
              status: item.status || "Pending",
              active: item.active !== undefined ? Boolean(item.active) : true,
            }))
          );
        }
      } catch {
        // Keep empty list if endpoint fails
      }

      try {
        const reqQuery = vendorKey
          ? `/api/bookings?vendorId=${encodeURIComponent(vendorKey)}`
          : "/api/bookings";
        const reqData = await apiRequest(reqQuery, { token: syncedToken });
        const list = Array.isArray(reqData) ? reqData : reqData?.bookings;
        if (active && Array.isArray(list)) {
          setRequests(
            list.map((r, idx) => ({
              id: r.id || r._id || `REQ-${idx + 1}`,
              customer: r.customerName || r.customer || "Customer",
              serviceName: r.serviceName || "Wedding Service",
              eventDate: r.eventDate || "",
              eventLocation: r.eventLocation || "Bangladesh",
              message: r.message || r.notes || "",
              paymentStatus: r.paymentStatus || "Unpaid",
              status: r.status || "Pending",
            }))
          );
        }
      } catch {
        // Keep empty list if endpoint fails
      }
    }

    loadVendorData();
    return () => {
      active = false;
    };
  }, []);

  const getToken = () =>
    authToken ||
    (typeof window !== "undefined"
      ? localStorage.getItem("wedplan_token") || ""
      : "");

  const activeServicesCount = services.filter((s) => s.active).length;

  const handleImageFileChange = async (e, target = "service") => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFeedback("");
    setErrorText("");
    setUploadingImg(true);

    try {
      const url = await uploadImageToImgBB(file);
      if (target === "profile") {
        setProfilePhoto(url);
        setFeedback("Profile photo uploaded via ImgBB.");
      } else {
        setImageUrl(url);
        setFeedback("Service image uploaded via ImgBB.");
      }
    } catch (err) {
      setErrorText(err.message || "Could not upload image.");
    } finally {
      setUploadingImg(false);
    }
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    setFeedback("");
    setErrorText("");

    if (!serviceName.trim() || !description.trim() || !location.trim()) {
      setErrorText(
        "Please fill service name, category, description, price, and location."
      );
      return;
    }

    if (plan === "Free" && activeServicesCount >= 3) {
      setErrorText(
        "Free plan allows up to 3 active services. Upgrade to Premium for unlimited services."
      );
      return;
    }

    const newItem = {
      id: `SRV-${Date.now().toString().slice(-6)}`,
      vendorId: currentVendorId || undefined,
      vendorName: businessName || undefined,
      serviceName: serviceName.trim(),
      category,
      description: description.trim(),
      price: Number(price) || 100000,
      location: location.trim(),
      image: imageUrl.trim(),
      status: "Pending",
      active: true,
    };

    try {
      const created = await apiRequest("/api/services", {
        method: "POST",
        token: getToken(),
        body: newItem,
      });
      if (created?.service || created?.id || created?._id) {
        const srvObj = created.service || created;
        newItem.id = srvObj.id || srvObj._id || newItem.id;
      }
    } catch (err) {
      setErrorText(err?.message || "Could not save service to server.");
      return;
    }

    setServices((prev) => [newItem, ...prev]);
    setServiceName("");
    setDescription("");
    setTab("services");
    setFeedback("Service submitted with Pending status until admin approval.");
  };

  const startEditService = (srv) => {
    setEditingId(srv.id);
    setEditName(srv.serviceName);
    setEditPrice(srv.price);
    setEditLocation(srv.location);
    setEditDescription(srv.description || "");
  };

  const saveEditService = async (id) => {
    setFeedback("");
    setErrorText("");
    if (!editName.trim() || !editLocation.trim()) {
      setErrorText("Service name and location are required when updating.");
      return;
    }

    const updatedFields = {
      serviceName: editName.trim(),
      price: Number(editPrice) || 0,
      location: editLocation.trim(),
      description: editDescription.trim(),
    };

    try {
      await apiRequest(`/api/services/${encodeURIComponent(id)}`, {
        method: "PATCH",
        token: getToken(),
        body: updatedFields,
      });
    } catch (err) {
      setErrorText(err?.message || "Could not update service.");
      return;
    }

    setServices((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              ...updatedFields,
              price: Number(editPrice) || s.price,
            }
          : s
      )
    );
    setEditingId(null);
    setFeedback("Service details updated.");
  };

  const toggleServiceActive = async (srv) => {
    setFeedback("");
    setErrorText("");
    if (!srv.active && plan === "Free" && activeServicesCount >= 3) {
      setErrorText(
        "Free plan allows maximum 3 active services. Upgrade to Premium to activate more."
      );
      return;
    }
    const nextActive = !srv.active;

    try {
      await apiRequest(`/api/services/${encodeURIComponent(srv.id)}`, {
        method: "PATCH",
        token: getToken(),
        body: { active: nextActive },
      });
    } catch (err) {
      setErrorText(err?.message || "Could not update service status.");
      return;
    }

    setServices((prev) =>
      prev.map((x) => (x.id === srv.id ? { ...x, active: nextActive } : x))
    );
    setFeedback(`Service marked as ${nextActive ? "Active" : "Inactive"}.`);
  };

  const handleDeleteService = async (id) => {
    setFeedback("");
    setErrorText("");
    try {
      await apiRequest(`/api/services/${encodeURIComponent(id)}`, {
        method: "DELETE",
        token: getToken(),
      });
    } catch (err) {
      setErrorText(err?.message || "Could not delete service.");
      return;
    }
    setServices((prev) => prev.filter((x) => x.id !== id));
    setFeedback(`Service ${id} removed.`);
  };

  const handleDecision = async (reqId, nextStatus) => {
    setFeedback("");
    setErrorText("");
    const target = requests.find((r) => r.id === reqId);
    if (!target || target.status !== "Pending") return;

    try {
      await apiRequest(`/api/bookings/${encodeURIComponent(reqId)}`, {
        method: "PATCH",
        token: getToken(),
        body: { status: nextStatus },
      });
    } catch (err) {
      setErrorText(err?.message || "Could not update booking status.");
      return;
    }

    setRequests((prev) =>
      prev.map((r) =>
        r.id === reqId && r.status === "Pending"
          ? { ...r, status: nextStatus }
          : r
      )
    );
    setFeedback(`Booking request ${reqId} marked as ${nextStatus}.`);
  };

  const handleStripeUpgrade = async () => {
    setErrorText("");
    setFeedback("");
    setUpgradingPlan(true);

    try {
      const data = await apiRequest("/api/stripe/create-checkout-session", {
        method: "POST",
        token: getToken(),
        body: {
          plan: "Premium",
          amount: 2500,
          currency: "bdt",
          vendorId: currentVendorId || undefined,
          vendorName: businessName || "WedPlan Vendor",
        },
      });
      if (data?.url) {
        window.location.href = data.url;
        return;
      }
      setErrorText(data?.message || "Could not start Stripe checkout session.");
    } catch (err) {
      setErrorText(err?.message || "Could not start Stripe checkout.");
    } finally {
      setUpgradingPlan(false);
    }
  };

  const handleSaveVendorProfile = async () => {
    setFeedback("");
    setErrorText("");
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: businessName, image: profilePhoto }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorText(data?.message || "Could not update vendor profile.");
        return;
      }

      const savedName = data?.user?.name ?? businessName;
      const savedPhoto = data?.user?.image ?? profilePhoto;
      setBusinessName(savedName);
      setProfilePhoto(savedPhoto);

      if (currentVendorId) {
        localStorage.setItem(
          `wedplan_vendor_profile_${currentVendorId}`,
          JSON.stringify({ businessName: savedName, profilePhoto: savedPhoto })
        );
      }

      window.dispatchEvent(
        new CustomEvent("wedplan:profile-updated", {
          detail: { name: savedName, image: savedPhoto },
        })
      );

      setFeedback("Vendor business profile updated.");
    } catch {
      setErrorText("Could not save vendor profile.");
    }
  };

  const pendingReqCount = requests.filter((r) => r.status === "Pending").length;
  const acceptedReqCount = requests.filter((r) => r.status === "Accepted").length;

  return (
    <DashboardShell
      requiredRole="Vendor"
      activeTab={tab}
      onSelectTab={setTab}
      title="Vendor Dashboard"
      subtitle="Manage services, booking requests, subscription plan, and vendor profile."
    >
      {errorText && (
        <div
          style={{
            background: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#991b1b",
            padding: 12,
            borderRadius: 12,
            fontWeight: 600,
            fontSize: 13,
          }}
        >
          {errorText}
        </div>
      )}
      {feedback && (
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
          {feedback}
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
          gap: 14,
        }}
      >
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 700 }}>TOTAL SERVICES</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#0f3d6e", marginTop: 4 }}>
            {services.length}
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 700 }}>ACTIVE SERVICES</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#065f46", marginTop: 4 }}>
            {activeServicesCount} {plan === "Free" ? "/ 3" : "(Unlimited)"}
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 700 }}>PENDING REQUESTS</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#b45309", marginTop: 4 }}>
            {pendingReqCount}
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 700 }}>ACCEPTED BOOKINGS</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#0f3d6e", marginTop: 4 }}>
            {acceptedReqCount}
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 700 }}>SUBSCRIPTION PLAN</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#0f3d6e", marginTop: 4 }}>
            {plan}
          </div>
        </div>
      </div>

      {(tab === "overview" || tab === "services") && (
        <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 22 }}>
          <h2 style={{ margin: "0 0 14px", fontSize: 18, fontWeight: 800 }}>My Services</h2>
          {services.length === 0 ? (
            <p style={{ margin: 0, fontSize: 14, color: "#6b7280" }}>
              No services added yet. Switch to Add Service to create your first listing.
            </p>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {services.map((s) => (
                <div
                  key={s.id}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 10,
                    padding: 14,
                    border: "1px solid #e5e7eb",
                    borderRadius: 12,
                  }}
                >
                  {editingId === s.id ? (
                    <div style={{ display: "grid", gap: 8, flex: 1, minWidth: 240 }}>
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        style={{ padding: 8, borderRadius: 8, border: "1px solid #d1d5db" }}
                      />
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <input
                          type="text"
                          value={editLocation}
                          onChange={(e) => setEditLocation(e.target.value)}
                          style={{ padding: 8, borderRadius: 8, border: "1px solid #d1d5db", flex: 1 }}
                        />
                        <input
                          type="number"
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          style={{ padding: 8, borderRadius: 8, border: "1px solid #d1d5db", width: 140 }}
                        />
                      </div>
                      <input
                        type="text"
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        placeholder="Description"
                        style={{ padding: 8, borderRadius: 8, border: "1px solid #d1d5db" }}
                      />
                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          type="button"
                          onClick={() => saveEditService(s.id)}
                          style={{ padding: "6px 12px", borderRadius: 8, border: "none", background: "#0f3d6e", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #d1d5db", background: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <strong>{s.serviceName}</strong> — {s.location} ({s.category})
                      <div style={{ fontSize: 12, color: "#4b5563" }}>
                        ৳{Number(s.price).toLocaleString()} · Approval: <strong>{s.status}</strong> ·{" "}
                        {s.active ? "Active" : "Inactive"}
                      </div>
                    </div>
                  )}

                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button
                      type="button"
                      onClick={() => startEditService(s)}
                      style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #d1d5db", background: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleServiceActive(s)}
                      style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #d1d5db", background: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer" }}
                    >
                      {s.active ? "Set Inactive" : "Set Active"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteService(s.id)}
                      style={{ padding: "6px 12px", borderRadius: 8, border: "none", background: "#fee2e2", color: "#991b1b", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === "add-service" && (
        <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 22 }}>
          <h2 style={{ margin: "0 0 14px", fontSize: 18, fontWeight: 800 }}>Add Wedding Service</h2>
          <form onSubmit={handleAddService} style={{ display: "grid", gap: 12, maxWidth: 620 }}>
            <input
              type="text"
              placeholder="Service Name"
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              style={{ padding: 10, borderRadius: 10, border: "1px solid #d1d5db" }}
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{ padding: 10, borderRadius: 10, border: "1px solid #d1d5db" }}
            >
              <option>Wedding Venues</option>
              <option>Photography &amp; Videography</option>
              <option>Decoration &amp; Florist</option>
              <option>Catering Services</option>
              <option>Makeup &amp; Styling</option>
              <option>Wedding Fashion</option>
            </select>
            <input
              type="text"
              placeholder="Location (District / Area)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              style={{ padding: 10, borderRadius: 10, border: "1px solid #d1d5db" }}
            />
            <input
              type="number"
              placeholder="Price (BDT)"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              style={{ padding: 10, borderRadius: 10, border: "1px solid #d1d5db" }}
            />
            <div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                Upload Image to ImgBB
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageFileChange(e, "service")}
                disabled={uploadingImg}
              />
            </div>
            <input
              type="text"
              placeholder="Service Image URL (ImgBB)"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              style={{ padding: 10, borderRadius: 10, border: "1px solid #d1d5db" }}
            />
            <textarea
              rows={3}
              placeholder="Service Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{ padding: 10, borderRadius: 10, border: "1px solid #d1d5db" }}
            />
            <button
              type="submit"
              disabled={uploadingImg}
              style={{ padding: "11px 18px", borderRadius: 10, border: "none", background: "#0f3d6e", color: "#fff", fontWeight: 700, cursor: "pointer", width: "fit-content" }}
            >
              {uploadingImg ? "Uploading Image..." : "Submit Service (Pending Approval)"}
            </button>
          </form>
        </section>
      )}

      {(tab === "overview" || tab === "requests") && (
        <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 22 }}>
          <h2 style={{ margin: "0 0 14px", fontSize: 18, fontWeight: 800 }}>Booking Requests</h2>
          {requests.length === 0 ? (
            <p style={{ margin: 0, fontSize: 14, color: "#6b7280" }}>
              No booking requests yet.
            </p>
          ) : (
            <div style={{ display: "grid", gap: 10 }}>
              {requests.map((r) => (
                <div
                  key={r.id}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                    padding: 14,
                    border: "1px solid #e5e7eb",
                    borderRadius: 12,
                  }}
                >
                  <div>
                    <strong>{r.customer}</strong> requested <strong>{r.serviceName}</strong>
                    <div style={{ fontSize: 12, color: "#4b5563" }}>
                      Date: {r.eventDate} · Location: {r.eventLocation} · Payment:{" "}
                      <strong>{r.paymentStatus}</strong> · Status:{" "}
                      <strong>{r.status}</strong>
                    </div>
                    {r.message && (
                      <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>
                        “{r.message}”
                      </div>
                    )}
                  </div>
                  {r.status === "Pending" && (
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        type="button"
                        onClick={() => handleDecision(r.id, "Accepted")}
                        style={{ padding: "6px 12px", borderRadius: 8, border: "none", background: "#059669", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDecision(r.id, "Rejected")}
                        style={{ padding: "6px 12px", borderRadius: 8, border: "none", background: "#dc2626", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === "subscription" && (
        <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 22 }}>
          <h2 style={{ margin: "0 0 10px", fontSize: 18, fontWeight: 800 }}>Subscription Plan</h2>
          <p style={{ margin: "0 0 14px", fontSize: 14, color: "#4b5563" }}>
            Current Plan: <strong>{plan}</strong> ({activeServicesCount} active services)
          </p>
          {plan === "Free" ? (
            <button
              type="button"
              disabled={upgradingPlan}
              onClick={handleStripeUpgrade}
              style={{ padding: "10px 18px", borderRadius: 10, border: "none", background: "#0f3d6e", color: "#fff", fontWeight: 700, cursor: "pointer" }}
            >
              {upgradingPlan ? "Redirecting to Stripe..." : "Upgrade to Premium (৳2,500)"}
            </button>
          ) : (
            <span style={{ fontSize: 13, fontWeight: 700, color: "#065f46" }}>
              Premium plan active — unlimited active services enabled.
            </span>
          )}
        </section>
      )}

      {tab === "profile" && (
        <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 22 }}>
          <h2 style={{ margin: "0 0 14px", fontSize: 18, fontWeight: 800 }}>Vendor Profile</h2>
          <div style={{ display: "grid", gap: 12, maxWidth: 480 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 700 }}>Business Name</label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                style={{ width: "100%", boxSizing: "border-box", padding: 10, borderRadius: 10, border: "1px solid #d1d5db", marginTop: 6 }}
              />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 700 }}>Upload Profile Photo (ImgBB)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageFileChange(e, "profile")}
                disabled={uploadingImg}
                style={{ display: "block", marginTop: 6 }}
              />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 700 }}>Profile Image URL</label>
              <input
                type="text"
                value={profilePhoto}
                onChange={(e) => setProfilePhoto(e.target.value)}
                style={{ width: "100%", boxSizing: "border-box", padding: 10, borderRadius: 10, border: "1px solid #d1d5db", marginTop: 6 }}
              />
            </div>
            {profilePhoto && (
              <img
                src={profilePhoto}
                alt="Vendor avatar"
                style={{ width: 68, height: 68, borderRadius: 999, objectFit: "cover" }}
              />
            )}
            <button
              type="button"
              onClick={handleSaveVendorProfile}
              disabled={uploadingImg}
              style={{ padding: "10px 18px", borderRadius: 10, border: "none", background: "#0f3d6e", color: "#fff", fontWeight: 700, cursor: "pointer", width: "fit-content" }}
            >
              Save Profile
            </button>
          </div>
        </section>
      )}
    </DashboardShell>
  );
}
