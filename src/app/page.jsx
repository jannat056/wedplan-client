"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ALL_VENUES } from "@/data/venues";

const SERVICE_CATEGORIES = [
  {
    name: "Photography & Videography",
    icon: "📷",
    desc: "Candid wedding moments, cinematic films & drone shoots.",
  },
  {
    name: "Wedding Venues",
    icon: "🏛️",
    desc: "Banquet halls, resorts & gardens across 64 districts.",
  },
  {
    name: "Decoration & Florist",
    icon: "💐",
    desc: "Stage styling, floral arches, lighting & mandap decor.",
  },
  {
    name: "Catering Services",
    icon: "🍽️",
    desc: "Traditional feasts, live stations & custom wedding menus.",
  },
  {
    name: "Makeup & Styling",
    icon: "💄",
    desc: "Bridal makeup, hair styling, mehendi & grooming artists.",
  },
  {
    name: "Wedding Fashion",
    icon: "👗",
    desc: "Bridal lehengas, sherwanis, sarees & custom attire.",
  },
];

const HERO_SHORTCUTS = [
  {
    title: "Browse Services →",
    desc: "Explore verified wedding services with search & filters.",
    href: "/services",
  },
  {
    title: "Venues (64 Districts) →",
    desc: "Discover top reception venues including Momo Inn & Naz Garden.",
    href: "/venues",
  },
  {
    title: "Planning Tools →",
    desc: "Manage wedding checklist, guest count & budget smoothly.",
    href: "/planning-tools",
  },
  {
    title: "Bookings & Payments →",
    desc: "Track booking requests and pay securely.",
    href: "/bookings",
  },
];

const WHY_CHOOSE_ITEMS = [
  {
    title: "Verified Vendors & Approved Services",
    desc: "Every vendor profile and listed service goes through review so you can plan with confidence.",
  },
  {
    title: "Transparent Pricing & Easy Booking",
    desc: "Compare packages, check locations, and submit booking requests without hidden confusion.",
  },
  {
    title: "Role-Based Dashboards",
    desc: "Dedicated workspaces for Customers, Vendors, and Admins to manage bookings, services, and growth.",
  },
  {
    title: "Nationwide Coverage",
    desc: "Connect with wedding professionals and venues across all 64 districts of Bangladesh.",
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Discover & Filter",
    desc: "Browse by category, district, or budget to find the right match for your event.",
  },
  {
    step: "02",
    title: "Request Booking",
    desc: "Select your event date, location, and message to send a booking request in minutes.",
  },
  {
    step: "03",
    title: "Celebrate Stress-Free",
    desc: "Track booking status updates and coordinate everything in one organized place.",
  },
];
const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#ffffff",
    color: "#1f2937",
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
  },
  header: {
    position: "sticky",
    top: 0,
    zIndex: 30,
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    backdropFilter: "blur(8px)",
    borderBottom: "1px solid #e5e7eb",
    padding: "13px 24px",
  },
  headerInner: {
    maxWidth: "1220px",
    margin: "0 auto",
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "16px",
  },
  brandWrap: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    textDecoration: "none",
  },
  brandText: {
    fontSize: "24px",
    fontWeight: 900,
    letterSpacing: "0.08em",
    color: "#111827",
    textTransform: "uppercase",
  },
  brandHearts: {
    fontSize: "15px",
    color: "#0f3d6e",
    letterSpacing: "-2px",
  },
  navCenter: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "20px",
    fontSize: "14px",
    fontWeight: 600,
    color: "#374151",
  },
  navLink: {
    color: "#374151",
    textDecoration: "none",
  },
  rightAuth: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    fontSize: "13px",
    color: "#374151",
  },
  loginLink: {
    color: "#111827",
    fontWeight: 700,
    textDecoration: "underline",
  },
  getStartedBtn: {
    backgroundColor: "#0f3d6e",
    color: "#ffffff",
    textDecoration: "none",
    padding: "9px 18px",
    borderRadius: "999px",
    fontWeight: 700,
    fontSize: "13px",
    border: "none",
    cursor: "pointer",
  },
  promoStrip: {
    backgroundColor: "#0a2e54",
    color: "#ffffff",
    padding: "10px 20px",
    fontSize: "13px",
  },
  promoInner: {
    maxWidth: "1220px",
    margin: "0 auto",
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    textAlign: "center",
  },
  promoBadge: {
    backgroundColor: "#ffffff",
    color: "#0a2e54",
    fontWeight: 800,
    fontSize: "11px",
    padding: "2px 8px",
    borderRadius: "4px",
  },
  heroSection: {
    position: "relative",
    minHeight: "460px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    color: "#ffffff",
    padding: "60px 20px",
    backgroundImage:
      "linear-gradient(rgba(10, 25, 47, 0.58), rgba(15, 34, 58, 0.68)), url('https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80')",
    backgroundSize: "cover",
    backgroundPosition: "center",
  },
  shortcutBar: {
    backgroundColor: "#f8fafc",
    borderBottom: "1px solid #e5e7eb",
    padding: "20px 24px",
  },
  section: {
    maxWidth: "1220px",
    margin: "0 auto",
    padding: "54px 24px",
  },
  softSection: {
    backgroundColor: "#f8fafc",
    borderTop: "1px solid #e5e7eb",
    borderBottom: "1px solid #e5e7eb",
  },
  footer: {
    backgroundColor: "#082544",
    color: "#e5e7eb",
    padding: "48px 24px 28px",
  },
};

function mapFallbackFeaturedServices() {
  return ALL_VENUES.slice(0, 6).map((v) => ({
    id: v.id,
    serviceName: v.name,
    category: "Wedding Venues",
    price: Number(v.price || 0),
    location: v.district,
    vendorName: v.type || "Verified Vendor",
    image: v.image,
    status: "approved",
    isActive: true,
  }));
}
export default function WedPlanHomePage() {
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadSession() {
      try {
        const res = await fetch("/api/auth/get-session", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (active && data?.user) {
          setCurrentUser(data.user);
        }
      } catch {
        // Ignore session fetch errors for public visitors
      }
    }

    async function loadFeaturedServices() {
      setLoadingServices(true);
      try {
        const res = await fetch("/api/services?status=approved&active=true", {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("No /api/services response");
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.services || [];
        const approvedActive = list.filter(
          (item) =>
            String(item.status || "").toLowerCase() === "approved" &&
            item.isActive !== false &&
            item.isAvailable !== false
        );
        if (active) {
          setServices(
            approvedActive.length >= 6
              ? approvedActive.slice(0, 6)
              : [...approvedActive, ...mapFallbackFeaturedServices()].slice(0, 6)
          );
        }
      } catch {
        if (active) {
          setServices(mapFallbackFeaturedServices());
        }
      } finally {
        if (active) setLoadingServices(false);
      }
    }

    loadSession();
    loadFeaturedServices();

    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    try {
      await fetch("/api/auth/sign-out", { method: "POST" });
    } finally {
      setCurrentUser(null);
      window.location.href = "/";
    }
  }

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <Link href="/" style={styles.brandWrap}>
            <span style={styles.brandText}>WEDPLAN</span>
            <span style={styles.brandHearts}>♡ ♡</span>
          </Link>

          <nav style={styles.navCenter}>
            <Link href="/" style={styles.navLink}>
              Home
            </Link>
            <Link href="/services" style={styles.navLink}>
              Browse Services
            </Link>
            <Link href="/venues" style={styles.navLink}>
              Venues
            </Link>
            <Link href="/planning-tools" style={styles.navLink}>
              Planning Tools
            </Link>
          </nav>

          <div style={styles.rightAuth}>
            {currentUser ? (
              <>
                <span style={{ fontWeight: 600 }}>
                  {currentUser.name || currentUser.email}
                </span>
                <Link href="/dashboard" style={styles.loginLink}>
                  Dashboard
                </Link>
                <Link href="/profile" style={styles.navLink}>
                  Profile Settings
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  style={styles.getStartedBtn}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <span>
                  Already have an account?{" "}
                  <Link href="/sign-in" style={styles.loginLink}>
                    Sign In
                  </Link>
                </span>
                <Link href="/signup" style={styles.getStartedBtn}>
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <div style={styles.promoStrip}>
        <div style={styles.promoInner}>
          <span style={styles.promoBadge}>WedPlan</span>
          <span>
            Plan weddings across all 64 districts with verified venues, decor,
            photography, catering, makeup &amp; fashion
          </span>
          <Link
            href="/services"
            style={{ color: "#ffffff", fontWeight: 700, textDecoration: "underline" }}
          >
            Explore Services
          </Link>
        </div>
      </div>

      <section style={styles.heroSection}>
        <div style={{ maxWidth: 780 }}>
          <h1
            style={{
              margin: 0,
              fontSize: "clamp(32px, 5vw, 54px)",
              fontWeight: 800,
              lineHeight: 1.12,
            }}
          >
            Your Dream Wedding, Planned Effortlessly
          </h1>
          <p
            style={{
              margin: "16px auto 26px",
              maxWidth: 620,
              fontSize: 16,
              lineHeight: 1.65,
              color: "#f3f4f6",
            }}
          >
            Discover trusted wedding vendors, compare packages, and manage
            bookings in one place across all 64 districts.
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 12,
            }}
          >
            <Link
              href="/services"
              style={{
                backgroundColor: "#0f3d6e",
                color: "#ffffff",
                textDecoration: "none",
                padding: "12px 24px",
                borderRadius: 999,
                fontWeight: 700,
                fontSize: 14,
              }}
            >
              Explore Wedding Services
            </Link>
            <Link
              href="/signup"
              style={{
                backgroundColor: "#ffffff",
                color: "#111827",
                textDecoration: "none",
                padding: "12px 24px",
                borderRadius: 999,
                fontWeight: 700,
                fontSize: 14,
              }}
            >
              Get Started
            </Link>
          </div>
        </div>
      </section>

      <div style={styles.shortcutBar}>
        <div
          style={{
            maxWidth: 1220,
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 14,
          }}
        >
          {HERO_SHORTCUTS.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid #e5e7eb",
                borderRadius: 12,
                padding: "14px 16px",
                textDecoration: "none",
                color: "#111827",
                display: "block",
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 15 }}>{item.title}</div>
              <p style={{ margin: "4px 0 0", fontSize: 12, color: "#6b7280" }}>
                {item.desc}
              </p>
            </Link>
          ))}
        </div>
      </div>

      <section style={styles.softSection}>
        <div style={styles.section}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              marginBottom: 24,
            }}
          >
            <div>
              <h2 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>
                Featured Wedding Services
              </h2>
              <p style={{ margin: "4px 0 0", fontSize: 14, color: "#6b7280" }}>
                Approved and active services ready for your celebration.
              </p>
            </div>
            <Link
              href="/services"
              style={{
                background: "#0f3d6e",
                color: "#fff",
                textDecoration: "none",
                padding: "10px 18px",
                borderRadius: 999,
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              Browse All Services →
            </Link>
          </div>

          {loadingServices ? (
            <div style={{ padding: "24px 0", fontSize: 14, color: "#6b7280" }}>
              Loading featured services...
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
                gap: 20,
              }}
            >
              {services.map((srv) => {
                const serviceId = srv._id || srv.id;
                const imgSrc =
                  srv.image ||
                  (Array.isArray(srv.images) && srv.images[0]) ||
                  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80";

                return (
                  <div
                    key={serviceId}
                    style={{
                      background: "#ffffff",
                      border: "1px solid #e5e7eb",
                      borderRadius: 14,
                      overflow: "hidden",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                    }}
                  >
                    <div>
                      <img
                        src={imgSrc}
                        alt={srv.serviceName}
                        style={{
                          width: "100%",
                          height: 185,
                          objectFit: "cover",
                          display: "block",
                        }}
                      />
                      <div style={{ padding: 16 }}>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            color: "#0f3d6e",
                            backgroundColor: "#eff6ff",
                            padding: "3px 9px",
                            borderRadius: 999,
                          }}
                        >
                          {srv.category || "Wedding Service"}
                        </span>
                        <h3 style={{ margin: "10px 0 4px", fontSize: 18, fontWeight: 700 }}>
                          {srv.serviceName}
                        </h3>
                        <p style={{ margin: 0, fontSize: 13, color: "#4b5563" }}>
                          Location: {srv.location || "Bangladesh"}
                        </p>
                        <p style={{ margin: "4px 0 0", fontSize: 12, color: "#6b7280" }}>
                          Vendor: {srv.vendorName || "WedPlan Vendor"}
                        </p>
                      </div>
                    </div>

                    <div
                      style={{
                        padding: "0 16px 16px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 10,
                      }}
                    >
                      <span style={{ fontSize: 15, fontWeight: 800, color: "#0f3d6e" }}>
                        ৳{Number(srv.price || 0).toLocaleString()}
                      </span>
                      <Link
                        href={`/services/${serviceId}`}
                        style={{
                          background: "#0f3d6e",
                          color: "#ffffff",
                          textDecoration: "none",
                          padding: "8px 14px",
                          borderRadius: 999,
                          fontSize: 12,
                          fontWeight: 700,
                        }}
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
      <section style={styles.section}>
        <h2 style={{ margin: "0 0 6px", fontSize: 28, fontWeight: 800 }}>
          Wedding Service Categories
        </h2>
        <p style={{ margin: "0 0 26px", fontSize: 14, color: "#6b7280" }}>
          Select a category to explore specialized wedding providers.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 18,
          }}
        >
          {SERVICE_CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={`/services?category=${encodeURIComponent(cat.name)}`}
              style={{
                border: "1px solid #e5e7eb",
                borderRadius: 14,
                padding: 18,
                textDecoration: "none",
                color: "#111827",
                backgroundColor: "#ffffff",
                display: "block",
              }}
            >
              <div style={{ fontSize: 26, marginBottom: 10 }}>{cat.icon}</div>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{cat.name}</div>
              <p style={{ margin: "6px 0 0", fontSize: 13, color: "#6b7280", lineHeight: 1.5 }}>
                {cat.desc}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section style={styles.softSection}>
        <div style={styles.section}>
          <h2 style={{ margin: "0 0 6px", fontSize: 28, fontWeight: 800 }}>
            Why Choose WedPlan?
          </h2>
          <p style={{ margin: "0 0 26px", fontSize: 14, color: "#6b7280" }}>
            Designed to keep every detail of your wedding organized from start to finish.
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: 18,
            }}
          >
            {WHY_CHOOSE_ITEMS.map((item) => (
              <div
                key={item.title}
                style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e5e7eb",
                  borderRadius: 14,
                  padding: 18,
                }}
              >
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#0f3d6e" }}>
                  {item.title}
                </h3>
                <p style={{ margin: "8px 0 0", fontSize: 13, color: "#4b5563", lineHeight: 1.55 }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={styles.section}>
        <h2 style={{ margin: "0 0 6px", fontSize: 28, fontWeight: 800 }}>
          How WedPlan Works
        </h2>
        <p style={{ margin: "0 0 26px", fontSize: 14, color: "#6b7280" }}>
          Three simple steps from browsing services to celebrating your big day.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: 18,
          }}
        >
          {HOW_IT_WORKS_STEPS.map((s) => (
            <div
              key={s.step}
              style={{
                border: "1px solid #e5e7eb",
                borderRadius: 14,
                padding: 20,
                backgroundColor: "#f8fafc",
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 800, color: "#0f3d6e" }}>
                STEP {s.step}
              </div>
              <h3 style={{ margin: "6px 0 0", fontSize: 17, fontWeight: 700 }}>
                {s.title}
              </h3>
              <p style={{ margin: "8px 0 0", fontSize: 13, color: "#4b5563", lineHeight: 1.55 }}>
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      <footer style={styles.footer}>
        <div
          style={{
            maxWidth: 1220,
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
            gap: 24,
          }}
        >
          <div>
            <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: "0.08em" }}>
              WEDPLAN ♡ ♡
            </div>
            <p style={{ margin: "8px 0 0", fontSize: 13, color: "#cbd5e1", lineHeight: 1.55 }}>
              Complete wedding planning platform connecting couples, vendors, and venues across all 64 districts.
            </p>
          </div>

          <div style={{ display: "grid", gap: 8, fontSize: 13 }}>
            <strong style={{ color: "#ffffff" }}>Navigation</strong>
            <Link href="/" style={{ color: "#cbd5e1", textDecoration: "none" }}>
              Home
            </Link>
            <Link href="/services" style={{ color: "#cbd5e1", textDecoration: "none" }}>
              Browse Services
            </Link>
            <Link href="/venues" style={{ color: "#cbd5e1", textDecoration: "none" }}>
              Venues
            </Link>
            <Link href="/planning-tools" style={{ color: "#cbd5e1", textDecoration: "none" }}>
              Planning Tools
            </Link>
          </div>

          <div style={{ display: "grid", gap: 8, fontSize: 13 }}>
            <strong style={{ color: "#ffffff" }}>Contact &amp; Social</strong>
            <span style={{ color: "#cbd5e1" }}>support@wedplan.bd</span>
            <span style={{ color: "#cbd5e1" }}>+880 1700-000000</span>
            <div style={{ display: "flex", gap: 12 }}>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" style={{ color: "#93c5fd", textDecoration: "none" }}>
                Facebook
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" style={{ color: "#93c5fd", textDecoration: "none" }}>
                Instagram
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" style={{ color: "#93c5fd", textDecoration: "none" }}>
                LinkedIn
              </a>
            </div>
          </div>
        </div>

        <div
          style={{
            maxWidth: 1220,
            margin: "28px auto 0",
            paddingTop: 18,
            borderTop: "1px solid rgba(255,255,255,0.14)",
            fontSize: 12,
            color: "#94a3b8",
            textAlign: "center",
          }}
        >
        © 2026 WedPlan. All rights reserved.
        </div>
      </footer>
    </div>
  );
}