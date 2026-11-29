"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

const CATEGORIES = [
  {
    name: "Wedding Venues",
    subtitle: "Reception halls, banquet & garden venues",
    image:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Photography & Videography",
    subtitle: "Candid stories, holud & cinematic films",
    image:
      "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Decoration & Florist",
    subtitle: "Stage, floral mandap & lighting design",
    image:
      "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Catering Services",
    subtitle: "Traditional feast, live stations & desserts",
    image:
      "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Makeup & Styling",
    subtitle: "Bridal glow, hair styling & party makeup",
    image:
      "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Wedding Fashion",
    subtitle: "Bridal lehengas, sherwanis, jewelry & rings",
    image:
      "https://images.unsplash.com/photo-1594552072238-b8a33785b261?auto=format&fit=crop&w=800&q=80",
  },
];

const EXTRA_OPTIONS = [
  {
    title: "Cakes & Desserts",
    image:
      "https://images.unsplash.com/photo-1535254973040-607b474cb50d?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "Music & DJs",
    image:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "Wedding Planners",
    image:
      "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "Invitations & Cards",
    image:
      "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=600&q=80",
  },
];

const FALLBACK_SERVICES = [
  {
    _id: "demo-venue-1",
    serviceName: "Royal Garden Banquet & Lawn",
    category: "Wedding Venues",
    location: "Gulshan, Dhaka",
    price: 185000,
    vendorName: "Noor Heritage Venues",
    image:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80",
  },
  {
    _id: "demo-photo-2",
    serviceName: "Golden Hour Bridal & Holud Team",
    category: "Photography & Videography",
    location: "Banani, Dhaka",
    price: 65000,
    vendorName: "Lens & Vow Studio",
    image:
      "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80",
  },
  {
    _id: "demo-decor-3",
    serviceName: "Marigold & Rose Stage Styling",
    category: "Decoration & Florist",
    location: "Uttara, Dhaka",
    price: 92000,
    vendorName: "PetalCraft Events",
    image:
      "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=800&q=80",
  },
];

const styles = {
  page: {
    minHeight: "100vh",
    backgroundColor: "#fffdfb",
    color: "#241b22",
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
  },
  topbar: {
    position: "sticky",
    top: 0,
    zIndex: 20,
    backgroundColor: "rgba(255, 253, 251, 0.96)",
    backdropFilter: "blur(8px)",
    borderBottom: "1px solid #f0e3e7",
    padding: "14px 24px",
  },
  topbarInner: {
    maxWidth: "1180px",
    margin: "0 auto",
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "16px",
  },
  brand: {
    fontSize: "26px",
    fontWeight: 800,
    letterSpacing: "-0.03em",
    color: "#3c152b",
    textDecoration: "none",
  },
  navLinks: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "18px",
    fontSize: "14px",
    fontWeight: 500,
    color: "#4d3642",
  },
  navLink: {
    color: "#4d3642",
    textDecoration: "none",
  },
  pillOutline: {
    padding: "8px 15px",
    borderRadius: "999px",
    border: "1px solid #e3cbd3",
    color: "#3c152b",
    textDecoration: "none",
    fontWeight: 600,
    fontSize: "13px",
  },
  pillSolid: {
    padding: "8px 16px",
    borderRadius: "999px",
    backgroundColor: "#e64980",
    color: "#ffffff",
    textDecoration: "none",
    fontWeight: 600,
    fontSize: "13px",
  },
  heroSection: {
    position: "relative",
    minHeight: "460px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    color: "#ffffff",
    padding: "48px 20px",
    backgroundImage:
      "linear-gradient(rgba(28, 12, 22, 0.48), rgba(28, 12, 22, 0.56)), url('https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80')",
    backgroundSize: "cover",
    backgroundPosition: "center",
  },
  heroContent: {
    maxWidth: "740px",
  },
  heroTitle: {
    margin: 0,
    fontSize: "clamp(32px, 5vw, 54px)",
    fontWeight: 800,
    lineHeight: 1.12,
    textShadow: "0 4px 20px rgba(0, 0, 0, 0.35)",
  },
  heroSub: {
    margin: "14px auto 24px",
    maxWidth: "560px",
    fontSize: "16px",
    lineHeight: 1.6,
    color: "#fff4f7",
  },
  heroCta: {
    display: "inline-block",
    backgroundColor: "#e64980",
    color: "#ffffff",
    textDecoration: "none",
    padding: "13px 26px",
    borderRadius: "999px",
    fontWeight: 700,
    fontSize: "14px",
    boxShadow: "0 10px 24px rgba(230, 73, 128, 0.38)",
  },
  section: {
    maxWidth: "1180px",
    margin: "0 auto",
    padding: "44px 24px",
  },
  sectionSoftBg: {
    backgroundColor: "#fdf3f6",
    borderTop: "1px solid #f7e3ea",
    borderBottom: "1px solid #f7e3ea",
  },
  sectionHeading: {
    margin: "0 0 8px",
    fontSize: "28px",
    fontWeight: 800,
    color: "#241b22",
    textAlign: "center",
  },
  sectionSub: {
    margin: "0 auto 28px",
    maxWidth: "620px",
    fontSize: "14px",
    color: "#6a525e",
    textAlign: "center",
  },
  searchBox: {
    maxWidth: "760px",
    margin: "0 auto 28px",
    backgroundColor: "#ffffff",
    border: "1px solid #edd8e0",
    borderRadius: "16px",
    padding: "14px",
    boxShadow: "0 10px 28px rgba(60, 21, 43, 0.06)",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "12px",
    alignItems: "center",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "11px 14px",
    borderRadius: "10px",
    border: "1px solid #e2cbd3",
    fontSize: "14px",
    color: "#241b22",
    backgroundColor: "#fffdfd",
  },
  searchBtn: {
    backgroundColor: "#e64980",
    color: "#ffffff",
    border: "none",
    borderRadius: "10px",
    padding: "11px 18px",
    fontWeight: 700,
    fontSize: "14px",
    cursor: "pointer",
  },
  grid3: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "20px",
  },
  grid4: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "18px",
  },
  photoCard: {
    backgroundColor: "#ffffff",
    borderRadius: "14px",
    overflow: "hidden",
    border: "1px solid #f0e1e6",
    boxShadow: "0 8px 20px rgba(36, 27, 34, 0.05)",
  },
  cardImg: {
    width: "100%",
    height: "185px",
    objectFit: "cover",
    display: "block",
  },
  cardBody: {
    padding: "14px 16px",
  },
  cardTitle: {
    margin: 0,
    fontSize: "16px",
    fontWeight: 700,
    color: "#241b22",
  },
  cardMeta: {
    margin: "5px 0 0",
    fontSize: "13px",
    color: "#6f5662",
  },
  seeAllWrap: {
    textAlign: "center",
    marginTop: "26px",
  },
  seeAllBtn: {
    display: "inline-block",
    padding: "10px 22px",
    borderRadius: "999px",
    border: "1px solid #d5b6c2",
    color: "#3c152b",
    textDecoration: "none",
    fontWeight: 600,
    fontSize: "13px",
    backgroundColor: "#ffffff",
  },
  footer: {
    backgroundColor: "#241520",
    color: "#f6e7ed",
    padding: "36px 24px",
    marginTop: "24px",
  },
};

export default function WedPlanHomePage() {
  const [selectedCategory, setSelectedCategory] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [services, setServices] = useState(FALLBACK_SERVICES);

  useEffect(() => {
    let active = true;
    async function loadFeaturedServices() {
      try {
        const res = await apiRequest("/api/services");
        if (active && Array.isArray(res.services) && res.services.length > 0) {
          setServices(res.services.slice(0, 6));
        }
      } catch {
        // Keep curated showcase cards when backend has no public seed yet
      }
    }
    loadFeaturedServices();
    return () => {
      active = false;
    };
  }, []);

  const filteredCategories = CATEGORIES.filter((cat) =>
    selectedCategory ? cat.name === selectedCategory : true
  );

  return (
    <div style={styles.page}>
      <header style={styles.topbar}>
        <div style={styles.topbarInner}>
          <Link href="/" style={styles.brand}>
            wedplan
          </Link>
          <nav style={styles.navLinks}>
            <a href="#categories" style={styles.navLink}>
              Venues & Vendors
            </a>
            <a href="#featured" style={styles.navLink}>
              Featured Services
            </a>
            <a href="#why-wedplan" style={styles.navLink}>
              Why WedPlan
            </a>
            <Link href="/bookings" style={styles.navLink}>
              Bookings & Payments
            </Link>
          </nav>
          <div style={{ display: "flex", gap: "10px" }}>
            <Link href="/bookings" style={styles.pillOutline}>
              My Bookings
            </Link>
            <Link href="/bookings" style={styles.pillSolid}>
              Plan Your Wedding
            </Link>
          </div>
        </div>
      </header>

      <section style={styles.heroSection}>
        <div style={styles.heroContent}>
          <h1 style={styles.heroTitle}>Your wedding team &amp; everything in between</h1>
          <p style={styles.heroSub}>
            Discover wedding venues, photographers, decorators, caterers, and bridal
            stylists across Bangladesh—all in one place.
          </p>
          <a href="#categories" style={styles.heroCta}>
            Explore Wedding Services
          </a>
        </div>
      </section>

      <section id="categories" style={styles.section}>
        <h2 style={styles.sectionHeading}>Build your wedding team</h2>
        <p style={styles.sectionSub}>
          Browse venues and trusted wedding vendors by category and city.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
          }}
          style={styles.searchBox}
        >
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            style={styles.input}
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Location (e.g. Dhaka, Bogura, Chattogram)"
            value={locationQuery}
            onChange={(e) => setLocationQuery(e.target.value)}
            style={styles.input}
          />

          <button type="submit" style={styles.searchBtn}>
            Search
          </button>
        </form>

        <div style={styles.grid3}>
          {filteredCategories.map((cat) => (
            <div key={cat.name} style={styles.photoCard}>
              <img src={cat.image} alt={cat.name} style={styles.cardImg} />
              <div style={styles.cardBody}>
                <h3 style={styles.cardTitle}>{cat.name}</h3>
                <p style={styles.cardMeta}>{cat.subtitle}</p>
              </div>
            </div>
          ))}
        </div>

        <div style={styles.seeAllWrap}>
          <Link href="/bookings" style={styles.seeAllBtn}>
            See all categories &amp; book
          </Link>
        </div>
      </section>

      <section style={styles.sectionSoftBg}>
        <div style={styles.section}>
          <h2 style={styles.sectionHeading}>More wedding essentials</h2>
          <p style={styles.sectionSub}>
            Cakes, music, planners, and invitation ideas to complete your celebration.
          </p>
          <div style={styles.grid4}>
            {EXTRA_OPTIONS.map((item) => (
              <div key={item.title} style={styles.photoCard}>
                <img
                  src={item.image}
                  alt={item.title}
                  style={{ ...styles.cardImg, height: "150px" }}
                />
                <div style={styles.cardBody}>
                  <h3 style={styles.cardTitle}>{item.title}</h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="featured" style={styles.section}>
        <h2 style={styles.sectionHeading}>Featured venues &amp; services</h2>
        <p style={styles.sectionSub}>
          Popular packages ready for booking requests and status tracking.
        </p>

        <div style={styles.grid3}>
          {services.map((srv) => (
            <div key={srv._id} style={styles.photoCard}>
              <img
                src={
                  (srv.images && srv.images[0]) ||
                  srv.image ||
                  FALLBACK_SERVICES[0].image
                }
                alt={srv.serviceName}
                style={styles.cardImg}
              />
              <div style={styles.cardBody}>
                <h3 style={styles.cardTitle}>{srv.serviceName}</h3>
                <p style={styles.cardMeta}>
                  {srv.category} · {srv.location}
                </p>
                <p
                  style={{
                    margin: "10px 0 0",
                    fontSize: "14px",
                    fontWeight: 700,
                    color: "#3c152b",
                  }}
                >
                  ৳{Number(srv.price || 0).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="why-wedplan" style={styles.sectionSoftBg}>
        <div style={styles.section}>
          <h2 style={styles.sectionHeading}>Why choose WedPlan?</h2>
          <p style={styles.sectionSub}>
            Designed to keep every wedding detail organized from first inquiry to big day.
          </p>
          <div style={styles.grid3}>
            <div style={styles.photoCard}>
              <div style={styles.cardBody}>
                <h3 style={styles.cardTitle}>1. Start with style &amp; budget</h3>
                <p style={styles.cardMeta}>
                  Compare venues, decor themes, and packages suited to your event scale.
                </p>
              </div>
            </div>
            <div style={styles.photoCard}>
              <div style={styles.cardBody}>
                <h3 style={styles.cardTitle}>2. Shortlist &amp; request bookings</h3>
                <p style={styles.cardMeta}>
                  Send booking requests with event date and notes, and track live status.
                </p>
              </div>
            </div>
            <div style={styles.photoCard}>
              <div style={styles.cardBody}>
                <h3 style={styles.cardTitle}>3. Role-based vendor &amp; admin flow</h3>
                <p style={styles.cardMeta}>
                  Vendors manage services and requests while admins oversee platform quality.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer style={styles.footer}>
        <div
          style={{
            maxWidth: "1180px",
            margin: "0 auto",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: "16px",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontSize: "20px", fontWeight: 800 }}>wedplan</div>
            <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#d6bcc7" }}>
              Wedding Venues, Vendors &amp; Planning Marketplace
            </p>
          </div>
          <div style={{ fontSize: "13px", color: "#d6bcc7" }}>
            © 2026 WedPlan. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}