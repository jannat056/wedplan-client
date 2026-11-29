"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

function validatePassword(pw) {
  if (pw.length < 6) return "Password must be at least 6 characters long.";
  if (!/[A-Z]/.test(pw)) return "Password must contain at least one uppercase letter.";
  if (!/[a-z]/.test(pw)) return "Password must contain at least one lowercase letter.";
  return "";
}

async function uploadToImgBB(file) {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!apiKey) {
    return URL.createObjectURL(file);
  }
  const formData = new FormData();
  formData.append("image", file);
  const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
    method: "POST",
    body: formData,
  });
  const data = await res.json();
  if (!res.ok || !data?.success) {
    throw new Error(data?.error?.message || "ImgBB image upload failed.");
  }
  return data.data.url;
}

export default function SignUpPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Customer"); // Only Customer or Vendor via public signup
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg("");
    setUploading(true);
    try {
      const uploadedUrl = await uploadToImgBB(file);
      setImageUrl(uploadedUrl);
      setSuccessMsg("Profile image uploaded.");
    } catch (err) {
      setErrorMsg(err.message || "Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  const redirectByRole = (targetRole) => {
    if (targetRole === "Vendor") return "/dashboard/vendor";
    return "/dashboard/customer";
  };

  const handleGoogleSignUp = () => {
    setErrorMsg("");
    const chosenRole = role === "Vendor" ? "Vendor" : "Customer";
    const userObj = {
      name: fullName.trim() || "Google Member",
      email: email.trim() || "member@google.example",
      role: chosenRole,
      subscriptionPlan: chosenRole === "Vendor" ? "Free" : undefined,
      image: imageUrl,
      provider: "google",
      loggedIn: true,
    };
    localStorage.setItem("wedplan_user", JSON.stringify(userObj));
    setSuccessMsg(`Signed up with Google as ${chosenRole}! Redirecting...`);
    setTimeout(() => router.push(redirectByRole(chosenRole)), 600);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!fullName.trim() || !email.trim() || !password) {
      setErrorMsg("Full name, email, and password are required.");
      return;
    }

    const pwError = validatePassword(password);
    if (pwError) {
      setErrorMsg(pwError);
      return;
    }

    const safeRole = role === "Vendor" ? "Vendor" : "Customer";
    setSubmitting(true);

    try {
      const userObj = {
        name: fullName.trim(),
        email: email.trim(),
        role: safeRole,
        subscriptionPlan: safeRole === "Vendor" ? "Free" : undefined,
        image: imageUrl,
        provider: "credentials",
        loggedIn: true,
      };
      localStorage.setItem("wedplan_user", JSON.stringify(userObj));
      setSuccessMsg(`Account created for ${safeRole}! Redirecting to dashboard...`);
      setTimeout(() => router.push(redirectByRole(safeRole)), 600);
    } catch {
      setErrorMsg("Could not complete registration.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f8fafc",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        fontFamily: "'Segoe UI', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 470,
          background: "#fff",
          border: "1px solid #e5e7eb",
          borderRadius: 18,
          padding: 28,
          boxShadow: "0 14px 34px rgba(15, 61, 110, 0.08)",
        }}
      >
        <Link href="/" style={{ fontSize: 12, fontWeight: 700, color: "#0f3d6e", textDecoration: "none" }}>
          ← Back to WedPlan
        </Link>
        <h1 style={{ margin: "10px 0 4px", fontSize: 26, fontWeight: 800 }}>Sign Up</h1>
        <p style={{ margin: "0 0 18px", fontSize: 13, color: "#6b7280" }}>
          Create a Customer or Vendor account on WedPlan.
        </p>

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 700 }}>Full Name</label>
            <input
              type="text"
              placeholder="Your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              style={{ width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 10, border: "1px solid #d1d5db", marginTop: 4 }}
            />
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 700 }}>Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 10, border: "1px solid #d1d5db", marginTop: 4 }}
            />
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Password (min 6 chars, 1 uppercase, 1 lowercase)
            </label>
            <input
              type="password"
              placeholder="e.g. WedPlan2026"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 10, border: "1px solid #d1d5db", marginTop: 4 }}
            />
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 700 }}>Account Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{ width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 10, border: "1px solid #d1d5db", marginTop: 4 }}
            >
              <option value="Customer">Customer</option>
              <option value="Vendor">Vendor</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 700 }}>
              Profile Image (Optional — ImgBB Upload)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              style={{ width: "100%", boxSizing: "border-box", padding: 8, borderRadius: 10, border: "1px solid #d1d5db", marginTop: 4, fontSize: 12 }}
            />
            {uploading && <p style={{ margin: "4px 0 0", fontSize: 12, color: "#0f3d6e" }}>Uploading image...</p>}
            {imageUrl && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
                <img src={imageUrl} alt="Preview" style={{ width: 42, height: 42, borderRadius: "50%", objectFit: "cover" }} />
                <span style={{ fontSize: 11, color: "#4b5563", wordBreak: "break-all" }}>Image ready</span>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting || uploading}
            style={{ width: "100%", padding: 12, borderRadius: 10, border: "none", background: "#0f3d6e", color: "#fff", fontWeight: 700, cursor: "pointer", marginTop: 4 }}
          >
            {submitting ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <button
          type="button"
          onClick={handleGoogleSignUp}
          style={{ width: "100%", marginTop: 10, padding: 11, borderRadius: 10, border: "1px solid #d1d5db", background: "#fff", color: "#111827", fontWeight: 700, cursor: "pointer" }}
        >
          Continue with Google
        </button>

        {errorMsg && (
          <p style={{ margin: "12px 0 0", fontSize: 13, color: "#b91c1c", fontWeight: 600 }}>
            {errorMsg}
          </p>
        )}
        {successMsg && (
          <p style={{ margin: "12px 0 0", fontSize: 13, color: "#065f46", fontWeight: 600 }}>
            {successMsg}
          </p>
        )}

        <p style={{ margin: "16px 0 0", fontSize: 13, color: "#4b5563", textAlign: "center" }}>
          Already registered?{" "}
          <Link href="/login" style={{ color: "#0f3d6e", fontWeight: 700 }}>
            Sign In
          </Link>
        </p>
      </div>
    </main>
  );
}