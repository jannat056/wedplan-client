"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState("login"); // "login" | "forgot"
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    setErr("");
    if (!identifier.trim() || !password.trim()) {
      setErr("Please enter your email or phone number and password.");
      return;
    }
    localStorage.setItem(
      "wedplan_user",
      JSON.stringify({ identifier: identifier.trim(), loggedIn: true })
    );
    setMsg("Logged in successfully! Redirecting...");
    setTimeout(() => router.push("/venues"), 600);
  };

  const handleGoogleLogin = () => {
    setErr("");
    localStorage.setItem(
      "wedplan_user",
      JSON.stringify({ identifier: "Google Account", loggedIn: true })
    );
    setMsg("Signed in with Google! Redirecting...");
    setTimeout(() => router.push("/venues"), 600);
  };

  const handleSendOtp = (e) => {
    e.preventDefault();
    setErr("");
    if (!identifier.trim()) {
      setErr("Enter your email or phone number to receive an OTP.");
      return;
    }
    setOtpSent(true);
    setMsg(`OTP sent to ${identifier.trim()} (Demo OTP: 482910). Enter OTP & new password below.`);
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    setErr("");
    if (!otpCode.trim() || newPassword.length < 6) {
      setErr("Enter the OTP code and a new password (minimum 6 characters).");
      return;
    }
    setMsg("OTP verified! Your password has been updated. You can log in now.");
    setMode("login");
    setOtpSent(false);
    setPassword("");
  };

  return (
    <main style={{ minHeight: "100vh", background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <div style={{ width: "100%", maxWidth: 450, background: "#fff", border: "1px solid #e5e7eb", borderRadius: 18, padding: 28, boxShadow: "0 14px 34px rgba(15, 61, 110, 0.08)" }}>
        <Link href="/" style={{ fontSize: 12, fontWeight: 700, color: "#0f3d6e", textDecoration: "none" }}>← Back to WedPlan</Link>

        {mode === "login" ? (
          <>
            <h1 style={{ margin: "10px 0 4px", fontSize: 26, fontWeight: 800 }}>Log in to WedPlan</h1>
            <p style={{ margin: "0 0 18px", fontSize: 13, color: "#6b7280" }}>Use your email or phone number with password, or continue with Google.</p>

            <form onSubmit={handleLogin} style={{ display: "grid", gap: 12 }}>
              <input type="text" placeholder="Email or Phone Number" value={identifier} onChange={(e) => setIdentifier(e.target.value)} style={{ width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 10, border: "1px solid #d1d5db" }} />
              <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 10, border: "1px solid #d1d5db" }} />

              <div style={{ textAlign: "right" }}>
                <button type="button" onClick={() => { setMode("forgot"); setErr(""); setMsg(""); }} style={{ background: "none", border: "none", color: "#0f3d6e", fontWeight: 700, fontSize: 12, cursor: "pointer", textDecoration: "underline" }}>
                  Forgot password?
                </button>
              </div>

              <button type="submit" style={{ width: "100%", padding: 12, borderRadius: 10, border: "none", background: "#0f3d6e", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                Log in
              </button>
            </form>

            <button type="button" onClick={handleGoogleLogin} style={{ width: "100%", marginTop: 10, padding: 11, borderRadius: 10, border: "1px solid #d1d5db", background: "#fff", color: "#111827", fontWeight: 700, cursor: "pointer" }}>
              Continue with Google
            </button>
          </>
        ) : (
          <>
            <h1 style={{ margin: "10px 0 4px", fontSize: 24, fontWeight: 800 }}>Reset Password via OTP</h1>
            <p style={{ margin: "0 0 16px", fontSize: 13, color: "#6b7280" }}>Verify with OTP sent to your email or phone number and add a new password.</p>

            <form onSubmit={handleSendOtp} style={{ display: "grid", gap: 10 }}>
              <input type="text" placeholder="Email or Phone Number" value={identifier} onChange={(e) => setIdentifier(e.target.value)} style={{ width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 10, border: "1px solid #d1d5db" }} />
              <button type="submit" style={{ width: "100%", padding: 10, borderRadius: 10, border: "none", background: "#0f3d6e", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                Send OTP
              </button>
            </form>

            {otpSent && (
              <form onSubmit={handleResetPassword} style={{ display: "grid", gap: 10, marginTop: 14, paddingTop: 14, borderTop: "1px solid #e5e7eb" }}>
                <input type="text" placeholder="Enter 6-digit OTP" value={otpCode} onChange={(e) => setOtpCode(e.target.value)} style={{ width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 10, border: "1px solid #d1d5db" }} />
                <input type="password" placeholder="New Password (min 6 chars)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} style={{ width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 10, border: "1px solid #d1d5db" }} />
                <button type="submit" style={{ width: "100%", padding: 11, borderRadius: 10, border: "none", background: "#065f46", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
                  Verify OTP &amp; Save Password
                </button>
              </form>
            )}

            <button type="button" onClick={() => { setMode("login"); setErr(""); setMsg(""); }} style={{ marginTop: 12, background: "none", border: "none", color: "#4b5563", fontWeight: 600, fontSize: 12, cursor: "pointer", textDecoration: "underline" }}>
              ← Back to Log in
            </button>
          </>
        )}

        {err && <p style={{ margin: "12px 0 0", fontSize: 13, color: "#b91c1c", fontWeight: 600 }}>{err}</p>}
        {msg && <p style={{ margin: "12px 0 0", fontSize: 13, color: "#065f46", fontWeight: 600 }}>{msg}</p>}

        <p style={{ margin: "16px 0 0", fontSize: 13, color: "#4b5563", textAlign: "center" }}>
          New to WedPlan? <Link href="/signup" style={{ color: "#0f3d6e", fontWeight: 700 }}>Get started</Link>
        </p>
      </div>
    </main>
  );
}