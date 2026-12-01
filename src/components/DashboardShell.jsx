"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const ROLE_MENUS = {
  Customer: [
    { key: "overview", label: "Overview" },
    { key: "bookings", label: "My Bookings" },
    { key: "profile", label: "Profile Settings" },
  ],
  Vendor: [
    { key: "overview", label: "Overview" },
    { key: "services", label: "My Services" },
    { key: "add-service", label: "Add Service" },
    { key: "requests", label: "Booking Requests" },
    { key: "subscription", label: "Subscription" },
    { key: "profile", label: "Profile Settings" },
  ],
  Admin: [
    { key: "overview", label: "Overview" },
    { key: "users", label: "Manage Users" },
    { key: "services", label: "Manage Services" },
    { key: "transactions", label: "Transactions" },
    { key: "profile", label: "Profile Settings" },
  ],
};

const normalizeRole = (role) => {
  const val = (role || "Customer").toLowerCase();
  if (val === "admin") return "Admin";
  if (val === "vendor") return "Vendor";
  return "Customer";
};

export default function DashboardShell({
  requiredRole,
  activeTab,
  onSelectTab,
  title,
  subtitle,
  children,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [forbidden, setForbidden] = useState(false);

  useEffect(() => {
    const onProfileUpdated = (event) => {
      const updated = event?.detail;
      if (!updated) return;
      setUser((prev) =>
        prev
          ? {
              ...prev,
              name: updated.name ?? prev.name,
              image: updated.image ?? prev.image,
            }
          : prev
      );
    };

    window.addEventListener("wedplan:profile-updated", onProfileUpdated);
    return () => {
      window.removeEventListener("wedplan:profile-updated", onProfileUpdated);
    };
  }, []);

  useEffect(() => {
    let active = true;

    const verifyAccess = async () => {
      try {
        let sessionUser = null;

        const { data: sessionData } = await authClient.getSession();
        sessionUser = sessionData?.user || null;

        if (!sessionUser) {
          const phoneRes = await fetch("/api/auth/phone-session", {
            cache: "no-store",
          });
          if (phoneRes.ok) {
            const phoneData = await phoneRes.json();
            sessionUser = phoneData?.user || null;
          }
        }

        if (!sessionUser) {
          if (active) {
            router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`);
          }
          return;
        }

        const formattedUser = {
          ...sessionUser,
          role: normalizeRole(sessionUser.role),
          isBlocked: Boolean(sessionUser.isBlocked),
        };

        if (!active) return;
        setUser(formattedUser);

        if (formattedUser.isBlocked) {
          setForbidden(true);
          setChecking(false);
          return;
        }

        if (
          requiredRole &&
          formattedUser.role.toLowerCase() !== requiredRole.toLowerCase()
        ) {
          setForbidden(true);
          setChecking(false);
          return;
        }

        setForbidden(false);
        setChecking(false);
      } catch {
        if (active) {
          router.replace("/sign-in");
        }
      }
    };

    verifyAccess();

    return () => {
      active = false;
    };
  }, [requiredRole, pathname, router]);

  const handleLogout = async () => {
    try {
      await authClient.signOut();
      await fetch("/api/auth/phone-session", { method: "DELETE" });
    } catch {
      // Ignore logout cleanup errors
    } finally {
      router.push("/sign-in");
      router.refresh();
    }
  };

  if (checking) {
    return (
      <main
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#f8fafc",
          fontFamily: "'Segoe UI', system-ui, sans-serif",
        }}
      >
        <p style={{ fontWeight: 700, color: "#0f3d6e" }}>Verifying role access...</p>
      </main>
    );
  }

  if (forbidden) {
    const allowedPath =
      user?.role === "Admin"
        ? "/dashboard/admin"
        : user?.role === "Vendor"
        ? "/dashboard/vendor"
        : "/dashboard/customer";

    return (
      <main
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#f8fafc",
          padding: 20,
          fontFamily: "'Segoe UI', system-ui, sans-serif",
        }}
      >
        <div
          style={{
            maxWidth: 460,
            width: "100%",
            background: "#fff",
            border: "1px solid #fecaca",
            borderRadius: 16,
            padding: 26,
            textAlign: "center",
          }}
        >
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#991b1b" }}>
            {user?.isBlocked ? "Account Blocked" : "Access Restricted (403)"}
          </h1>
          <p style={{ margin: "10px 0 18px", fontSize: 14, color: "#4b5563" }}>
            {user?.isBlocked
              ? "Your account has been blocked by an administrator."
              : `You are logged in as ${user?.role || "User"}. You cannot access ${requiredRole} dashboard directly.`}
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap" }}>
            {!user?.isBlocked && (
              <Link
                href={allowedPath}
                style={{
                  padding: "10px 18px",
                  borderRadius: 999,
                  background: "#0f3d6e",
                  color: "#fff",
                  textDecoration: "none",
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                Go to {user?.role} Dashboard
              </Link>
            )}
            <Link
              href="/"
              style={{
                padding: "10px 18px",
                borderRadius: 999,
                border: "1px solid #d1d5db",
                color: "#111827",
                textDecoration: "none",
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const menuItems = ROLE_MENUS[requiredRole] || [];

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexWrap: "wrap",
        background: "#f8fafc",
        color: "#1f2937",
        fontFamily: "'Segoe UI', system-ui, sans-serif",
      }}
    >
      <aside
        style={{
          width: 255,
          flexShrink: 0,
          background: "#082544",
          color: "#fff",
          padding: "24px 18px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 20,
        }}
      >
        <div>
          <Link
            href="/"
            style={{
              textDecoration: "none",
              color: "#fff",
              fontSize: 20,
              fontWeight: 900,
              letterSpacing: "0.06em",
            }}
          >
            WEDPLAN ♡
          </Link>
          <div
            style={{
              marginTop: 14,
              padding: 12,
              borderRadius: 12,
              background: "rgba(255,255,255,0.08)",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            {user?.image && (
              <img
                src={user.image}
                alt={user?.name || "User"}
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 999,
                  objectFit: "cover",
                  flexShrink: 0,
                }}
              />
            )}
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {user?.name || "WedPlan User"}
              </div>
              <div style={{ fontSize: 12, color: "#cbd5e1", marginTop: 2 }}>
                Role: {requiredRole}
              </div>
            </div>
          </div>

          <nav style={{ marginTop: 20, display: "grid", gap: 6 }}>
            {menuItems.map((item) => {
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onSelectTab?.(item.key)}
                  style={{
                    textAlign: "left",
                    padding: "10px 14px",
                    borderRadius: 10,
                    border: "none",
                    background: isActive ? "#ffffff" : "transparent",
                    color: isActive ? "#082544" : "#e2e8f0",
                    fontWeight: isActive ? 800 : 600,
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div style={{ display: "grid", gap: 8 }}>
          <Link
            href="/venues"
            style={{
              padding: "9px 12px",
              borderRadius: 10,
              border: "1px solid rgba(255,255,255,0.2)",
              color: "#fff",
              textDecoration: "none",
              fontSize: 12,
              fontWeight: 600,
              textAlign: "center",
            }}
          >
            Browse Venues
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            style={{
              padding: "9px 12px",
              borderRadius: 10,
              border: "none",
              background: "#dc2626",
              color: "#fff",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Logout
          </button>
        </div>
      </aside>

      <main style={{ flex: 1, minWidth: 300, padding: "28px 24px 64px" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", display: "grid", gap: 22 }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
            }}
          >
            <div>
              <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>{title}</h1>
              <p style={{ margin: "4px 0 0", fontSize: 14, color: "#6b7280" }}>{subtitle}</p>
            </div>
            <Link
              href="/"
              style={{
                padding: "8px 14px",
                borderRadius: 999,
                border: "1px solid #d1d5db",
                background: "#fff",
                color: "#111827",
                textDecoration: "none",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              ← Home
            </Link>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}