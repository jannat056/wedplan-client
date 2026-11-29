"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ALL_VENUES, BANGLADESH_DISTRICTS } from "@/data/venues";

const HERO_SHORTCUTS = [
  {
    title: "Venues →",
    desc: "Explore wedding & reception halls across 64 districts.",
    target: "venues-section",
  },
  {
    title: "Planning Tools →",
    desc: "Keep every wedding milestone organized month by month.",
    target: "tools-section",
  },
  {
    title: "Vendor Categories →",
    desc: "Photographers, florists, caterers, beauty & more.",
    target: "circle-categories",
  },
  {
    title: "How It Works →",
    desc: "Start with style, compare details, and request bookings.",
    target: "steps-section",
  },
  {
    title: "Bookings & Payments →",
    desc: "Track venue reservations and confirm your event dates.",
    href: "/bookings",
  },
];

const CIRCLE_CATEGORIES = [
  { label: "Venues", icon: "🏛️", preset: "All Venue Types" },
  { label: "Photographers", icon: "📷", preset: "Luxury Reception & Wedding" },
  { label: "Beauty & Makeup", icon: "💄", preset: "All Venue Types" },
  { label: "Bands & DJs", icon: "🎵", preset: "Grand Reception Hall" },
  { label: "Florists & Decor", icon: "💐", preset: "Garden Wedding & Reception" },
  { label: "Caterers", icon: "🍽️", preset: "Grand Reception Hall" },
  { label: "Planners", icon: "📋", preset: "Wedding & Reception Resort" },
  { label: "Cakes & Desserts", icon: "🎂", preset: "All Venue Types" },
  { label: "Videographers", icon: "🎥", preset: "Luxury Reception & Wedding" },
  { label: "Bar & Beverage", icon: "🥂", preset: "Wedding & Reception Resort" },
  { label: "Bridal Fashion", icon: "👗", preset: "All Venue Types" },
  { label: "Event Extras", icon: "✨", preset: "Outdoor & Reception Venue" },
];

const PLANNING_TOOLS = [
  {
    title: "Checklist →",
    desc: "Keep every wedding & reception detail organized by month.",
    image:
      "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=700&q=80",
  },
  {
    title: "Guest List & RSVPs →",
    desc: "Manage family invites, seating tables, and meal preferences.",
    image:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=700&q=80",
  },
  {
    title: "Wedding Website →",
    desc: "One beautiful link for event schedules, maps, and gift notes.",
    image:
      "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=700&q=80",
  },
  {
    title: "Invites & Paper →",
    desc: "Custom digital and printed wedding cards tailored to your theme.",
    image:
      "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=700&q=80",
  },
];

const VENUE_TYPES = [
  "All Venue Types",
  "Wedding & Reception Resort",
  "Garden Wedding & Reception",
  "Grand Reception Hall",
  "Luxury Reception & Wedding",
  "Outdoor & Reception Venue",
];

const DIFFERENCE_TABS = [
  {
    title: "District-wide venue discovery",
    detail:
      "Compare verified wedding & reception venues across all 64 districts of Bangladesh—from Bogura's Momo Inn, Naz Garden & Korotowa to Dhaka, Sylhet, and Chattogram.",
    badge: "64 Districts Covered",
    metric: "129+ Verified Venues",
  },
  {
    title: "Transparent capacity & pricing",
    detail:
      "Know guest capacities, hall styles, and estimated booking fees upfront before sending your reservation request.",
    badge: "Clear Pricing",
    metric: "৳1,10,000 Starting",
  },
  {
    title: "Smart event date & status tracking",
    detail:
      "Submit booking requests in seconds and keep track of pending and confirmed reception dates in one dashboard.",
    badge: "Instant Request",
    metric: "Real-Time Status",
  },
  {
    title: "Curated resorts, gardens & halls",
    detail:
      "Whether you want an open-air garden holud or an indoor royal banquet reception, filter by the exact vibe you love.",
    badge: "Every Wedding Vibe",
    metric: "5 Venue Styles",
  },
];

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#ffffff",
    color: "#1f2937",
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
  },
  /* Top Zola-style Navbar */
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
  navBtn: {
    background: "none",
    border: "none",
    padding: 0,
    font: "inherit",
    color: "#374151",
    cursor: "pointer",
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
  /* Navy Promo Strip */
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
  promoLink: {
    color: "#ffffff",
    fontWeight: 700,
    textDecoration: "underline",
  },
  /* Hero Banner */
  heroSection: {
    position: "relative",
    minHeight: "460px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    color: "#ffffff",
    padding: "56px 20px",
    backgroundImage:
      "linear-gradient(rgba(12, 26, 44, 0.48), rgba(15, 34, 58, 0.58)), url('https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80')",
    backgroundSize: "cover",
    backgroundPosition: "center",
  },
  heroContent: {
    maxWidth: "760px",
  },
  heroTitle: {
    margin: 0,
    fontSize: "clamp(32px, 5vw, 56px)",
    fontWeight: 800,
    lineHeight: 1.1,
    letterSpacing: "-0.02em",
  },
  heroSub: {
    margin: "16px auto 26px",
    maxWidth: "600px",
    fontSize: "16px",
    lineHeight: 1.6,
    color: "#f3f4f6",
  },
  heroBtns: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "12px",
  },
  heroBtnLight: {
    backgroundColor: "#ffffff",
    color: "#111827",
    textDecoration: "none",
    padding: "12px 24px",
    borderRadius: "999px",
    fontWeight: 700,
    fontSize: "14px",
  },
  heroBtnDark: {
    backgroundColor: "#111827",
    color: "#ffffff",
    textDecoration: "none",
    padding: "12px 24px",
    borderRadius: "999px",
    fontWeight: 700,
    fontSize: "14px",
    border: "1px solid rgba(255,255,255,0.28)",
  },
  /* 5-Card Shortcut Strip */
  shortcutBar: {
    backgroundColor: "#f8fafc",
    borderBottom: "1px solid #e5e7eb",
    padding: "20px 24px",
  },
  shortcutGrid: {
    maxWidth: "1220px",
    margin: "0 auto",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "14px",
  },
  shortcutCard: {
    backgroundColor: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "14px 16px",
    textAlign: "left",
    cursor: "pointer",
    textDecoration: "none",
    color: "#111827",
    display: "block",
  },
  /* Shared Container */
  section: {
    maxWidth: "1220px",
    margin: "0 auto",
    padding: "52px 24px",
  },
  softSection: {
    backgroundColor: "#f8fafc",
    borderTop: "1px solid #e5e7eb",
    borderBottom: "1px solid #e5e7eb",
  },
  h2: {
    margin: "0 0 8px",
    fontSize: "28px",
    fontWeight: 800,
    color: "#111827",
  },
  subText: {
    margin: "0 0 28px",
    fontSize: "14px",
    color: "#6b7280",
  },
  /* Blue Circle Icons Grid */
  circleGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(135px, 1fr))",
    gap: "20px",
    textAlign: "center",
  },
  circleItem: {
    background: "none",
    border: "none",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "10px",
    padding: "8px",
  },
  blueCircle: {
    width: "66px",
    height: "66px",
    borderRadius: "999px",
    backgroundColor: "#0b5ed7",
    color: "#ffffff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "26px",
    boxShadow: "0 8px 18px rgba(11, 94, 215, 0.22)",
  },
  /* Venues Search & Cards */
  filterBar: {
    backgroundColor: "#ffffff",
    border: "1px solid #d1d5db",
    borderRadius: "14px",
    padding: "14px",
    boxShadow: "0 10px 26px rgba(15, 61, 110, 0.06)",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "12px",
    marginBottom: "28px",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px 13px",
    borderRadius: "10px",
    border: "1px solid #d1d5db",
    fontSize: "14px",
    color: "#111827",
    backgroundColor: "#ffffff",
  },
  venuesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
    gap: "22px",
  },
  venueCard: {
    backgroundColor: "#ffffff",
    borderRadius: "14px",
    overflow: "hidden",
    border: "1px solid #e5e7eb",
    boxShadow: "0 6px 18px rgba(15, 61, 110, 0.05)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },
  cardImg: {
    width: "100%",
    height: "190px",
    objectFit: "cover",
    display: "block",
  },
  bookBtn: {
    display: "inline-block",
    marginTop: "12px",
    backgroundColor: "#0f3d6e",
    color: "#ffffff",
    textDecoration: "none",
    padding: "9px 15px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 700,
  },
  /* 4-Column Tools Grid */
  toolsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "20px",
  },
  /* Split Feature Section */
  splitWrap: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "32px",
    alignItems: "center",
  },
  tabBtn: {
    width: "100%",
    textAlign: "left",
    background: "none",
    border: "none",
    borderBottom: "1px solid #e5e7eb",
    padding: "16px 4px",
    cursor: "pointer",
  },
  visualPanel: {
    background: "linear-gradient(135deg, #0a2e54 0%, #1d4ed8 60%, #9d174d 100%)",
    borderRadius: "20px",
    padding: "32px",
    color: "#ffffff",
    boxShadow: "0 18px 36px rgba(10, 46, 84, 0.2)",
  },
  /* 64 Districts Links Grid */
  districtLinksGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
    gap: "10px 18px",
  },
  districtLinkBtn: {
    background: "none",
    border: "none",
    padding: "4px 0",
    textAlign: "left",
    fontSize: "13px",
    color: "#0f3d6e",
    textDecoration: "underline",
    cursor: "pointer",
  },
  /* Dark Navy Footer */
  footer: {
    backgroundColor: "#082544",
    color: "#e5e7eb",
    padding: "52px 24px 32px",
  },
  footerGrid: {
    maxWidth: "1220px",
    margin: "0 auto",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "28px",
  },
};

export default function WedPlanHomePage() {
  const [selectedDistrict, setSelectedDistrict] = useState("Bogura");
  const [selectedType, setSelectedType] = useState("All Venue Types");
  const [searchText, setSearchText] = useState("");
  const [showMultiDistrict, setShowMultiDistrict] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const visibleVenues = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const filtered = ALL_VENUES.filter((v) => {
      const districtMatch =
        showMultiDistrict || !selectedDistrict || v.district === selectedDistrict;
      const typeMatch =
        selectedType === "All Venue Types" || v.type === selectedType;
      const textMatch =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.district.toLowerCase().includes(q) ||
        v.type.toLowerCase().includes(q);
      return districtMatch && typeMatch && textMatch;
    });
    return showMultiDistrict ? filtered.slice(0, 24) : filtered;
  }, [selectedDistrict, selectedType, searchText, showMultiDistrict]);

  return (
    <div style={styles.page}>
      {/* 1. Zola-Style Top Navbar */}
      <header style={styles.mainHeader}>
        <div style={styles.headerInner}>
          <Link href="/" style={styles.brandWrap}>
            <span style={styles.brandText}>WEDPLAN</span>
            <span style={styles.brandHearts}>♡ ♡</span>
          </Link>

          <nav style={styles.navCenter}>
            <button
              type="button"
              onClick={() => scrollToSection("venues-section")}
              style={styles.navBtn}
            >
              Venues
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("circle-categories")}
              style={styles.navBtn}
            >
              Categories
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("tools-section")}
              style={styles.navBtn}
            >
              Planning Tools
            </button>
            <Link href="/bookings" style={styles.navLink}>
              Bookings &amp; Payments
            </Link>
          </nav>

          <div style={styles.rightAuth}>
            <span>
              Already have an account?{" "}
              <Link href="/bookings" style={styles.loginLink}>
                Log in
              </Link>
            </span>
            <Link href="/bookings" style={styles.getStartedBtn}>
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* 2. Dark Navy Promo Strip */}
      <div style={styles.promoStrip}>
        <div style={styles.promoInner}>
          <span style={styles.promoBadge}>Venue Spotlight</span>
          <span>
            Discover wedding &amp; reception venues across all 64 districts of
            Bangladesh
          </span>
          <button
            type="button"
            onClick={() => scrollToSection("venues-section")}
            style={{
              ...styles.promoLink,
              background: "none",
              border: "none",
              cursor: "pointer",
            }}
          >
            Explore venues
          </button>
        </div>
      </div>

      {/* 3. Hero Banner */}
      <section style={styles.heroSection}>
        <div style={styles.heroContent}>
          <h1 style={styles.heroTitle}>Wedding planning starts here</h1>
          <p style={styles.heroSub}>
            From Momo Inn, Naz Garden &amp; Korotowa in Bogura to premier
            reception venues and wedding teams across all 64 districts.
          </p>
          <div style={styles.heroBtns}>
            <button
              type="button"
              onClick={() => scrollToSection("venues-section")}
              style={{ ...styles.heroBtnLight, border: "none", cursor: "pointer" }}
            >
              Let&apos;s do this!
            </button>
            <Link href="/bookings" style={styles.heroBtnDark}>
              Book a Venue
            </Link>
          </div>
        </div>
      </section>

      {/* 4. 5-Item Shortcut Strip */}
      <div style={styles.shortcutBar}>
        <div style={styles.shortcutGrid}>
          {HERO_SHORTCUTS.map((item) =>
            item.href ? (
              <Link key={item.title} href={item.href} style={styles.shortcutCard}>
                <div style={{ fontWeight: 700, fontSize: "15px" }}>{item.title}</div>
                <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#6b7280" }}>
                  {item.desc}
                </p>
              </Link>
            ) : (
              <button
                key={item.title}
                type="button"
                onClick={() => scrollToSection(item.target)}
                style={styles.shortcutCard}
              >
                <div style={{ fontWeight: 700, fontSize: "15px" }}>{item.title}</div>
                <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#6b7280" }}>
                  {item.desc}
                </p>
              </button>
            )
          )}
        </div>
      </div>

      {/* 5. Explore Wedding Vendors by Category (Blue Circle Icons) */}
      <section id="circle-categories" style={styles.section}>
        <h2 style={styles.h2}>Explore wedding vendors by category</h2>
        <p style={styles.subText}>
          Click any category to filter venues and event styles for your celebration.
        </p>
        <div style={styles.circleGrid}>
          {CIRCLE_CATEGORIES.map((cat) => (
            <button
              key={cat.label}
              type="button"
              onClick={() => {
                setSelectedType(cat.preset);
                setShowMultiDistrict(true);
                scrollToSection("venues-section");
              }}
              style={styles.circleItem}
            >
              <span style={styles.blueCircle}>{cat.icon}</span>
              <span style={{ fontSize: "13px", fontWeight: 600, color: "#1f2937" }}>
                {cat.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 6. 64-District Wedding & Reception Venues */}
      <section id="venues-section" style={styles.softSection}>
        <div style={styles.section}>
          <h2 style={styles.h2}>
            Wedding &amp; Reception Venues ({ALL_VENUES.length}+ Listed)
          </h2>
          <p style={styles.subText}>
            Browse venues across all 64 districts of Bangladesh—select a district,
            venue style, or search by name.
          </p>

          <div style={styles.filterBar}>
            <select
              value={selectedDistrict}
              onChange={(e) => {
                setSelectedDistrict(e.target.value);
                setShowMultiDistrict(false);
              }}
              style={styles.input}
            >
              <option value="">All 64 Districts</option>
              {BANGLADESH_DISTRICTS.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>

            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              style={styles.input}
            >
              {VENUE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Search venue (e.g. Momo Inn, Naz Garden, Korotowa)"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={styles.input}
            />

            <button
              type="button"
              onClick={() => setShowMultiDistrict((prev) => !prev)}
              style={{
                ...styles.input,
                backgroundColor: "#eef2ff",
                borderColor: "#c7d2fe",
                color: "#0f3d6e",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {showMultiDistrict ? "District View" : "Multi-District View"}
            </button>
          </div>

          <div style={styles.venuesGrid}>
            {visibleVenues.map((venue) => (
              <div key={venue.id} style={styles.venueCard}>
                <div>
                  <img src={venue.image} alt={venue.name} style={styles.cardImg} />
                  <div style={{ padding: "16px" }}>
                    <h3 style={{ margin: 0, fontSize: "17px", fontWeight: 700 }}>
                      {venue.name}
                    </h3>
                    <p
                      style={{
                        margin: "5px 0 0",
                        fontSize: "13px",
                        color: "#4b5563",
                      }}
                    >
                      {venue.district} · {venue.type}
                    </p>
                    <p
                      style={{
                        margin: "4px 0 0",
                        fontSize: "12px",
                        color: "#6b7280",
                      }}
                    >
                      Capacity: {venue.capacity}
                    </p>
                    <p
                      style={{
                        margin: "10px 0 0",
                        fontSize: "15px",
                        fontWeight: 800,
                        color: "#0f3d6e",
                      }}
                    >
                      ৳{Number(venue.price).toLocaleString()}
                    </p>
                    <Link
                      href={`/bookings?venue=${encodeURIComponent(
                        venue.name
                      )}&district=${encodeURIComponent(venue.district)}&price=${
                        venue.price
                      }`}
                      style={styles.bookBtn}
                    >
                      Request Venue Booking
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Free Wedding Planning Tools (4-Card Row) */}
      <section id="tools-section" style={styles.section}>
        <h2 style={styles.h2}>Free wedding planning tools</h2>
        <p style={styles.subText}>
          Everything you need to organize your guest list, invites, and reception.
        </p>
        <div style={styles.toolsGrid}>
          {PLANNING_TOOLS.map((tool) => (
            <div key={tool.title} style={styles.venueCard}>
              <img src={tool.image} alt={tool.title} style={styles.cardImg} />
              <div style={{ padding: "16px" }}>
                <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700 }}>
                  {tool.title}
                </h3>
                <p style={{ margin: "6px 0 0", fontSize: "13px", color: "#6b7280" }}>
                  {tool.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. 3-Step Guide ("Let's find your wedding team") */}
      <section id="steps-section" style={styles.softSection}>
        <div style={styles.section}>
          <h2 style={{ ...styles.h2, textAlign: "center" }}>
            Let&apos;s find your wedding team
          </h2>
          <p style={{ ...styles.subText, textAlign: "center" }}>
            Three simple steps from venue discovery to booking confirmation.
          </p>
          <div style={styles.venuesGrid}>
            <div style={{ ...styles.venueCard, padding: "24px", textAlign: "center" }}>
              <div style={{ fontSize: "34px", marginBottom: "10px" }}>🎨</div>
              <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
                Start with style
              </h3>
              <p style={{ margin: "8px 0 0", fontSize: "13px", color: "#6b7280" }}>
                Filter resorts, garden lawns, and grand reception halls across all
                64 districts.
              </p>
            </div>
            <div style={{ ...styles.venueCard, padding: "24px", textAlign: "center" }}>
              <div style={{ fontSize: "34px", marginBottom: "10px" }}>🔍</div>
              <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
                Dig into the details
              </h3>
              <p style={{ margin: "8px 0 0", fontSize: "13px", color: "#6b7280" }}>
                Compare guest capacities, packages, and locations to shortlist your
                favorites.
              </p>
            </div>
            <div style={{ ...styles.venueCard, padding: "24px", textAlign: "center" }}>
              <div style={{ fontSize: "34px", marginBottom: "10px" }}>💬</div>
              <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 700 }}>
                Get in touch
              </h3>
              <p style={{ margin: "8px 0 0", fontSize: "13px", color: "#6b7280" }}>
                Submit your event date and reception notes directly to reserve your
                venue.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Split Showcase ("The WedPlan difference is in the details") */}
      <section style={styles.section}>
        <div style={styles.splitWrap}>
          <div>
            <h2 style={styles.h2}>The WedPlan difference is in the details</h2>
            <p style={styles.subText}>
              Click each highlight to see how WedPlan simplifies your wedding &amp;
              reception planning.
            </p>
            {DIFFERENCE_TABS.map((tab, idx) => (
              <button
                key={tab.title}
                type="button"
                onClick={() => setActiveTab(idx)}
                style={styles.tabBtn}
              >
                <div
                  style={{
                    fontSize: "16px",
                    fontWeight: 700,
                    color: activeTab === idx ? "#0f3d6e" : "#374151",
                  }}
                >
                  {tab.title} →
                </div>
                {activeTab === idx && (
                  <p style={{ margin: "8px 0 0", fontSize: "13px", color: "#4b5563" }}>
                    {tab.detail}
                  </p>
                )}
              </button>
            ))}
          </div>

          <div style={styles.visualPanel}>
            <span
              style={{
                display: "inline-block",
                backgroundColor: "rgba(255,255,255,0.18)",
                padding: "5px 12px",
                borderRadius: "999px",
                fontSize: "12px",
                fontWeight: 700,
              }}
            >
              {DIFFERENCE_TABS[activeTab].badge}
            </span>
            <h3 style={{ margin: "16px 0 8px", fontSize: "30px", fontWeight: 800 }}>
              {DIFFERENCE_TABS[activeTab].metric}
            </h3>
            <p style={{ margin: 0, fontSize: "14px", lineHeight: 1.6, color: "#e5e7eb" }}>
              {DIFFERENCE_TABS[activeTab].detail}
            </p>
            <div style={{ marginTop: "22px" }}>
              <Link href="/bookings" style={styles.heroBtnLight}>
                Start Booking Request
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Browse Reception Venues by All 64 Districts */}
      <section style={styles.softSection}>
        <div style={styles.section}>
          <h2 style={styles.h2}>
            Reception venues: Browse All 64 Districts of Bangladesh
          </h2>
          <p style={styles.subText}>
            Click any district below to immediately view its wedding &amp; reception
            venues.
          </p>
          <div style={styles.districtLinksGrid}>
            {BANGLADESH_DISTRICTS.map((dist) => (
              <button
                key={dist}
                type="button"
                onClick={() => {
                  setSelectedDistrict(dist);
                  setShowMultiDistrict(false);
                  scrollToSection("venues-section");
                }}
                style={styles.districtLinkBtn}
              >
                {dist} Reception venues
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Dark Navy Multi-Column Footer */}
      <footer style={styles.footer}>
        <div style={styles.footerGrid}>
          <div>
            <div style={{ fontSize: "22px", fontWeight: 900, letterSpacing: "0.08em" }}>
              WEDPLAN ♡ ♡
            </div>
            <p style={{ margin: "10px 0 16px", fontSize: "13px", color: "#cbd5e1" }}>
              For all the days along the way—discover wedding &amp; reception venues
              across all 64 districts of Bangladesh.
            </p>
            <Link href="/bookings" style={styles.getStartedBtn}>
              Get started
            </Link>
          </div>

          <div>
            <div style={{ fontWeight: 700, fontSize: "13px", marginBottom: "10px" }}>
              PLANNING &amp; VENUES
            </div>
            <div style={{ display: "grid", gap: "8px", fontSize: "13px", color: "#cbd5e1" }}>
              <span>Wedding Venues (64 Districts)</span>
              <span>Reception Halls &amp; Resorts</span>
              <span>Wedding Checklist</span>
              <span>Guest List &amp; RSVPs</span>
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 700, fontSize: "13px", marginBottom: "10px" }}>
              POPULAR HUBS
            </div>
            <div style={{ display: "grid", gap: "8px", fontSize: "13px", color: "#cbd5e1" }}>
              <span>Bogura (Momo Inn, Naz Garden, Korotowa)</span>
              <span>Dhaka Reception Venues</span>
              <span>Chattogram Venues</span>
              <span>Sylhet &amp; Rajshahi Venues</span>
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 700, fontSize: "13px", marginBottom: "10px" }}>
              ADVICE &amp; SUPPORT
            </div>
            <div style={{ display: "grid", gap: "8px", fontSize: "13px", color: "#cbd5e1" }}>
              <Link href="/bookings" style={{ color: "#cbd5e1", textDecoration: "none" }}>
                Manage Bookings →
              </Link>
              <span>Vendor Registration</span>
              <span>Help Center &amp; FAQs</span>
              <span>Contact Us</span>
            </div>
          </div>
        </div>

        <div
          style={{
            maxWidth: "1220px",
            margin: "32px auto 0",
            paddingTop: "18px",
            borderTop: "1px solid rgba(255,255,255,0.14)",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: "12px",
            fontSize: "12px",
            color: "#94a3b8",
          }}
        >
          <span>Privacy Policy · Terms of Use · Accessibility</span>
          <span>© 2026 WedPlan. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}