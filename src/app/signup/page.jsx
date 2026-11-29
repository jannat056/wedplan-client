"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SignUpPage() {
  const router = useRouter();
  const [method, setMethod] = useState("email_phone");
  const [fullName, setFullName] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Customer");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const completeSignup = (label) => {
    setErr("");
    localStorage.setItem(
      "wedplan_user",
      JSON.stringify({ name: fullName || label, contact, role, loggedIn: true })
    );
    setMsg(`Account created via ${label}! Redirecting to venues...`);
    setTimeout(() => router.push("/venues"), 700);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!fullName.trim() || !contact.trim() || password.length < 6) {
      setErr("Please enter your name, email or phone number, and at least 6-character password.");
      return;
    }
    completeSignup(contact.trim());
  };

  return (
    <main style={{ minHeight: "100vh", background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <div style={{ width: "100%", maxWidth: 460, background: "#fff", border: "1px solid #e5e7eb", borderRadius: 18, padding: 28, boxShadow: "0 14px 34px rgba(15, 61, 110, 0.08)" }}>
        <Link href="/" style={{ fontSize: 12, fontWeight: 700, color: "#0f3d6e", textDecoration: "none" }}>← Back to WedPlan</Link>
        <h1 style={{ margin: "10px 0 4px", fontSize: 26, fontWeight: 800 }}>Create Your Account</h1>
        <p style={{ margin: "0 0 18px", fontSize: 13, color: "#6b7280" }}>Sign up with email, phone number, or Google to start planning.</p>

        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          <button type="button" onClick={() => setMethod("email_phone")} style={{ flex: 1, padding: 9, borderRadius: 10, border: "1px solid #d1d5db", background: method === "email_phone" ? "#0f3d6e" : "#fff", color: method === "email_phone" ? "#fff" : "#1f2937", fontWeight: 700, fontSize: 12, cursor: "pointer" }}>
            Email / Phone
          </button>
          <button type="button" onClick={() => setMethod("google")} style={{ flex: 1, padding: 9, borderRadius: 10, border: "1px solid #d1d5db", background: method === "google" ? "#0f3d6e" : "#fff", color: method === "google" ? "#fff" : "#1f2937", fontWeight: 700, fontSize: 12, cursor: "pointer" }}>
            Google Account
          </button>
        </div>

        {method === "google" ? (
          <div style={{ display: "grid", gap: 12 }}>
            <input type="text" placeholder="Your Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} style={{ width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 10, border: "1px solid #d1d5db" }} />
            <button type="button" onClick={() => completeSignup("Google Account")} style={{ width: "100%", padding: 12, borderRadius: 10, border: "none", background: "#111827", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
              Continue with Google
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
            <input type="text" placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} style={{ width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 10, border: "1px solid #d1d5db" }} />
            <input type="text" placeholder="Email or Phone Number (e.g. 017... or name@mail.com)" value={contact} onChange={(e) => setContact(e.target.value)} style={{ width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 10, border: "1px solid #d1d5db" }} />
            <input type="password" placeholder="Create Password (min 6 chars)" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 10, border: "1px solid #d1d5db" }} />
            <select value={role} onChange={(e) => setRole(e.target.value)} style={{ width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 10, border: "1px solid #d1d5db" }}>
              <option value="Customer">Customer (Couple / Family)</option>
              <option value="Vendor">Vendor (Venue / Service Provider)</option>
            </select>
            <button type="submit" style={{ width: "100%", padding: 12, borderRadius: 10, border: "none", background: "#0f3d6e", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
              Create Account
            </button>
          </form>
        )}

        {err && <p style={{ margin: "12px 0 0", fontSize: 13, color: "#b91c1c", fontWeight: 600 }}>{err}</p>}
        {msg && <p style={{ margin: "12px 0 0", fontSize: 13, color: "#065f46", fontWeight: 600 }}>{msg}</p>}

        <p style={{ margin: "16px 0 0", fontSize: 13, color: "#4b5563", textAlign: "center" }}>
          Already have an account? <Link href="/login" style={{ color: "#0f3d6e", fontWeight: 700 }}>Log in</Link>
        </p>
      </div>
    </main>
  );
}