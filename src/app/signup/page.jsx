"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signUp, emailOtp } from "@/lib/auth-client";

export default function SignUpPage() {
  const router = useRouter();

  const [step, setStep] = useState("register"); // "register" | "verify"
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "Customer",
    image: "",
  });

  const [otp, setOtp] = useState("");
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

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const pwdError = validatePassword(formData.password);
    if (pwdError) {
      setError(pwdError);
      return;
    }

    setLoading(true);
    try {
      const { error: signUpError } = await signUp.email({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: formData.role,
        image: formData.image.trim() || undefined,
      });

      if (signUpError) {
        setError(signUpError.message || "Registration failed. Please try again.");
        setLoading(false);
        return;
      }

      setMessage(`We sent a 6-digit verification code to ${formData.email}`);
      setStep("verify");
    } catch (err) {
      setError("Something went wrong while creating your account.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (otp.trim().length !== 6) {
      setError("Please enter the 6-digit verification code.");
      return;
    }

    setLoading(true);
    try {
      const { error: verifyError } = await emailOtp.verifyEmail({
        email: formData.email.trim(),
        otp: otp.trim(),
      });

      if (verifyError) {
        setError(verifyError.message || "Invalid or expired OTP code.");
        setLoading(false);
        return;
      }

      setMessage("Email verified! Redirecting to your dashboard...");
      const target =
        formData.role === "Vendor" ? "/dashboard/vendor" : "/dashboard/customer";
      router.push(target);
      router.refresh();
    } catch (err) {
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
      const { error: resendError } = await emailOtp.sendVerificationOtp({
        email: formData.email.trim(),
        type: "email-verification",
      });

      if (resendError) {
        setError(resendError.message || "Could not resend OTP.");
      } else {
        setMessage("A new 6-digit code has been sent to your email.");
      }
    } catch (err) {
      setError("Failed to resend verification code.");
    } finally {
      setResending(false);
    }
  };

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
              ? "Create a new account — it’s quick and easy."
              : "Enter the security code from your email"}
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

            {/* Email */}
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

            {/* Facebook-style Role Selector */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                Account Role
              </label>
              <div className="grid grid-cols-2 gap-3">
                {["Customer", "Vendor"].map((roleOption) => (
                  <label
                    key={roleOption}
                    className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-sm font-medium cursor-pointer transition ${
                      formData.role === roleOption
                        ? "border-rose-600 bg-rose-50 text-rose-800"
                        : "border-gray-300 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <span>{roleOption}</span>
                    <input
                      type="radio"
                      name="role"
                      value={roleOption}
                      checked={formData.role === roleOption}
                      onChange={handleChange}
                      className="accent-rose-600"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Optional Profile Image URL */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase mb-1">
                Profile Photo URL <span className="text-gray-400 font-normal">(Optional)</span>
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
              disabled={loading}
              className="w-full rounded-lg bg-rose-600 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 transition disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Creating Account..." : "Sign Up"}
            </button>

            <p className="text-center text-sm text-gray-600 pt-2">
              Already have an account?{" "}
              <Link href="/sign-in" className="font-semibold text-rose-600 hover:underline">
                Sign In
              </Link>
            </p>
          </form>
        ) : (
          /* Facebook-style OTP Verification Box */
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <p className="text-sm text-gray-600">
              Let us know that this email address belongs to you. Enter the 6-digit code sent to{" "}
              <span className="font-semibold text-gray-900">{formData.email}</span>.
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
                {resending ? "Sending..." : "Send Email Again"}
              </button>

              <button
                type="button"
                onClick={() => setStep("register")}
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
              {loading ? "Verifying..." : "Continue"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}