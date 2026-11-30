"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient, signIn } from "@/lib/auth-client";

export default function SignInPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const redirectByRole = (role) => {
    const normalized = (role || "Customer").toLowerCase();
    if (normalized === "admin") return "/dashboard/admin";
    if (normalized === "vendor") return "/dashboard/vendor";
    return "/dashboard/customer";
  };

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

      // Fetch active session to inspect role & blocked status
      const { data: sessionData } = await authClient.getSession();
      const user = sessionData?.user;

      if (user?.isBlocked) {
        await authClient.signOut();
        setError("Your account has been blocked. Please contact support.");
        setLoading(false);
        return;
      }

      setMessage("Signed in successfully! Redirecting...");
      const destination = redirectByRole(user?.role);
      router.push(destination);
      router.refresh();
    } catch (err) {
      setError("Something went wrong while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const { error: googleError } = await signIn.social({
        provider: "google",
        callbackURL: "/dashboard",
      });

      if (googleError) {
        setError(googleError.message || "Google sign-in is not configured yet.");
        setLoading(false);
      }
    } catch (err) {
      setError("Could not start Google sign-in.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-rose-50/60 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-rose-100 p-7">
        <div className="text-center mb-6">
          <Link href="/" className="text-3xl font-bold text-rose-700 tracking-tight">
            WedPlan
          </Link>
          <p className="text-sm text-gray-500 mt-1">
            Welcome back! Sign in to manage your wedding plans.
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
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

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

        <p className="text-center text-sm text-gray-600 mt-5">
          Don’t have an account?{" "}
          <Link href="/signup" className="font-semibold text-rose-600 hover:underline">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}