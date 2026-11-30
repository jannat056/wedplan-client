"use client";

import Link from "next/link";
import { ALL_VENUES } from "@/data/venues";

const HERO_SHORTCUTS = [
  {
    title: "Venues →",
    desc: "Explore wedding & reception venues across all 64 districts.",
    href: "/venues",
  },
  {
    title: "Categories →",
    desc: "Detailed view of venues, decor, photography, catering & more.",
    href: "/categories",
  },
  {
    title: "Planning Tools →",
    desc: "Interactive wedding checklist, guest count & budget planner.",
    href: "/planning-tools",
  },
  {
    title: "Create Account →",
    desc: "Sign up with email, phone number, or Google account.",
    href: "/signup",
  },
  {
    title: "Bookings & Payments →",
    desc: "Book your selected venue and pay via bKash, Nagad, Rocket, Card, or Bank.",
    href: "/bookings",
  },
];

const CIRCLE_CATEGORIES = [
  { label: "Venues", icon: "🏛️", href: "/venues" },
  { label: "Categories", icon: "✨", href: "/categories" },
  { label: "Planning Tools", icon: "📋", href: "/planning-tools" },
  { label: "Photographers", icon: "📷", href: "/categories" },
  { label: "Decoration", icon: "💐", href: "/categories" },
  { label: "Catering", icon: "🍽️", href: "/categories" },
  { label: "Makeup & Style", icon: "💄", href: "/categories" },
  { label: "Wedding Fashion", icon: "👗", href: "/categories" },
  { label: "Bookings", icon: "📅", href: "/bookings" },
  { label: "Payments", icon: "💳", href: "/bookings" },
  { label: "Log in", icon: "🔐", href: "/sign-in" },
  { label: "Get started", icon: "🚀", href: "/signup" },
];

const FEATURED_BOGURA_AND_TOP = ALL_VENUES.filter((v) =>
  ["Bogura", "Dhaka", "Sylhet"].includes(v.district)
).slice(0, 6);

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#ffffff",
    color: "#1f2937",
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
  },
  mainHeader: {
    position: "sticky",
    top: 0,
    zIndex: 30,
    backgroundColor: "#ffffff",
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
    gap: "22px",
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
    gap: "14px",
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
    minHeight: "450px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    color: "#ffffff",
    padding: "56px 20px",
    backgroundImage:
      "linear-gradient(rgba(12, 26, 44, 0.5), rgba(15, 34, 58, 0.6)), url('https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80')",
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
    padding: "50px 24px",
  },
  softSection: {
    backgroundColor: "#f8fafc",
    borderTop: "1px solid #e5e7eb",
    borderBottom: "1px solid #e5e7eb",
  },
  blueCircle: {
    width: "64px",
    height: "64px",
    borderRadius: "999px",
    backgroundColor: "#0b5ed7",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "25px",
    boxShadow: "0 8px 18px rgba(11, 94, 215, 0.22)",
  },
  footer: {
    backgroundColor: "#082544",
    color: "#e5e7eb",
    padding: "48px 24px 30px",
  },
};
export default function WedPlanHomePage() {
  return (
    <div style={styles.page}>
      <header style={styles.mainHeader}>
        <div style={styles.headerInner}>
          <Link href="/" style={styles.brandWrap}>
            <span style={styles.brandText}>WEDPLAN</span>
            <span style={styles.brandHearts}>♡ ♡</span>
          </Link>

          <nav style={styles.navCenter}>
            <Link href="/venues" style={styles.navLink}>
              Venues
            </Link>
            <Link href="/categories" style={styles.navLink}>
              Categories
            </Link>
            <Link href="/planning-tools" style={styles.navLink}>
              Planning Tools
            </Link>
            <Link href="/bookings" style={styles.navLink}>
              Bookings &amp; Payments
            </Link>
          </nav>

          <div style={styles.rightAuth}>
            <span>
              Already have an account?{" "}
              <Link href="/sign-in" style={styles.loginLink}>
                Log in
              </Link>
            </span>
            <Link href="/signup" style={styles.getStartedBtn}>
              Get started
            </Link>
          </div>
        </div>
      </header>

      <div style={styles.promoStrip}>
        <div style={styles.promoInner}>
          <span style={styles.promoBadge}>64 Districts</span>
          <span>
            Explore wedding &amp; reception venues across Bangladesh—including Momo
            Inn, Naz Garden &amp; Korotowa in Bogura
          </span>
          <Link
            href="/venues"
            style={{ color: "#ffffff", fontWeight: 700, textDecoration: "underline" }}
          >
            Open Venues
          </Link>
        </div>
      </div>

      <section style={styles.heroSection}>
        <div style={{ maxWidth: 760 }}>
          <h1 style={{ margin: 0, fontSize: "clamp(32px, 5vw, 54px)", fontWeight: 800, lineHeight: 1.1 }}>
            Wedding planning starts here
          </h1>
          <p style={{ margin: "16px auto 26px", maxWidth: 600, fontSize: 16, lineHeight: 1.6, color: "#f3f4f6" }}>
            Browse wedding &amp; reception venues across all 64 districts, explore
            categories, use planning tools, and book seamlessly.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12 }}>
            <Link
              href="/signup"
              style={{ backgroundColor: "#ffffff", color: "#111827", textDecoration: "none", padding: "12px 24px", borderRadius: 999, fontWeight: 700, fontSize: 14 }}
            >
              Get started
            </Link>
            <Link
              href="/venues"
              style={{ backgroundColor: "#0f3d6e", color: "#ffffff", textDecoration: "none", padding: "12px 24px", borderRadius: 999, fontWeight: 700, fontSize: 14 }}
            >
              Explore Venues
            </Link>
          </div>
        </div>
      </section>

      <div style={styles.shortcutBar}>
        <div style={{ maxWidth: 1220, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
          {HERO_SHORTCUTS.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              style={{ backgroundColor: "#ffffff", border: "1px solid #e5e7eb", borderRadius: 12, padding: "14px 16px", textDecoration: "none", color: "#111827", display: "block" }}
            >
              <div style={{ fontWeight: 700, fontSize: 15 }}>{item.title}</div>
              <p style={{ margin: "4px 0 0", fontSize: 12, color: "#6b7280" }}>{item.desc}</p>
            </Link>
          ))}
        </div>
      </div>
      <section style={styles.section}>
        <h2 style={{ margin: "0 0 8px", fontSize: 28, fontWeight: 800 }}>Explore wedding sections</h2>
        <p style={{ margin: "0 0 26px", fontSize: 14, color: "#6b7280" }}>Click any button below to jump directly to its page.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(135px, 1fr))", gap: 18, textAlign: "center" }}>
          {CIRCLE_CATEGORIES.map((c) => (
            <Link
              key={c.label}
              href={c.href}
              style={{ textDecoration: "none", color: "#1f2937", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, padding: 8 }}
            >
              <span style={styles.blueCircle}>{c.icon}</span>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{c.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section style={styles.softSection}>
        <div style={styles.section}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 22 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>Featured Venues ({ALL_VENUES.length}+ Across 64 Districts)</h2>
              <p style={{ margin: "4px 0 0", fontSize: 14, color: "#6b7280" }}>Click any venue to go straight to booking &amp; payment.</p>
            </div>
            <Link href="/venues" style={{ background: "#0f3d6e", color: "#fff", textDecoration: "none", padding: "9px 16px", borderRadius: 999, fontSize: 13, fontWeight: 700 }}>
              See All 64 Districts Venues →
            </Link>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: 20 }}>
            {FEATURED_BOGURA_AND_TOP.map((v) => (
              <div key={v.id} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, overflow: "hidden" }}>
                <img src={v.image} alt={v.name} style={{ width: "100%", height: 185, objectFit: "cover", display: "block" }} />
                <div style={{ padding: 16 }}>
                  <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>{v.name}</h3>
                  <p style={{ margin: "5px 0 0", fontSize: 13, color: "#4b5563" }}>{v.district} · {v.type}</p>
                  <p style={{ margin: "10px 0 0", fontSize: 14, fontWeight: 800, color: "#0f3d6e" }}>৳{Number(v.price).toLocaleString()}</p>
                  <Link href={`/bookings?venue=${encodeURIComponent(v.name)}&district=${encodeURIComponent(v.district)}&price=${v.price}`} style={{ display: "inline-block", marginTop: 12, background: "#0f3d6e", color: "#fff", textDecoration: "none", padding: "8px 14px", borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
                    Book Venue
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer style={styles.footer}>
        <div style={{ maxWidth: 1220, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 24 }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: "0.08em" }}>WEDPLAN ♡ ♡</div>
            <p style={{ margin: "8px 0 0", fontSize: 13, color: "#cbd5e1" }}>Wedding &amp; reception planning across all 64 districts of Bangladesh.</p>
          </div>
          <div style={{ display: "grid", gap: 8, fontSize: 13 }}>
            <strong style={{ color: "#fff" }}>Explore</strong>
            <Link href="/venues" style={{ color: "#cbd5e1", textDecoration: "none" }}>Venues (64 Districts)</Link>
            <Link href="/categories" style={{ color: "#cbd5e1", textDecoration: "none" }}>Categories</Link>
            <Link href="/planning-tools" style={{ color: "#cbd5e1", textDecoration: "none" }}>Planning Tools</Link>
          </div>
          <div style={{ display: "grid", gap: 8, fontSize: 13 }}>
            <strong style={{ color: "#fff" }}>Account &amp; Booking</strong>
            <Link href="/signup" style={{ color: "#cbd5e1", textDecoration: "none" }}>Get started (Sign Up)</Link>
            <Link href="/sign-in" style={{ color: "#cbd5e1", textDecoration: "none" }}>Log in &amp; OTP Reset</Link>
            <Link href="/bookings" style={{ color: "#cbd5e1", textDecoration: "none" }}>Bookings &amp; Payments</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}