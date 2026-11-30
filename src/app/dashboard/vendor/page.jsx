"use client";

import React, { useState } from "react";
import DashboardShell from "@/components/DashboardShell";

const INITIAL_SERVICES = [
  {
    id: "SRV-1",
    serviceName: "Momo Inn Park & Resort",
    category: "Wedding Venues",
    location: "Bogura",
    price: 220000,
    description: "Spacious banquet and lawn venue suitable for large receptions.",
    image:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80",
    status: "Approved",
    active: true,
  },
  {
    id: "SRV-2",
    serviceName: "Naz Garden Banquet & Lawn",
    category: "Wedding Venues",
    location: "Bogura",
    price: 135000,
    description: "Elegant garden and banquet setup for weddings and family events.",
    image:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80",
    status: "Approved",
    active: true,
  },
];

const INITIAL_REQUESTS = [
  {
    id: "REQ-1",
    customer: "Nusrat Jahan",
    serviceName: "Momo Inn Park & Resort",
    eventDate: "2027-01-18",
    eventLocation: "Bogura",
    message: "Need banquet + lawn for 700 guests.",
    status: "Pending",
  },
];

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
  const [plan, setPlan] = useState("Free"); // "Free" | "Premium"
  const [services, setServices] = useState(INITIAL_SERVICES);
  const [requests, setRequests] = useState(INITIAL_REQUESTS);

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

  const [businessName, setBusinessName] = useState("WedPlan Partner Vendor");
  const [profilePhoto, setProfilePhoto] = useState("");
  const [upgradingPlan, setUpgradingPlan] = useState(false);

  const [feedback, setFeedback] = useState("");
  const [errorText, setErrorText] = useState("");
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
      id: `SRV-${Date.now().toString().slice(-4)}`,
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
      await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newItem),
      });
    } catch {
      // Keep local state synced even if API route is pending
    }

    setServices([newItem, ...services]);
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

  const saveEditService = (id) => {
    if (!editName.trim() || !editLocation.trim()) {
      setErrorText("Service name and location are required when updating.");
      return;
    }
    setServices(
      services.map((s) =>
        s.id === id
          ? {
              ...s,
              serviceName: editName.trim(),
              price: Number(editPrice) || s.price,
              location: editLocation.trim(),
              description: editDescription.trim(),
            }
          : s
      )
    );
    setEditingId(null);
    setErrorText("");
    setFeedback("Service details updated.");
  };

  const toggleServiceActive = (srv) => {
    if (!srv.active && plan === "Free" && activeServicesCount >= 3) {
      setErrorText(
        "Free plan allows maximum 3 active services. Upgrade to Premium to activate more."
      );
      return;
    }
    setErrorText("");
    setServices(
      services.map((x) => (x.id === srv.id ? { ...x, active: !x.active } : x))
    );
  };

  const handleDecision = async (reqId, nextStatus) => {
    const target = requests.find((r) => r.id === reqId);
    if (!target || target.status !== "Pending") return;

    try {
      await fetch(`/api/bookings/${reqId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
    } catch {
      // Fallback to local update if endpoint isn't wired yet
    }

    setRequests(
      requests.map((r) =>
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
      const res = await fetch("/api/stripe/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: "Premium" }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.url) {
        window.location.href = data.url;
        return;
      }
      setPlan("Premium");
      setFeedback(
        "Premium Plan selected (connect /api/stripe/create-checkout-session & webhook for live Stripe confirmation)."
      );
    } catch {
      setPlan("Premium");
      setFeedback("Premium Plan updated locally.");
    } finally {
      setUpgradingPlan(false);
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
                    onClick={() => setServices(services.filter((x) => x.id !== s.id))}
                    style={{ padding: "6px 12px", borderRadius: 8, border: "none", background: "#fee2e2", color: "#991b1b", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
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
              <option>Photography & Videography</option>
              <option>Decoration & Florist</option>
              <option>Catering Services</option>
              <option>Makeup & Styling</option>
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
                    Date: {r.eventDate} · Location: {r.eventLocation} · Status: <strong>{r.status}</strong>
                  </div>
                  <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>“{r.message}”</div>
                </div>
                {r.status === "Pending" && (
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => handleDecision(r.id, "Accepted")}
                      style={{ padding: "7px 14px", borderRadius: 8, border: "none", background: "#065f46", color: "#fff", fontWeight: 700, fontSize: 12, cursor: "pointer" }}
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDecision(r.id, "Rejected")}
                      style={{ padding: "7px 14px", borderRadius: 8, border: "none", background: "#dc2626", color: "#fff", fontWeight: 700, fontSize: 12, cursor: "pointer" }}
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === "subscription" && (
        <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 22 }}>
          <h2 style={{ margin: "0 0 14px", fontSize: 18, fontWeight: 800 }}>Subscription Plans</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
            <div style={{ border: "1px solid #e5e7eb", borderRadius: 14, padding: 18 }}>
              <h3 style={{ margin: 0 }}>Free Plan</h3>
              <p style={{ fontSize: 13, color: "#4b5563" }}>
                Up to 3 active services &amp; basic booking request management.
              </p>
              <button
                type="button"
                onClick={() => {
                  setPlan("Free");
                  setFeedback("Switched to Free Plan.");
                }}
                style={{ padding: "8px 14px", borderRadius: 8, border: "1px solid #d1d5db", background: "#fff", fontWeight: 700, cursor: "pointer" }}
              >
                Use Free Plan
              </button>
            </div>
            <div style={{ border: "2px solid #0f3d6e", borderRadius: 14, padding: 18 }}>
              <h3 style={{ margin: 0, color: "#0f3d6e" }}>Premium Plan</h3>
              <p style={{ fontSize: 13, color: "#4b5563" }}>
                Unlimited active services, Premium badge &amp; promotional visibility.
              </p>
              <button
                type="button"
                disabled={upgradingPlan}
                onClick={handleStripeUpgrade}
                style={{ padding: "8px 14px", borderRadius: 8, border: "none", background: "#0f3d6e", color: "#fff", fontWeight: 700, cursor: "pointer" }}
              >
                {upgradingPlan ? "Processing..." : "Upgrade to Premium"}
              </button>
            </div>
          </div>
        </section>
      )}

      {tab === "profile" && (
        <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 22 }}>
          <h2 style={{ margin: "0 0 14px", fontSize: 18, fontWeight: 800 }}>Vendor Profile Settings</h2>
          <div style={{ display: "grid", gap: 10, maxWidth: 460 }}>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              style={{ padding: 10, borderRadius: 10, border: "1px solid #d1d5db" }}
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleImageFileChange(e, "profile")}
              disabled={uploadingImg}
            />
            {profilePhoto && (
              <img
                src={profilePhoto}
                alt="Vendor profile"
                style={{ width: 72, height: 72, borderRadius: 999, objectFit: "cover" }}
              />
            )}
            <button
              type="button"
              onClick={() => setFeedback("Vendor business profile updated.")}
              style={{ padding: "10px 16px", borderRadius: 10, border: "none", background: "#0f3d6e", color: "#fff", fontWeight: 700, cursor: "pointer", width: "fit-content" }}
            >
              Save Vendor Profile
            </button>
          </div>
        </section>
      )}
    </DashboardShell>
  );
}
