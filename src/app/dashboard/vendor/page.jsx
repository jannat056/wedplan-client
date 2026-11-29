"use client";

import { useState } from "react";
import DashboardShell from "@/components/DashboardShell";

const INITIAL_SERVICES = [
  { id: "SRV-1", serviceName: "Momo Inn Park & Resort", category: "Wedding Venues", location: "Bogura", price: 220000, status: "Approved", active: true },
  { id: "SRV-2", serviceName: "Naz Garden Banquet & Lawn", category: "Wedding Venues", location: "Bogura", price: 135000, status: "Approved", active: true },
];

const INITIAL_REQUESTS = [
  { id: "REQ-1", customer: "Nusrat Jahan", serviceName: "Momo Inn Park & Resort", eventDate: "2027-01-18", eventLocation: "Bogura", message: "Need banquet + lawn for 700 guests.", status: "Pending" },
];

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
  const [imageUrl, setImageUrl] = useState("https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80");
  const [businessName, setBusinessName] = useState("WedPlan Partner Vendor");
  const [feedback, setFeedback] = useState("");
  const [errorText, setErrorText] = useState("");

  const activeServicesCount = services.filter((s) => s.active).length;

  const handleAddService = (e) => {
    e.preventDefault();
    setFeedback("");
    setErrorText("");

    if (!serviceName.trim() || !description.trim() || !location.trim()) {
      setErrorText("Please fill service name, category, description, price, and location.");
      return;
    }

    if (plan === "Free" && activeServicesCount >= 3) {
      setErrorText("Free plan allows up to 3 active services. Upgrade to Premium for unlimited services.");
      return;
    }

    const item = {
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

    setServices([item, ...services]);
    setServiceName("");
    setDescription("");
    setTab("services");
    setFeedback("Service submitted with Pending status until admin approval.");
  };

  const handleDecision = (reqId, nextStatus) => {
    setRequests(
      requests.map((r) => (r.id === reqId && r.status === "Pending" ? { ...r, status: nextStatus } : r))
    );
    setFeedback(`Booking request ${reqId} marked as ${nextStatus}.`);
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
        <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b", padding: 12, borderRadius: 12, fontWeight: 600, fontSize: 13 }}>
          {errorText}
        </div>
      )}
      {feedback && (
        <div style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#065f46", padding: 12, borderRadius: 12, fontWeight: 600, fontSize: 13 }}>
          {feedback}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 14 }}>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 700 }}>TOTAL SERVICES</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#0f3d6e", marginTop: 4 }}>{services.length}</div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 700 }}>ACTIVE SERVICES</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#065f46", marginTop: 4 }}>
            {activeServicesCount} {plan === "Free" ? "/ 3" : "(Unlimited)"}
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 700 }}>PENDING REQUESTS</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#b45309", marginTop: 4 }}>{pendingReqCount}</div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 700 }}>ACCEPTED BOOKINGS</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#0f3d6e", marginTop: 4 }}>{acceptedReqCount}</div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 700 }}>SUBSCRIPTION PLAN</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#0f3d6e", marginTop: 4 }}>{plan}</div>
        </div>
      </div>

      {(tab === "overview" || tab === "services") && (
        <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 22 }}>
          <h2 style={{ margin: "0 0 14px", fontSize: 18, fontWeight: 800 }}>My Services</h2>
          <div style={{ display: "grid", gap: 10 }}>
            {services.map((s) => (
              <div key={s.id} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10, padding: 14, border: "1px solid #e5e7eb", borderRadius: 12 }}>
                <div>
                  <strong>{s.serviceName}</strong> — {s.location} ({s.category})
                  <div style={{ fontSize: 12, color: "#4b5563" }}>
                    ৳{Number(s.price).toLocaleString()} · Approval: <strong>{s.status}</strong> · {s.active ? "Active" : "Inactive"}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="button" onClick={() => setServices(services.map((x) => x.id === s.id ? { ...x, active: !x.active } : x))} style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #d1d5db", background: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                    {s.active ? "Set Inactive" : "Set Active"}
                  </button>
                  <button type="button" onClick={() => setServices(services.filter((x) => x.id !== s.id))} style={{ padding: "6px 12px", borderRadius: 8, border: "none", background: "#fee2e2", color: "#991b1b", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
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
            <input type="text" placeholder="Service Name" value={serviceName} onChange={(e) => setServiceName(e.target.value)} style={{ padding: 10, borderRadius: 10, border: "1px solid #d1d5db" }} />
            <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ padding: 10, borderRadius: 10, border: "1px solid #d1d5db" }}>
              <option>Wedding Venues</option>
              <option>Photography & Videography</option>
              <option>Decoration & Florist</option>
              <option>Catering Services</option>
              <option>Makeup & Styling</option>
              <option>Wedding Fashion</option>
            </select>
            <input type="text" placeholder="Location (District / Area)" value={location} onChange={(e) => setLocation(e.target.value)} style={{ padding: 10, borderRadius: 10, border: "1px solid #d1d5db" }} />
            <input type="number" placeholder="Price (BDT)" value={price} onChange={(e) => setPrice(e.target.value)} style={{ padding: 10, borderRadius: 10, border: "1px solid #d1d5db" }} />
            <input type="text" placeholder="Service Image URL (ImgBB)" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} style={{ padding: 10, borderRadius: 10, border: "1px solid #d1d5db" }} />
            <textarea rows={3} placeholder="Service Description" value={description} onChange={(e) => setDescription(e.target.value)} style={{ padding: 10, borderRadius: 10, border: "1px solid #d1d5db" }} />
            <button type="submit" style={{ padding: "11px 18px", borderRadius: 10, border: "none", background: "#0f3d6e", color: "#fff", fontWeight: 700, cursor: "pointer", width: "fit-content" }}>
              Submit Service (Pending Approval)
            </button>
          </form>
        </section>
      )}

      {(tab === "overview" || tab === "requests") && (
        <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 22 }}>
          <h2 style={{ margin: "0 0 14px", fontSize: 18, fontWeight: 800 }}>Booking Requests</h2>
          <div style={{ display: "grid", gap: 10 }}>
            {requests.map((r) => (
              <div key={r.id} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, padding: 14, border: "1px solid #e5e7eb", borderRadius: 12 }}>
                <div>
                  <strong>{r.customer}</strong> requested <strong>{r.serviceName}</strong>
                  <div style={{ fontSize: 12, color: "#4b5563" }}>
                    Date: {r.eventDate} · Location: {r.eventLocation} · Status: <strong>{r.status}</strong>
                  </div>
                  <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>“{r.message}”</div>
                </div>
                {r.status === "Pending" && (
                  <div style={{ display: "flex", gap: 8 }}>
                    <button type="button" onClick={() => handleDecision(r.id, "Accepted")} style={{ padding: "7px 14px", borderRadius: 8, border: "none", background: "#065f46", color: "#fff", fontWeight: 700, fontSize: 12, cursor: "pointer" }}>
                      Accept
                    </button>
                    <button type="button" onClick={() => handleDecision(r.id, "Rejected")} style={{ padding: "7px 14px", borderRadius: 8, border: "none", background: "#dc2626", color: "#fff", fontWeight: 700, fontSize: 12, cursor: "pointer" }}>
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
              <p style={{ fontSize: 13, color: "#4b5563" }}>Up to 3 active services &amp; basic booking request management.</p>
              <button type="button" onClick={() => { setPlan("Free"); setFeedback("Switched to Free Plan."); }} style={{ padding: "8px 14px", borderRadius: 8, border: "1px solid #d1d5db", background: "#fff", fontWeight: 700, cursor: "pointer" }}>
                Use Free Plan
              </button>
            </div>
            <div style={{ border: "2px solid #0f3d6e", borderRadius: 14, padding: 18 }}>
              <h3 style={{ margin: 0, color: "#0f3d6e" }}>Premium Plan</h3>
              <p style={{ fontSize: 13, color: "#4b5563" }}>Unlimited active services, Premium badge &amp; promotional visibility.</p>
              <button type="button" onClick={() => { setPlan("Premium"); setFeedback("Premium Plan activated (verified via Stripe flow in full deployment)."); }} style={{ padding: "8px 14px", borderRadius: 8, border: "none", background: "#0f3d6e", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                Upgrade to Premium
              </button>
            </div>
          </div>
        </section>
      )}

      {tab === "profile" && (
        <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 22 }}>
          <h2 style={{ margin: "0 0 14px", fontSize: 18, fontWeight: 800 }}>Vendor Profile Settings</h2>
          <div style={{ display: "grid", gap: 10, maxWidth: 460 }}>
            <input type="text" value={businessName} onChange={(e) => setBusinessName(e.target.value)} style={{ padding: 10, borderRadius: 10, border: "1px solid #d1d5db" }} />
            <button type="button" onClick={() => setFeedback("Vendor business profile updated.")} style={{ padding: "10px 16px", borderRadius: 10, border: "none", background: "#0f3d6e", color: "#fff", fontWeight: 700, cursor: "pointer", width: "fit-content" }}>
              Save Vendor Profile
            </button>
          </div>
        </section>
      )}
    </DashboardShell>
  );
}