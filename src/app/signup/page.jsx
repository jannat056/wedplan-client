"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signUp, signIn, emailOtp } from "@/lib/auth-client";

const getDashboardPath = (role) =>
  role === "Vendor" ? "/dashboard/vendor" : "/dashboard/customer";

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
export default function SignUpPage() {
  const router = useRouter();

  const [step, setStep] = useState("register"); // "register" | "verify"
  const [contactMethod, setContactMethod] = useState("email"); // "email" | "phone"

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "Customer",
    image: "",
  });

  const [otp, setOtp] = useState("");
  const [isOtpVerified, setIsOtpVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setIsOtpVerified(false);
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRoleSelect = (roleOption) => {
    setIsOtpVerified(false);
    setFormData((prev) => ({ ...prev, role: roleOption }));
  };

  const switchContactMethod = (method) => {
    setError("");
    setMessage("");
    setIsOtpVerified(false);
    setContactMethod(method);
  };

  const sendOtpForCurrentContact = async (isResend = false) => {
    if (contactMethod === "email") {
      const cleanEmail = formData.email.trim().toLowerCase();
      const { error: otpError } = await emailOtp.sendVerificationOtp({
        email: cleanEmail,
        type: "email-verification",
      });
      if (otpError) {
        throw new Error(otpError.message || "Could not send email verification code.");
      }
      return isResend
        ? `A new 6-digit verification code has been sent to ${cleanEmail}.`
        : `We sent a 6-digit verification code to ${cleanEmail}.`;
    }

    const formattedPhone = normalizePhone(formData.phone);
    const res = await fetch("/api/auth/send-phone-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formData.name.trim(),
        phone: formattedPhone,
        password: formData.password,
        role: formData.role,
        image: formData.image.trim() || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Could not send SMS verification code.");
    }
    return isResend
      ? `A new 6-digit SMS code has been sent to ${formattedPhone}.`
      : `We sent a 6-digit SMS verification code to ${formattedPhone}.`;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setIsOtpVerified(false);

    if (!formData.name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    const pwdError = validatePassword(formData.password);
    if (pwdError) {
      setError(pwdError);
      return;
    }

    const formattedPhone = normalizePhone(formData.phone);
    if (contactMethod === "email" && !formData.email.trim()) {
      setError("Please enter a valid email address.");
      return;
    }
    if (contactMethod === "phone" && !isValidPhone(formattedPhone)) {
      setError("Please enter a valid phone number (e.g. +8801XXXXXXXXX).");
      return;
    }

    setLoading(true);
    try {
      if (contactMethod === "email") {
        const cleanEmail = formData.email.trim().toLowerCase();
        const { error: signUpError } = await signUp.email({
          name: formData.name.trim(),
          email: cleanEmail,
          password: formData.password,
          role: formData.role,
          image: formData.image.trim() || undefined,
          callbackURL: getDashboardPath(formData.role),
        });

        if (signUpError) {
          setError(signUpError.message || "Registration failed. Please try again.");
          return;
        }
      }

      const infoMsg = await sendOtpForCurrentContact(false);
      setOtp("");
      setMessage(infoMsg);
      setStep("verify");
    } catch (err) {
      setError(err?.message || "Something went wrong while creating your account.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const cleanOtp = otp.trim();
    if (cleanOtp.length !== 6) {
      setError("Please enter the 6-digit verification code.");
      return;
    }

    setLoading(true);
    try {
      if (contactMethod === "email") {
        const { error: verifyError } = await emailOtp.verifyEmail({
          email: formData.email.trim().toLowerCase(),
          otp: cleanOtp,
        });

        if (verifyError) {
          setIsOtpVerified(false);
          setError(verifyError.message || "Invalid or expired OTP code.");
          return;
        }
      } else {
        const res = await fetch("/api/auth/verify-phone-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            phone: normalizePhone(formData.phone),
            otp: cleanOtp,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.verified) {
          setIsOtpVerified(false);
          setError(data.message || "Invalid or expired phone OTP code.");
          return;
        }
      }

      setIsOtpVerified(true);
      setMessage("OTP verified! Your account is now active. Redirecting...");
      router.push(getDashboardPath(formData.role));
      router.refresh();
    } catch (err) {
      setIsOtpVerified(false);
      setError("Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError("");
    setMessage("");
    setResending(true);
    try {
      const infoMsg = await sendOtpForCurrentContact(true);
      setMessage(infoMsg);
    } catch (err) {
      setError(err?.message || "Failed to resend verification code.");
    } finally {
      setResending(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setError("");
    setMessage("");
    setGoogleLoading(true);
    try {
      document.cookie = `wedplan_pending_role=${encodeURIComponent(
        formData.role
      )}; path=/; max-age=600; SameSite=Lax`;

      const { error: googleError } = await signIn.social({
        provider: "google",
        callbackURL: getDashboardPath(formData.role),
      });

      if (googleError) {
        setError(googleError.message || "Google sign-in failed. Please try again.");
        setGoogleLoading(false);
      }
    } catch (err) {
      setError("Could not start Google authentication.");
      setGoogleLoading(false);
    }
  };
  const activeTargetDisplay =
    contactMethod === "email"
      ? formData.email.trim().toLowerCase()
      : normalizePhone(formData.phone);

  return (
    <div className="min-h-screen bg-rose-50/60 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-rose-100 p-7">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <Link href="/" className="text-3xl font-bold text-rose-700 tracking-tight">
            WedPlan
          </Link>
          <p className="text-sm text-gray-500 mt-1">
            {step === "register"
              ? "Create a new account — email, phone OTP, or Google."
              : "OTP verification required to activate your account"}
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

        {step === "register" ? (
          <div className="space-y-4">
            {/* Role Selector (applies to Email/Phone OTP & Google OAuth) */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                Account Role
              </label>
              <div className="grid grid-cols-2 gap-3">
                {["Customer", "Vendor"].map((roleOption) => (
                  <button
                    type="button"
                    key={roleOption}
                    onClick={() => handleRoleSelect(roleOption)}
                    className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-sm font-medium transition cursor-pointer ${
                      formData.role === roleOption
                        ? "border-rose-600 bg-rose-50 text-rose-800"
                        : "border-gray-300 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <span>{roleOption}</span>
                    <span
                      className={`h-3.5 w-3.5 rounded-full border ${
                        formData.role === roleOption
                          ? "border-rose-600 bg-rose-600"
                          : "border-gray-400"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Continue with Google (like FB/Google quick onboarding) */}
            <button
              type="button"
              onClick={handleGoogleSignUp}
              disabled={googleLoading || loading}
              className="w-full flex items-center justify-center gap-2.5 rounded-lg border border-gray-300 bg-white py-2.5 text-sm font-semibold text-gray-800 hover:bg-gray-50 transition disabled:opacity-60 cursor-pointer"
            >
              <span>
                {googleLoading
                  ? "Connecting to Google..."
                  : `Continue with Google (${formData.role})`}
              </span>
            </button>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-gray-200" />
              <span className="mx-3 text-xs font-medium uppercase text-gray-400">
                or sign up with OTP
              </span>
              <div className="flex-grow border-t border-gray-200" />
            </div>

            {/* Email vs Phone Number Switcher */}
            <div className="grid grid-cols-2 gap-2 rounded-lg bg-gray-100 p-1">
              <button
                type="button"
                onClick={() => switchContactMethod("email")}
                className={`rounded-md py-2 text-xs font-semibold transition cursor-pointer ${
                  contactMethod === "email"
                    ? "bg-white text-rose-700 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Email Address
              </button>
              <button
                type="button"
                onClick={() => switchContactMethod("phone")}
                className={`rounded-md py-2 text-xs font-semibold transition cursor-pointer ${
                  contactMethod === "phone"
                    ? "bg-white text-rose-700 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Phone Number
              </button>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm focus:border-rose-500 focus:outline-none"
                />
              </div>

              {/* Email or Phone Input */}
              {contactMethod === "email" ? (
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
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+88017XXXXXXXX or 017XXXXXXXX"
                    className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm focus:border-rose-500 focus:outline-none"
                  />
                </div>
              )}

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Min 6 chars, 1 uppercase, 1 lowercase"
                  className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm focus:border-rose-500 focus:outline-none"
                />
              </div>

              {/* Optional Profile Image URL */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                  Profile Photo URL{" "}
                  <span className="text-gray-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="url"
                  name="image"
                  value={formData.image}
                  onChange={handleChange}
                  placeholder="https://i.ibb.co/..."
                  className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm focus:border-rose-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading || googleLoading}
                className="w-full rounded-lg bg-rose-600 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 transition disabled:opacity-60 cursor-pointer"
              >
                {loading
                  ? "Sending OTP..."
                  : contactMethod === "email"
                  ? "Sign Up & Send Email OTP"
                  : "Sign Up & Send Phone OTP"}
              </button>

              <p className="text-center text-sm text-gray-600 pt-2">
                Already have an account?{" "}
                <Link
                  href="/sign-in"
                  className="font-semibold text-rose-600 hover:underline"
                >
                  Sign In
                </Link>
              </p>
            </form>
          </div>
        ) : (
          /* Mandatory OTP Verification Box */
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <p className="text-sm text-gray-600">
              Your account stays inactive until OTP verification is complete. Enter the
              6-digit code sent to{" "}
              <span className="font-semibold text-gray-900">
                {activeTargetDisplay}
              </span>
              .
            </p>

            <div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit code"
                className="w-full text-center tracking-[0.5em] text-xl font-bold rounded-lg border border-gray-300 px-4 py-3 focus:border-rose-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between text-sm">
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resending}
                className="text-rose-600 font-medium hover:underline disabled:opacity-50 cursor-pointer"
              >
                {resending ? "Sending..." : "Send Code Again"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsOtpVerified(false);
                  setStep("register");
                }}
                className="text-gray-500 hover:underline cursor-pointer"
              >
                {contactMethod === "email" ? "Change Email" : "Change Phone"}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-rose-600 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 transition disabled:opacity-60 cursor-pointer"
            >
              {loading
                ? "Verifying OTP..."
                : isOtpVerified
                ? "Verified — Redirecting..."
                : "Verify OTP & Activate Account"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}