"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient, emailOtp, signIn } from "@/lib/auth-client";

export default function SignInPage() {
  const router = useRouter();

  // "login" | "forgot-email" | "forgot-reset"
  const [view, setView] = useState("login");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [resetEmail, setResetEmail] = useState("");
  const [resetOtp, setResetOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const validatePassword = (pwd) => {
    if (pwd.length < 6) return "Password must be at least 6 characters.";
    if (!/[A-Z]/.test(pwd)) return "Password must contain at least one uppercase letter.";
    if (!/[a-z]/.test(pwd)) return "Password must contain at least one lowercase letter.";
    return "";
  };

  const redirectByRole = (role) => {
    const normalized = (role || "Customer").toLowerCase();
    if (normalized === "admin") return "/dashboard/admin";
    if (normalized === "vendor") return "/dashboard/vendor";
    return "/dashboard/customer";
  };

  // 1. Email & Password Sign In
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const { error: signInError } = await signIn.email({
        email: formData.email.trim(),
        password: formData.password,
      });

      if (signInError) {
        setError(signInError.message || "Invalid email or password.");
        setLoading(false);
        return;
      }

      const { data: sessionData } = await authClient.getSession();
      const user = sessionData?.user;

      if (user?.isBlocked) {
        await authClient.signOut();
        setError("Your account has been blocked. Please contact support.");
        setLoading(false);
        return;
      }

      setMessage("Signed in successfully! Redirecting...");
      router.push(redirectByRole(user?.role));
      router.refresh();
    } catch {
      setError("Something went wrong while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // 2. Google Sign In
  const handleGoogleLogin = async () => {
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const res = await signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });

      if (res?.error) {
        setError(
          res.error.message ||
            "Google sign-in is not configured yet. Please sign in with email and password."
        );
      }
    } catch {
      setError(
        "Google sign-in is not configured yet. Please sign in with email and password."
      );
    } finally {
      setLoading(false);
    }
  };

  // Open Forgot Password View
  const openForgotPassword = () => {
    setError("");
    setMessage("");
    setResetEmail(formData.email || "");
    setView("forgot-email");
  };

  // 3. Send Password Reset OTP via Resend
  const handleSendResetOtp = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!resetEmail.trim()) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await emailOtp.sendVerificationOtp({
        email: resetEmail.trim(),
        type: "forget-password",
      });

      if (res?.error) {
        setError(res.error.message || "Could not send password reset code.");
        setLoading(false);
        return;
      }

      setMessage(`We sent a 6-digit security code to ${resetEmail.trim()}`);
      setView("forgot-reset");
    } catch {
      setError("Failed to send reset code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // 4. Resend Password Reset OTP
  const handleResendResetOtp = async () => {
    setError("");
    setMessage("");
    setResending(true);

    try {
      const res = await emailOtp.sendVerificationOtp({
        email: resetEmail.trim(),
        type: "forget-password",
      });

      if (res?.error) {
        setError(res.error.message || "Could not resend OTP.");
      } else {
        setMessage("A new 6-digit reset code has been sent to your email.");
      }
    } catch {
      setError("Failed to resend code.");
    } finally {
      setResending(false);
    }
  };

  // 5. Verify OTP & Set New Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (resetOtp.trim().length !== 6) {
      setError("Please enter the 6-digit security code.");
      return;
    }

    const pwdError = validatePassword(newPassword);
    if (pwdError) {
      setError(pwdError);
      return;
    }

    setLoading(true);
    try {
      const res = await emailOtp.resetPassword({
        email: resetEmail.trim(),
        otp: resetOtp.trim(),
        password: newPassword,
      });

      if (res?.error) {
        setError(res.error.message || "Invalid or expired OTP code.");
        setLoading(false);
        return;
      }

      setMessage("Password reset successful! You can now log in with your new password.");
      setFormData({ email: resetEmail.trim(), password: "" });
      setResetOtp("");
      setNewPassword("");
      setView("login");
    } catch {
      setError("Could not reset password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-rose-50/60 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-rose-100 p-7">
        {/* Header */}
        <div className="text-center mb-6">
          <Link href="/" className="text-3xl font-bold text-rose-700 tracking-tight">
            WedPlan
          </Link>
          <p className="text-sm text-gray-500 mt-1">
            {view === "login" && "Welcome back! Sign in to manage your wedding plans."}
            {view === "forgot-email" && "Find Your Account"}
            {view === "forgot-reset" && "Enter Security Code & New Password"}
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-4 rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm text-emerald-700">
            {message}
          </div>
        )}

        {/* VIEW 1: Login */}
        {view === "login" && (
          <>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm focus:border-rose-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-rose-600 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 transition disabled:opacity-60 cursor-pointer"
              >
                {loading ? "Logging In..." : "Log In"}
              </button>
            </form>

            {/* Outside form so it always triggers cleanly */}
            <div className="mt-3 text-center">
              <button
                type="button"
                onClick={openForgotPassword}
                className="text-sm font-medium text-rose-600 hover:underline cursor-pointer"
              >
                Forgotten password?
              </button>
            </div>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-xs text-gray-400 uppercase">or</span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full rounded-lg border border-gray-300 bg-white py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition disabled:opacity-60 cursor-pointer"
            >
              Continue with Google
            </button>

            <div className="mt-6 pt-5 border-t border-gray-100 text-center">
              <Link
                href="/signup"
                className="inline-block rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition"
              >
                Create new account
              </Link>
            </div>
          </>
        )}

        {/* VIEW 2: Enter Email to Recover Account */}
        {view === "forgot-email" && (
          <form onSubmit={handleSendResetOtp} className="space-y-4">
            <p className="text-sm text-gray-600">
              Please enter your email address to receive a 6-digit password reset code.
            </p>

            <div>
              <input
                type="email"
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm focus:border-rose-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setMessage("");
                  setView("login");
                }}
                className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-rose-600 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-700 transition disabled:opacity-60 cursor-pointer"
              >
                {loading ? "Sending Code..." : "Send OTP"}
              </button>
            </div>
          </form>
        )}

        {/* VIEW 3: Verify OTP & Set New Password */}
        {view === "forgot-reset" && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <p className="text-sm text-gray-600">
              Enter the 6-digit code sent to{" "}
              <span className="font-semibold text-gray-900">{resetEmail}</span> and choose a new password.
            </p>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                6-Digit Security Code
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={resetOtp}
                onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit code"
                className="w-full text-center tracking-[0.4em] text-lg font-bold rounded-lg border border-gray-300 px-4 py-2.5 focus:border-rose-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                New Password
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 6 chars, 1 uppercase, 1 lowercase"
                className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm focus:border-rose-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between text-sm">
              <button
                type="button"
                onClick={handleResendResetOtp}
                disabled={resending}
                className="text-rose-600 font-medium hover:underline disabled:opacity-50 cursor-pointer"
              >
                {resending ? "Sending..." : "Send Code Again"}
              </button>

              <button
                type="button"
                onClick={() => setView("forgot-email")}
                className="text-gray-500 hover:underline cursor-pointer"
              >
                Change Email
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-rose-600 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 transition disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Resetting Password..." : "Reset Password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}