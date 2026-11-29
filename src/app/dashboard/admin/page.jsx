"use client";

import { useState } from "react";
import DashboardShell from "@/components/DashboardShell";

const INITIAL_USERS = [
  { id: "U-1", name: "Nusrat Jahan", email: "nusrat@mail.com", role: "Customer", isBlocked: false },
  { id: "U-2", name: "Momo Inn Resort", email: "momoinn@mail.com", role: "Vendor", isBlocked: false },
  { id: "U-3", name: "Admin Lead", email: "admin@wedplan.com", role: "Admin", isBlocked: false },
];

const INITIAL_ADMIN_SERVICES = [
  { id: "SV-1", serviceName: "Momo Inn Park & Resort", vendor: "Momo Inn Resort", category: "Wedding Venues", status: "Approved" },
  { id: "SV-2", serviceName: "Royal Lens Candid Studio", vendor: "Royal Lens", category: "Photography & Videography", status: "Pending" },
];

const INITIAL_TRANSACTIONS = [
  { id: "TX-901", vendor: "Momo Inn Resort", plan: "Premium", amount: 2500, status: "Succeeded", date: "2026-11-22" },
];

export default function AdminDashboardPage() {
  const [tab, setTab] = useState("overview");
  const [users, setUsers] = useState(INITIAL_USERS);
  const [services, setServices] = useState(INITIAL_ADMIN_SERVICES);
  const [transactions] = useState(INITIAL_TRANSACTIONS);
  const [userSearch, setUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [note, setNote] = useState("");

  const filteredUsers = users.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    const okQ = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
    const okR = roleFilter === "All" || u.role === roleFilter;
    return okQ && okR;
  });

  const toggleBlock = (id) => {
    setUsers(users.map((u) => (u.id === id && u.role !== "Admin" ? { ...u, isBlocked: !u.isBlocked } : u)));
    setNote(`Updated block status for ${id}.`);
  };

  const updateServiceStatus = (id, status) => {
    setServices(services.map((s) => (s.id === id ? { ...s, status } : s)));
    setNote(`Service ${id} status set to ${status}.`);
  };

  const pendingServicesCount = services.filter((s) => s.status === "Pending").length;
  const vendorCount = users.filter((u) => u.role === "Vendor").length;
  const customerCount = users.filter((u) => u.role === "Customer").length;

  return (
    <DashboardShell
      requiredRole="Admin"
      activeTab={tab}
      onSelectTab={setTab}
      title="Admin Dashboard"
      subtitle="Manage users, review published services, and monitor platform transactions."
    >
      {note && (
        <div style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#065f46", padding: 12, borderRadius: 12, fontWeight: 600, fontSize: 13 }}>
          {note}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 14 }}>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 700 }}>REGISTERED USERS</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#0f3d6e", marginTop: 4 }}>{users.length}</div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 700 }}>VENDORS</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#0f3d6e", marginTop: 4 }}>{vendorCount}</div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 700 }}>CUSTOMERS</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#0f3d6e", marginTop: 4 }}>{customerCount}</div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 700 }}>TOTAL SERVICES</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#0f3d6e", marginTop: 4 }}>{services.length}</div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 700 }}>PENDING SERVICES</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#b45309", marginTop: 4 }}>{pendingServicesCount}</div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 700 }}>TRANSACTIONS</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#065f46", marginTop: 4 }}>{transactions.length}</div>
        </div>
      </div>

      {(tab === "overview" || tab === "users") && (
        <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 22 }}>
          <h2 style={{ margin: "0 0 12px", fontSize: 18, fontWeight: 800 }}>Manage Users</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
            <input type="text" placeholder="Search by name or email..." value={userSearch} onChange={(e) => setUserSearch(e.target.value)} style={{ padding: 9, borderRadius: 8, border: "1px solid #d1d5db", minWidth: 220 }} />
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} style={{ padding: 9, borderRadius: 8, border: "1px solid #d1d5db" }}>
              <option value="All">All Roles</option>
              <option value="Customer">Customer</option>
              <option value="Vendor">Vendor</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
          <div style={{ display: "grid", gap: 10 }}>
            {filteredUsers.map((u) => (
              <div key={u.id} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10, padding: 12, border: "1px solid #e5e7eb", borderRadius: 12 }}>
                <div>
                  <strong>{u.name}</strong> ({u.email}) — <span style={{ fontSize: 12, fontWeight: 700, color: "#0f3d6e" }}>{u.role}</span>
                  <div style={{ fontSize: 12, color: "#6b7280" }}>Status: {u.isBlocked ? "Blocked" : "Active"}</div>
                </div>
                {u.role !== "Admin" && (
                  <button type="button" onClick={() => toggleBlock(u.id)} style={{ padding: "6px 12px", borderRadius: 8, border: "none", background: u.isBlocked ? "#065f46" : "#dc2626", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                    {u.isBlocked ? "Unblock" : "Block"}
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {(tab === "overview" || tab === "services") && (
        <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 22 }}>
          <h2 style={{ margin: "0 0 12px", fontSize: 18, fontWeight: 800 }}>Manage Services</h2>
          <div style={{ display: "grid", gap: 10 }}>
            {services.map((s) => (
              <div key={s.id} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10, padding: 12, border: "1px solid #e5e7eb", borderRadius: 12 }}>
                <div>
                  <strong>{s.serviceName}</strong> — {s.vendor} ({s.category}) · <strong>{s.status}</strong>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="button" onClick={() => updateServiceStatus(s.id, "Approved")} style={{ padding: "6px 12px", borderRadius: 8, border: "none", background: "#065f46", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                    Approve
                  </button>
                  <button type="button" onClick={() => updateServiceStatus(s.id, "Rejected")} style={{ padding: "6px 12px", borderRadius: 8, border: "none", background: "#b45309", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                    Reject
                  </button>
                  <button type="button" onClick={() => setServices(services.filter((x) => x.id !== s.id))} style={{ padding: "6px 12px", borderRadius: 8, border: "none", background: "#dc2626", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {(tab === "overview" || tab === "transactions") && (
        <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 22 }}>
          <h2 style={{ margin: "0 0 12px", fontSize: 18, fontWeight: 800 }}>Platform Transactions</h2>
          <div style={{ display: "grid", gap: 10 }}>
            {transactions.map((t) => (
              <div key={t.id} style={{ padding: 12, border: "1px solid #e5e7eb", borderRadius: 12, background: "#fafafa" }}>
                <strong>{t.vendor}</strong> · Plan: {t.plan} · Amount: ৳{t.amount} · Status: <strong>{t.status}</strong> · Date: {t.date}
              </div>
            ))}
          </div>
        </section>
      )}
    </DashboardShell>
  );
}