"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient, emailOtp, signIn } from "@/lib/auth-client";

const validatePassword = (pwd) => {
  if (pwd.length < 6) return "Password must be at least 6 characters.";
  if (!/[A-Z]/.test(pwd)) return "Password must contain at least one uppercase letter.";
  if (!/[a-z]/.test(pwd)) return "Password must contain at least one lowercase letter.";
  return "";
};

const normalizePhone = (rawPhone) => {
  const cleaned = rawPhone.replace(/[^\d+]/g, "").trim();
  if (cleaned.startsWith("+")) return cleaned;
  if (cleaned.startsWith("01") && cleaned.length === 11) return `+88${cleaned}`;
  return cleaned;
};

const isValidPhone = (phone) => /^\+?[1-9]\d{7,14}$/.test(phone);

const redirectByRole = (role) => {
  const normalized = (role || "Customer").toLowerCase();
  if (normalized === "admin") return "/dashboard/admin";
  if (normalized === "vendor") return "/dashboard/vendor";
  return "/dashboard/customer";
};
export default function SignInPage() {
  const router = useRouter();

  // "login" | "forgot-target" | "forgot-reset" | "google-recovery"
  const [view, setView] = useState("login");
  const [loginMethod, setLoginMethod] = useState("email"); // "email" | "phone"

  const [formData, setFormData] = useState({
    email: "",
    phone: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [showForgotPrompt, setShowForgotPrompt] = useState(false);

  const [resetMethod, setResetMethod] = useState("email"); // "email" | "phone"
  const [resetTarget, setResetTarget] = useState("");
  const [resetOtp, setResetOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [googleRecoveryEmail, setGoogleRecoveryEmail] = useState("");

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const switchLoginMethod = (method) => {
    setError("");
    setMessage("");
    setShowForgotPrompt(false);
    setLoginMethod(method);
  };

  const openForgotPassword = (presetMethod = loginMethod, presetValue = "") => {
    setError("");
    setMessage("");
    setShowForgotPrompt(false);
    setResetMethod(presetMethod);
    setResetTarget(
      presetValue ||
        (presetMethod === "email"
          ? formData.email.trim().toLowerCase()
          : normalizePhone(formData.phone))
    );
    setResetOtp("");
    setNewPassword("");
    setView("forgot-target");
  };

  // 1. Email or Phone + Password Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      if (loginMethod === "email") {
        const cleanEmail = formData.email.trim().toLowerCase();
        const { error: signInError } = await signIn.email({
          email: cleanEmail,
          password: formData.password,
        });

        if (signInError) {
          setFailedAttempts((prev) => prev + 1);
          setShowForgotPrompt(true);
          setError(
            signInError.message ||
              "Invalid email or password. You can reset your password using OTP below."
          );
          return;
        }

        const { data: sessionData } = await authClient.getSession();
        const user = sessionData?.user;

        if (!user) {
          setShowForgotPrompt(true);
          setError("Could not start session. Please verify your account or reset password.");
          return;
        }

        if (user?.isBlocked) {
          await authClient.signOut();
          setError("Your account has been blocked. Please contact support.");
          return;
        }

        setFailedAttempts(0);
        setShowForgotPrompt(false);
        setMessage("Signed in successfully! Redirecting...");
        router.push(redirectByRole(user?.role));
        router.refresh();
      } else {
        const formattedPhone = normalizePhone(formData.phone);
        if (!isValidPhone(formattedPhone)) {
          setError("Please enter a valid phone number (e.g. +8801XXXXXXXXX).");
          return;
        }

        const res = await fetch("/api/auth/login-phone", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone: formattedPhone,
            password: formData.password,
          }),
        });
        const data = await res.json();

        if (!res.ok) {
          setFailedAttempts((prev) => prev + 1);
          setShowForgotPrompt(true);
          setError(
            data.message ||
              "Invalid phone number or password. Reset with OTP below if needed."
          );
          return;
        }

        if (data.user?.isBlocked) {
          setError("Your account has been blocked. Please contact support.");
          return;
        }

        setFailedAttempts(0);
        setShowForgotPrompt(false);
        setMessage("Signed in successfully! Redirecting...");
        router.push(redirectByRole(data.user?.role));
        router.refresh();
      }
    } catch {
      setShowForgotPrompt(true);
      setError("Something went wrong while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // 2. Google Login (with recovery option available)
  const handleGoogleLogin = async () => {
    setError("");
    setMessage("");
    setGoogleLoading(true);

    try {
      const { error: googleError } = await signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });

      if (googleError) {
        setError(
          googleError.message ||
            "Google sign-in could not be completed. You can also recover or sign in with OTP."
        );
        setGoogleLoading(false);
      }
    } catch {
      setError("Could not connect to Google sign-in. Please try again or use recovery.");
      setGoogleLoading(false);
    }
  };

  // 3. Send Password Reset OTP (Email or Phone)
  const sendResetCode = async (isResend = false) => {
    if (resetMethod === "email") {
      const cleanEmail = resetTarget.trim().toLowerCase();
      if (!cleanEmail) {
        throw new Error("Please enter your email address.");
      }
      const { error: otpError } = await emailOtp.sendVerificationOtp({
        email: cleanEmail,
        type: "forget-password",
      });
      if (otpError) {
        throw new Error(otpError.message || "Could not send password reset OTP.");
      }
      return isResend
        ? `A new 6-digit reset code has been sent to ${cleanEmail}.`
        : `We sent a 6-digit security code to ${cleanEmail}.`;
    }

    const formattedPhone = normalizePhone(resetTarget);
    if (!isValidPhone(formattedPhone)) {
      throw new Error("Please enter a valid phone number.");
    }
    const res = await fetch("/api/auth/send-phone-reset-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: formattedPhone }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Could not send SMS reset code.");
    }
    return isResend
      ? `A new 6-digit SMS code has been sent to ${formattedPhone}.`
      : `We sent a 6-digit SMS security code to ${formattedPhone}.`;
  };

  const handleSendResetOtp = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const infoMsg = await sendResetCode(false);
      setMessage(infoMsg);
      setView("forgot-reset");
    } catch (err) {
      setError(err?.message || "Failed to send reset code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendResetOtp = async () => {
    setError("");
    setMessage("");
    setResending(true);

    try {
      const infoMsg = await sendResetCode(true);
      setMessage(infoMsg);
    } catch (err) {
      setError(err?.message || "Failed to resend code.");
    } finally {
      setResending(false);
    }
  };

  // 4. Verify OTP & Set New Password -> then user can log in with new password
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
      if (resetMethod === "email") {
        const cleanEmail = resetTarget.trim().toLowerCase();
        const { error: resetError } = await emailOtp.resetPassword({
          email: cleanEmail,
          otp: resetOtp.trim(),
          password: newPassword,
        });

        if (resetError) {
          setError(resetError.message || "Invalid or expired OTP code.");
          return;
        }

        setLoginMethod("email");
        setFormData({ email: cleanEmail, phone: "", password: "" });
      } else {
        const formattedPhone = normalizePhone(resetTarget);
        const res = await fetch("/api/auth/reset-phone-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone: formattedPhone,
            otp: resetOtp.trim(),
            newPassword,
          }),
        });
        const data = await res.json();

        if (!res.ok) {
          setError(data.message || "Invalid or expired SMS OTP code.");
          return;
        }

        setLoginMethod("phone");
        setFormData({ email: "", phone: formattedPhone, password: "" });
      }

      setResetOtp("");
      setNewPassword("");
      setShowForgotPrompt(false);
      setMessage(
        "Password reset successful! Now log in with your new password."
      );
      setView("login");
    } catch {
      setError("Could not reset password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // 5. Google Account Password / Recovery Setup via OTP
  const handleGoogleRecoverySubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const cleanEmail = googleRecoveryEmail.trim().toLowerCase();
    if (!cleanEmail) {
      setError("Please enter the Google account email you want to recover or set a password for.");
      return;
    }

    setLoading(true);
    try {
      const { error: otpError } = await emailOtp.sendVerificationOtp({
        email: cleanEmail,
        type: "forget-password",
      });

      if (otpError) {
        setError(otpError.message || "Could not send recovery OTP to this email.");
        return;
      }

      setResetMethod("email");
      setResetTarget(cleanEmail);
      setMessage(
        `Recovery OTP sent to ${cleanEmail}. Verify the code to set/reset your password.`
      );
      setView("forgot-reset");
    } catch {
      setError("Failed to start Google account recovery.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-[#f0f2f5] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-xl shadow-[0_2px_12px_rgba(0,0,0,0.08)] border border-gray-200/80 p-6 sm:p-7">
        {/* Header */}
        <div className="text-center mb-5">
          <Link
            href="/"
            className="text-3xl font-extrabold text-rose-700 tracking-tight"
          >
            WedPlan
          </Link>
          <p className="text-sm text-gray-500 mt-1">
            {view === "login" &&
              "Log in to WedPlan with email, phone number, or Google."}
            {view === "forgot-target" && "Find Your Account & Reset Password"}
            {view === "forgot-reset" && "Verify OTP & Set New Password"}
            {view === "google-recovery" && "Google Account Password & Recovery"}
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

        {/* VIEW 1: Facebook-inspired Premium Login */}
        {view === "login" && (
          <>
            {/* Email / Phone Switcher */}
            <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-gray-100 p-1 mb-4">
              <button
                type="button"
                onClick={() => switchLoginMethod("email")}
                className={`rounded-md py-2 text-xs font-semibold transition cursor-pointer ${
                  loginMethod === "email"
                    ? "bg-white text-rose-700 shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Email Address
              </button>
              <button
                type="button"
                onClick={() => switchLoginMethod("phone")}
                className={`rounded-md py-2 text-xs font-semibold transition cursor-pointer ${
                  loginMethod === "phone"
                    ? "bg-white text-rose-700 shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Phone Number
              </button>
            </div>

            <form onSubmit={handleLogin} className="space-y-3.5">
              {loginMethod === "email" ? (
                <div>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Email address"
                    className="w-full rounded-lg border border-gray-300 px-3.5 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-rose-600 focus:ring-2 focus:ring-rose-500/15 focus:outline-none"
                  />
                </div>
              ) : (
                <div>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Phone number (+88017XXXXXXXX)"
                    className="w-full rounded-lg border border-gray-300 px-3.5 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-rose-600 focus:ring-2 focus:ring-rose-500/15 focus:outline-none"
                  />
                </div>
              )}

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Password"
                  className="w-full rounded-lg border border-gray-300 px-3.5 py-3 pr-16 text-sm text-gray-900 placeholder:text-gray-400 focus:border-rose-600 focus:ring-2 focus:ring-rose-500/15 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-500 hover:text-gray-800 cursor-pointer"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              <button
                type="submit"
                disabled={loading || googleLoading}
                className="w-full rounded-lg bg-rose-600 py-3 text-sm font-bold text-white hover:bg-rose-700 transition disabled:opacity-60 cursor-pointer"
              >
                {loading ? "Logging In..." : "Log In"}
              </button>
            </form>

            {/* Instant Recovery Prompt when Login Fails */}
            {showForgotPrompt && (
              <div className="mt-3.5 rounded-lg border border-amber-200 bg-amber-50/90 p-3 text-xs text-amber-900 flex items-center justify-between gap-3">
                <span>
                  Trouble logging in? Verify OTP to reset password
                  {failedAttempts > 1 ? ` (${failedAttempts} failed attempts)` : ""}.
                </span>
                <button
                  type="button"
                  onClick={() => openForgotPassword(loginMethod)}
                  className="shrink-0 rounded-md bg-amber-600 px-3 py-1.5 font-semibold text-white hover:bg-amber-700 cursor-pointer"
                >
                  Reset via OTP
                </button>
              </div>
            )}

            <div className="mt-3 text-center">
              <button
                type="button"
                onClick={() => openForgotPassword(loginMethod)}
                className="text-sm font-medium text-rose-600 hover:underline cursor-pointer"
              >
                Forgotten password?
              </button>
            </div>

            <div className="my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-xs font-medium text-gray-400 uppercase">or</span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            {/* Google Login + Google Password/Recovery Option */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading || googleLoading}
                className="w-full rounded-lg border border-gray-300 bg-white py-2.5 text-sm font-semibold text-gray-800 hover:bg-gray-50 transition disabled:opacity-60 cursor-pointer"
              >
                {googleLoading ? "Connecting to Google..." : "Continue with Google"}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setMessage("");
                    setGoogleRecoveryEmail(formData.email || "");
                    setView("google-recovery");
                  }}
                  className="text-xs font-medium text-gray-500 hover:text-rose-600 hover:underline cursor-pointer"
                >
                  Google account? Recover or set password via OTP
                </button>
              </div>
            </div>

            <div className="mt-5 pt-5 border-t border-gray-200 text-center">
              <Link
                href="/signup"
                className="inline-block rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition"
              >
                Create new account
              </Link>
            </div>
          </>
        )}

        {/* VIEW 2: Choose Email or Phone to Send Reset OTP */}
        {view === "forgot-target" && (
          <form onSubmit={handleSendResetOtp} className="space-y-4">
            <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-gray-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setResetMethod("email");
                  setResetTarget(formData.email || "");
                }}
                className={`rounded-md py-1.5 text-xs font-semibold cursor-pointer ${
                  resetMethod === "email"
                    ? "bg-white text-rose-700 shadow-xs"
                    : "text-gray-600"
                }`}
              >
                Email OTP
              </button>
              <button
                type="button"
                onClick={() => {
                  setResetMethod("phone");
                  setResetTarget(formData.phone || "");
                }}
                className={`rounded-md py-1.5 text-xs font-semibold cursor-pointer ${
                  resetMethod === "phone"
                    ? "bg-white text-rose-700 shadow-xs"
                    : "text-gray-600"
                }`}
              >
                Phone OTP
              </button>
            </div>

            <p className="text-sm text-gray-600">
              Enter your {resetMethod === "email" ? "email address" : "phone number"} to
              receive a 6-digit OTP and reset your password.
            </p>

            <div>
              <input
                type={resetMethod === "email" ? "email" : "tel"}
                required
                value={resetTarget}
                onChange={(e) => setResetTarget(e.target.value)}
                placeholder={
                  resetMethod === "email"
                    ? "Enter your email address"
                    : "+88017XXXXXXXX"
                }
                className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm focus:border-rose-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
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
                {loading ? "Sending OTP..." : "Send OTP"}
              </button>
            </div>
          </form>
        )}

        {/* VIEW 3: Verify OTP & Set New Password */}
        {view === "forgot-reset" && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <p className="text-sm text-gray-600">
              Enter the 6-digit OTP sent to{" "}
              <span className="font-semibold text-gray-900">{resetTarget}</span> and set
              your new password.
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
                className="w-full text-center tracking-[0.45em] text-lg font-bold rounded-lg border border-gray-300 px-4 py-2.5 focus:border-rose-600 focus:outline-none"
              />
            </div>

            <div className="relative">
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                New Password
              </label>
              <input
                type={showNewPassword ? "text" : "password"}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 6 chars, 1 uppercase, 1 lowercase"
                className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 pr-16 text-sm focus:border-rose-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((prev) => !prev)}
                className="absolute right-3 top-[30px] text-xs font-semibold text-gray-500 hover:text-gray-800 cursor-pointer"
              >
                {showNewPassword ? "Hide" : "Show"}
              </button>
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
                onClick={() => setView("forgot-target")}
                className="text-gray-500 hover:underline cursor-pointer"
              >
                Change {resetMethod === "email" ? "Email" : "Phone"}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-rose-600 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 transition disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Resetting Password..." : "Verify OTP & Reset Password"}
            </button>
          </form>
        )}

        {/* VIEW 4: Google Account Recovery / Password Setup */}
        {view === "google-recovery" && (
          <form onSubmit={handleGoogleRecoverySubmit} className="space-y-4">
            <p className="text-sm text-gray-600">
              Signed up or logged in with Google? Enter your Google email to receive a
              6-digit OTP so you can recover your account or set a password for direct
              login.
            </p>

            <div>
              <input
                type="email"
                required
                value={googleRecoveryEmail}
                onChange={(e) => setGoogleRecoveryEmail(e.target.value)}
                placeholder="your-google-email@gmail.com"
                className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm focus:border-rose-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setMessage("");
                  setView("login");
                }}
                className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 cursor-pointer"
              >
                Back to Login
              </button>

              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-rose-600 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-700 transition disabled:opacity-60 cursor-pointer"
              >
                {loading ? "Sending OTP..." : "Send Recovery OTP"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}