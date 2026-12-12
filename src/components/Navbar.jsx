"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

function getDashboardPath(role) {
  const normalized = String(role || "").trim().toLowerCase();
  if (normalized === "admin") return "/dashboard/admin";
  if (normalized === "vendor") return "/dashboard/vendor";
  return "/dashboard/customer";
}

function NavbarContent() {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const loadSessionUser = useCallback(async () => {
    let sessionUser = null;

    try {
      const { data } = await authClient.getSession();
      sessionUser = data?.user || null;
    } catch {
      // Fallback to phone session endpoint if available
    }

    if (!sessionUser) {
      try {
        const res = await fetch("/api/auth/phone-session", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          sessionUser = data?.user || null;
        }
      } catch {
        // Ignore network errors
      }
    }

    setUser(sessionUser);
    setLoadingAuth(false);
  }, []);

  useEffect(() => {
    loadSessionUser();
  }, [pathname, loadSessionUser]);

  useEffect(() => {
    const handleProfileUpdated = (event) => {
      const detail = event?.detail || {};
      setUser((prev) =>
        prev
          ? {
              ...prev,
              ...(detail.name !== undefined ? { name: detail.name } : {}),
              ...(detail.image !== undefined ? { image: detail.image } : {}),
            }
          : prev
      );
      loadSessionUser();
    };

    const handleAuthChanged = () => {
      loadSessionUser();
    };

    window.addEventListener("wedplan:profile-updated", handleProfileUpdated);
    window.addEventListener("wedplan:auth-changed", handleAuthChanged);

    return () => {
      window.removeEventListener("wedplan:profile-updated", handleProfileUpdated);
      window.removeEventListener("wedplan:auth-changed", handleAuthChanged);
    };
  }, [loadSessionUser]);

  const handleLogout = async () => {
    setDropdownOpen(false);
    setMobileMenuOpen(false);

    try {
      await authClient.signOut();
    } catch {
      // Ignore signOut error
    }

    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore if endpoint is not used
    }

    setUser(null);
    window.dispatchEvent(new Event("wedplan:auth-changed"));
    router.push("/sign-in");
    router.refresh();
  };

  if (pathname?.startsWith("/dashboard")) {
    return null;
  }

  const dashboardHref = getDashboardPath(user?.role);
  const displayName = user?.name || user?.email || "Account";
  const initial = String(displayName).charAt(0).toUpperCase() || "W";

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 40,
        background: "rgba(255, 255, 255, 0.96)",
        backdropFilter: "blur(8px)",
        borderBottom: "1px solid #e5e7eb",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: 1180,
          margin: "0 auto",
          padding: "12px 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <Link
          href="/"
          onClick={() => {
            setDropdownOpen(false);
            setMobileMenuOpen(false);
          }}
          style={{
            textDecoration: "none",
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 21,
            fontWeight: 800,
            color: "#0f3d6e",
            letterSpacing: "-0.02em",
          }}
        >
          <span>WedPlan</span>
          <span style={{ color: "#be185d", fontSize: 16 }}>♥</span>
        </Link>

        <nav
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
          }}
          className="wedplan-desktop-nav"
        >
          <Link
            href="/"
            style={{
              textDecoration: "none",
              fontSize: 14,
              fontWeight: pathname === "/" ? 700 : 500,
              color: pathname === "/" ? "#0f3d6e" : "#374151",
            }}
          >
            Home
          </Link>

          <Link
            href="/venues"
            style={{
              textDecoration: "none",
              fontSize: 14,
              fontWeight:
                pathname?.startsWith("/venues") || pathname?.startsWith("/services")
                  ? 700
                  : 500,
              color:
                pathname?.startsWith("/venues") || pathname?.startsWith("/services")
                  ? "#0f3d6e"
                  : "#374151",
            }}
          >
            Browse Services
          </Link>

          {loadingAuth ? (
            <span style={{ fontSize: 13, color: "#6b7280" }}>...</span>
          ) : !user ? (
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Link
                href="/sign-in"
                style={{
                  textDecoration: "none",
                  padding: "8px 14px",
                  borderRadius: 10,
                  border: "1px solid #d1d5db",
                  color: "#111827",
                  fontSize: 13,
                  fontWeight: 600,
                  background: "#fff",
                }}
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                style={{
                  textDecoration: "none",
                  padding: "8px 16px",
                  borderRadius: 10,
                  background: "#0f3d6e",
                  color: "#fff",
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                Sign Up
              </Link>
            </div>
          ) : (
            <div style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "6px 12px",
                  borderRadius: 999,
                  border: "1px solid #e5e7eb",
                  background: "#f9fafb",
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#111827",
                }}
              >
                {user.image ? (
                  <img
                    src={user.image}
                    alt={displayName}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      background: "#0f3d6e",
                      color: "#fff",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 12,
                      fontWeight: 800,
                    }}
                  >
                    {initial}
                  </span>
                )}
                <span>{displayName}</span>
                <span style={{ fontSize: 11, color: "#6b7280" }}>▼</span>
              </button>

              {dropdownOpen && (
                <div
                  style={{
                    position: "absolute",
                    right: 0,
                    marginTop: 8,
                    width: 220,
                    background: "#fff",
                    border: "1px solid #e5e7eb",
                    borderRadius: 14,
                    boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
                    padding: 8,
                    display: "grid",
                    gap: 4,
                  }}
                >
                  <div style={{ padding: "8px 10px", borderBottom: "1px solid #f3f4f6" }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#111827" }}>
                      {displayName}
                    </div>
                    {user.role && (
                      <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>
                        Role: {user.role}
                      </div>
                    )}
                  </div>

                  <Link
                    href={dashboardHref}
                    onClick={() => setDropdownOpen(false)}
                    style={{
                      textDecoration: "none",
                      padding: "9px 12px",
                      borderRadius: 9,
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#111827",
                    }}
                  >
                    Dashboard
                  </Link>

                  <Link
                    href={`${dashboardHref}?tab=profile`}
                    onClick={() => setDropdownOpen(false)}
                    style={{
                      textDecoration: "none",
                      padding: "9px 12px",
                      borderRadius: 9,
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#111827",
                    }}
                  >
                    Profile Settings
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    style={{
                      textAlign: "left",
                      padding: "9px 12px",
                      borderRadius: 9,
                      border: "none",
                      background: "#fef2f2",
                      color: "#991b1b",
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: "pointer",
                      marginTop: 2,
                    }}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </nav>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label="Toggle Menu"
          style={{
            display: "none",
            padding: "8px 12px",
            borderRadius: 10,
            border: "1px solid #d1d5db",
            background: "#fff",
            fontSize: 14,
            fontWeight: 700,
            cursor: "pointer",
          }}
          className="wedplan-mobile-toggle"
        >
          {mobileMenuOpen ? "✕" : "☰"}
        </button>
      </div>

      {mobileMenuOpen && (
        <div
          style={{
            padding: "12px 20px 18px",
            borderTop: "1px solid #e5e7eb",
            background: "#fff",
            display: "grid",
            gap: 10,
          }}
        >
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            style={{ textDecoration: "none", color: "#111827", fontWeight: 600, fontSize: 14 }}
          >
            Home
          </Link>
          <Link
            href="/venues"
            onClick={() => setMobileMenuOpen(false)}
            style={{ textDecoration: "none", color: "#111827", fontWeight: 600, fontSize: 14 }}
          >
            Browse Services
          </Link>

          {!user ? (
            <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
              <Link
                href="/sign-in"
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  textDecoration: "none",
                  padding: "8px 14px",
                  borderRadius: 10,
                  border: "1px solid #d1d5db",
                  color: "#111827",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  textDecoration: "none",
                  padding: "8px 16px",
                  borderRadius: 10,
                  background: "#0f3d6e",
                  color: "#fff",
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                Sign Up
              </Link>
            </div>
          ) : (
            <div style={{ display: "grid", gap: 8, paddingTop: 6, borderTop: "1px solid #f3f4f6" }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#0f3d6e" }}>
                {displayName} {user.role ? `(${user.role})` : ""}
              </div>
              <Link
                href={dashboardHref}
                onClick={() => setMobileMenuOpen(false)}
                style={{ textDecoration: "none", color: "#111827", fontSize: 13, fontWeight: 600 }}
              >
                Dashboard
              </Link>
              <Link
                href={`${dashboardHref}?tab=profile`}
                onClick={() => setMobileMenuOpen(false)}
                style={{ textDecoration: "none", color: "#111827", fontSize: 13, fontWeight: 600 }}
              >
                Profile Settings
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                style={{
                  padding: "8px 12px",
                  borderRadius: 9,
                  border: "none",
                  background: "#fef2f2",
                  color: "#991b1b",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  width: "fit-content",
                }}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      )}
      <style>{`
        @media (max-width: 768px) {
          .wedplan-desktop-nav {
            display: none !important;
          }
          .wedplan-mobile-toggle {
            display: inline-flex !important;
          }
        }
      `}</style>
    </header>
  );
}

export default function Navbar() {
  return (
    <Suspense fallback={null}>
      <NavbarContent />
    </Suspense>
  );
}
