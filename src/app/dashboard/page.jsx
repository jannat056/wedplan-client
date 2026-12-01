"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

function resolveDashboardPath(role) {
  const normalized = String(role || "Customer").toLowerCase();
  if (normalized === "admin") return "/dashboard/admin";
  if (normalized === "vendor") return "/dashboard/vendor";
  return "/dashboard/customer";
}

export default function DashboardIndexPage() {
  const router = useRouter();
  const [statusText, setStatusText] = useState("Checking your dashboard...");

  useEffect(() => {
    let active = true;

    async function routeByRole() {
      try {
        let user = null;

        const res = await fetch("/api/auth/get-session", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          user = data?.user || null;
        }

        if (!user) {
          const phoneRes = await fetch("/api/auth/phone-session", { cache: "no-store" });
          if (phoneRes.ok) {
            const phoneData = await phoneRes.json();
            user = phoneData?.user || null;
          }
        }

        if (!user) {
          if (active) router.replace("/sign-in?callbackUrl=%2Fdashboard");
          return;
        }

        const targetPath = resolveDashboardPath(user.role);
        if (active) {
          setStatusText(`Redirecting to ${targetPath}...`);
          router.replace(targetPath);
        }
      } catch {
        if (active) {
          router.replace("/sign-in?callbackUrl=%2Fdashboard");
        }
      }
    }

    routeByRole();

    return () => {
      active = false;
    };
  }, [router]);

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#fffdfb",
        display: "grid",
        placeItems: "center",
        padding: 24,
        fontFamily: "'Segoe UI', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          background: "#fff",
          border: "1px solid #e5e7eb",
          borderRadius: 14,
          padding: "24px 32px",
          fontWeight: 700,
          color: "#0f3d6e",
          fontSize: 15,
        }}
      >
        {statusText}
      </div>
    </main>
  );
}