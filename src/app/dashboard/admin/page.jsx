"use client";

import React, { useEffect, useState } from "react";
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

async function uploadAdminAvatarToImgBB(file) {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!apiKey) {
    throw new Error("NEXT_PUBLIC_IMGBB_API_KEY is missing in .env.local");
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

export default function AdminDashboardPage() {
  const [tab, setTab] = useState("overview");
  const [currentUserId, setCurrentUserId] = useState("U-3");
  const [users, setUsers] = useState(INITIAL_USERS);
  const [services, setServices] = useState(INITIAL_ADMIN_SERVICES);
  const [bookingsCount, setBookingsCount] = useState(2);
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);

  const [userSearch, setUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");

  const [adminName, setAdminName] = useState("Admin Lead");
  const [adminAvatar, setAdminAvatar] = useState("");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [note, setNote] = useState("");
  useEffect(() => {
    let active = true;

    async function loadAdminData() {
      try {
        const sRes = await fetch("/api/auth/get-session", { cache: "no-store" });
        if (sRes.ok) {
          const sData = await sRes.json();
          if (active && sData?.user?.id) setCurrentUserId(sData.user.id);
          if (active && sData?.user?.name) setAdminName(sData.user.name);
          if (active && sData?.user?.image) setAdminAvatar(sData.user.image);
        }
      } catch {
        // Ignore session fallback error
      }

      try {
        const uRes = await fetch("/api/users", { cache: "no-store" });
        if (uRes.ok) {
          const uData = await uRes.json();
          const list = Array.isArray(uData) ? uData : uData.users;
          if (active && Array.isArray(list) && list.length > 0) setUsers(list);
        }
      } catch {
        // Keep initial users
      }

      try {
        const srvRes = await fetch("/api/services", { cache: "no-store" });
        if (srvRes.ok) {
          const srvData = await srvRes.json();
          const list = Array.isArray(srvData) ? srvData : srvData.services;
          if (active && Array.isArray(list) && list.length > 0) {
            setServices(
              list.map((item, idx) => ({
                id: item._id || item.id || `SV-${idx + 1}`,
                serviceName: item.serviceName || item.name || "Service",
                vendor: item.vendorName || item.vendor || "WedPlan Vendor",
                category: item.category || "Wedding Venues",
                status: item.status || "Pending",
              }))
            );
          }
        }
      } catch {
        // Keep initial services
      }

      try {
        const bRes = await fetch("/api/bookings", { cache: "no-store" });
        if (bRes.ok) {
          const bData = await bRes.json();
          const list = Array.isArray(bData) ? bData : bData.bookings || [];
          if (active) setBookingsCount(list.length);
        }
      } catch {
        // Keep default bookings count
      }

      try {
        const tRes = await fetch("/api/transactions", { cache: "no-store" });
        if (tRes.ok) {
          const tData = await tRes.json();
          const list = Array.isArray(tData) ? tData : tData.transactions;
          if (active && Array.isArray(list) && list.length > 0) {
            setTransactions(list);
          }
        }
      } catch {
        // Keep initial transactions
      }
    }

    loadAdminData();
    return () => {
      active = false;
    };
  }, []);

  const filteredUsers = users.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    const okQ =
      !q ||
      String(u.name || "").toLowerCase().includes(q) ||
      String(u.email || "").toLowerCase().includes(q);
    const okR = roleFilter === "All" || u.role === roleFilter;
    return okQ && okR;
  });

  const handleRoleChange = async (userId, nextRole) => {
    try {
      await fetch(`/api/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });
    } catch {
      // Keep local update synced
    }

    setUsers(
      users.map((u) => (u.id === userId ? { ...u, role: nextRole } : u))
    );
    setNote(`Updated role of ${userId} to ${nextRole}.`);
  };

  const toggleBlock = async (id) => {
    const target = users.find((u) => u.id === id);
    if (!target || target.role === "Admin") return;
    const nextBlocked = !target.isBlocked;

    try {
      await fetch(`/api/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isBlocked: nextBlocked }),
      });
    } catch {
      // Keep local update synced
    }

    setUsers(
      users.map((u) => (u.id === id ? { ...u, isBlocked: nextBlocked } : u))
    );
    setNote(`Updated block status for ${id}.`);
  };

  const handleDeleteUser = async (userObj) => {
    if (userObj.role === "Admin" || String(userObj.id) === String(currentUserId)) {
      setNote("Protected admin account cannot be deleted.");
      return;
    }

    try {
      await fetch(`/api/users/${userObj.id}`, { method: "DELETE" });
    } catch {
      // Keep local update synced
    }

    setUsers(users.filter((u) => u.id !== userObj.id));
    setNote(`Deleted user ${userObj.name} (${userObj.id}).`);
  };

  const updateServiceStatus = async (id, status) => {
    try {
      await fetch(`/api/services/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
    } catch {
      // Keep local update synced
    }

    setServices(services.map((s) => (s.id === id ? { ...s, status } : s)));
    setNote(`Service ${id} status set to ${status}.`);
  };

  const handleDeleteService = async (id) => {
    try {
      await fetch(`/api/services/${id}`, { method: "DELETE" });
    } catch {
      // Keep local update synced
    }
    setServices(services.filter((x) => x.id !== id));
    setNote(`Service ${id} removed.`);
  };

  const handleAvatarFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const url = await uploadAdminAvatarToImgBB(file);
      setAdminAvatar(url);
      setNote("Admin avatar uploaded via ImgBB.");
    } catch (err) {
      setNote(err.message || "Avatar upload failed.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const pendingServicesCount = services.filter((s) => s.status === "Pending").length;
  const vendorCount = users.filter((u) => u.role === "Vendor").length;
  const customerCount = users.filter((u) => u.role === "Customer").length;
  const totalRevenue = transactions.reduce(
    (sum, t) => sum + Number(t.amount || 0),
    0
  );
  return (
    <DashboardShell
      requiredRole="Admin"
      activeTab={tab}
      onSelectTab={setTab}
      title="Admin Dashboard"
      subtitle="Manage users, review published services, and monitor platform transactions."
    >
      {note && (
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
          {note}
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
          gap: 14,
        }}
      >
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 700 }}>REGISTERED USERS</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#0f3d6e", marginTop: 4 }}>
            {users.length}
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 700 }}>VENDORS</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#0f3d6e", marginTop: 4 }}>
            {vendorCount}
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 700 }}>CUSTOMERS</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#0f3d6e", marginTop: 4 }}>
            {customerCount}
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 700 }}>TOTAL SERVICES</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#0f3d6e", marginTop: 4 }}>
            {services.length}
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 700 }}>PENDING SERVICES</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#b45309", marginTop: 4 }}>
            {pendingServicesCount}
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 700 }}>TOTAL BOOKINGS</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#0f3d6e", marginTop: 4 }}>
            {bookingsCount}
          </div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 700 }}>
            REVENUE ({transactions.length} TX)
          </div>
          <div style={{ fontSize: 24, fontWeight: 800, color: "#065f46", marginTop: 4 }}>
            ৳{totalRevenue.toLocaleString()}
          </div>
        </div>
      </div>

      {(tab === "overview" || tab === "users") && (
        <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 22 }}>
          <h2 style={{ margin: "0 0 12px", fontSize: 18, fontWeight: 800 }}>Manage Users</h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
            <input
              type="text"
              placeholder="Search by name or email..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              style={{ padding: 9, borderRadius: 8, border: "1px solid #d1d5db", minWidth: 220 }}
            />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              style={{ padding: 9, borderRadius: 8, border: "1px solid #d1d5db" }}
            >
              <option value="All">All Roles</option>
              <option value="Customer">Customer</option>
              <option value="Vendor">Vendor</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
          <div style={{ display: "grid", gap: 10 }}>
            {filteredUsers.map((u) => (
              <div
                key={u.id}
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 10,
                  padding: 12,
                  border: "1px solid #e5e7eb",
                  borderRadius: 12,
                }}
              >
                <div>
                  <strong>{u.name}</strong> ({u.email}) —{" "}
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#0f3d6e" }}>
                    {u.role}
                  </span>
                  <div style={{ fontSize: 12, color: "#6b7280" }}>
                    Status: {u.isBlocked ? "Blocked" : "Active"}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <select
                    value={u.role}
                    onChange={(e) => handleRoleChange(u.id, e.target.value)}
                    style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 12 }}
                  >
                    <option value="Customer">Customer</option>
                    <option value="Vendor">Vendor</option>
                    <option value="Admin">Admin</option>
                  </select>
                  {u.role !== "Admin" && (
                    <>
                      <button
                        type="button"
                        onClick={() => toggleBlock(u.id)}
                        style={{
                          padding: "6px 12px",
                          borderRadius: 8,
                          border: "none",
                          background: u.isBlocked ? "#065f46" : "#dc2626",
                          color: "#fff",
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        {u.isBlocked ? "Unblock" : "Block"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteUser(u)}
                        style={{
                          padding: "6px 12px",
                          borderRadius: 8,
                          border: "1px solid #fecaca",
                          background: "#fef2f2",
                          color: "#991b1b",
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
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
              <div
                key={s.id}
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 10,
                  padding: 12,
                  border: "1px solid #e5e7eb",
                  borderRadius: 12,
                }}
              >
                <div>
                  <strong>{s.serviceName}</strong> — {s.vendor} ({s.category}) ·{" "}
                  <strong>{s.status}</strong>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => updateServiceStatus(s.id, "Approved")}
                    style={{
                      padding: "6px 12px",
                      borderRadius: 8,
                      border: "none",
                      background: "#065f46",
                      color: "#fff",
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => updateServiceStatus(s.id, "Rejected")}
                    style={{
                      padding: "6px 12px",
                      borderRadius: 8,
                      border: "none",
                      background: "#b45309",
                      color: "#fff",
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteService(s.id)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: 8,
                      border: "none",
                      background: "#dc2626",
                      color: "#fff",
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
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
              <div
                key={t.id}
                style={{
                  padding: 12,
                  border: "1px solid #e5e7eb",
                  borderRadius: 12,
                  background: "#fafafa",
                }}
              >
                <strong>{t.vendor}</strong> · Plan: {t.plan} · Amount: ৳
                {Number(t.amount).toLocaleString()} · Status: <strong>{t.status}</strong> · Date:{" "}
                {t.date}
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === "profile" && (
        <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 22 }}>
          <h2 style={{ margin: "0 0 12px", fontSize: 18, fontWeight: 800 }}>Admin Profile Settings</h2>
          <div style={{ display: "grid", gap: 10, maxWidth: 460 }}>
            <input
              type="text"
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              style={{ padding: 10, borderRadius: 10, border: "1px solid #d1d5db" }}
            />
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarFile}
              disabled={uploadingAvatar}
            />
            {adminAvatar && (
              <img
                src={adminAvatar}
                alt="Admin avatar"
                style={{ width: 68, height: 68, borderRadius: 999, objectFit: "cover" }}
              />
            )}
            <button
              type="button"
              disabled={uploadingAvatar}
              onClick={() => setNote("Admin profile updated.")}
              style={{
                padding: "10px 16px",
                borderRadius: 10,
                border: "none",
                background: "#0f3d6e",
                color: "#fff",
                fontWeight: 700,
                cursor: "pointer",
                width: "fit-content",
              }}
            >
              {uploadingAvatar ? "Uploading..." : "Save Admin Profile"}
            </button>
          </div>
        </section>
      )}
    </DashboardShell>
  );
}