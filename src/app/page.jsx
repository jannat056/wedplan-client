"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ALL_VENUES, BANGLADESH_DISTRICTS } from "@/data/venues";

const CATEGORIES = [
  {
    name: "Wedding Venues",
    subtitle: "Reception halls, banquet & garden venues across 64 districts",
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
    minHeight: "430px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    color: "#ffffff",
    padding: "48px 20px",
    backgroundImage:
      "linear-gradient(rgba(28, 12, 22, 0.5), rgba(28, 12, 22, 0.58)), url('https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1600&q=80')",
    backgroundSize: "cover",
    backgroundPosition: "center",
  },
  heroContent: {
    maxWidth: "760px",
  },
  heroTitle: {
    margin: 0,
    fontSize: "clamp(30px, 5vw, 52px)",
    fontWeight: 800,
    lineHeight: 1.12,
  },
  heroSub: {
    margin: "14px auto 24px",
    maxWidth: "600px",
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
    margin: "0 auto 24px",
    maxWidth: "660px",
    fontSize: "14px",
    color: "#6a525e",
    textAlign: "center",
  },
  filterBar: {
    maxWidth: "820px",
    margin: "0 auto 28px",
    backgroundColor: "#ffffff",
    border: "1px solid #edd8e0",
    borderRadius: "16px",
    padding: "14px",
    boxShadow: "0 10px 28px rgba(60, 21, 43, 0.06)",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "12px",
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
  grid3: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
    gap: "20px",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: "14px",
    overflow: "hidden",
    border: "1px solid #f0e1e6",
    boxShadow: "0 8px 20px rgba(36, 27, 34, 0.05)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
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
  bookBtn: {
    display: "inline-block",
    marginTop: "12px",
    backgroundColor: "#3c152b",
    color: "#ffffff",
    textDecoration: "none",
    padding: "8px 14px",
    borderRadius: "9px",
    fontSize: "12px",
    fontWeight: 600,
  },
};

export default function WedPlanHomePage() {
  const [selectedDistrict, setSelectedDistrict] = useState("Bogura");
  const [searchText, setSearchText] = useState("");
  const [showAllVenues, setShowAllVenues] = useState(false);

  const visibleVenues = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const filtered = ALL_VENUES.filter((v) => {
      const districtMatch =
        showAllVenues || !selectedDistrict || v.district === selectedDistrict;
      const textMatch =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.district.toLowerCase().includes(q) ||
        v.type.toLowerCase().includes(q);
      return districtMatch && textMatch;
    });
    return showAllVenues ? filtered.slice(0, 24) : filtered;
  }, [selectedDistrict, searchText, showAllVenues]);

  return (
    <div style={styles.page}>
      <header style={styles.topbar}>
        <div style={styles.topbarInner}>
          <Link href="/" style={styles.brand}>
            wedplan
          </Link>
          <nav style={styles.navLinks}>
            <a href="#venues-64" style={styles.navLink}>
              64 Districts Venues ({ALL_VENUES.length})
            </a>
            <a href="#categories" style={styles.navLink}>
              Categories
            </a>
            <Link href="/bookings" style={styles.navLink}>
              Bookings &amp; Payments
            </Link>
          </nav>
          <div style={{ display: "flex", gap: "10px" }}>
            <Link href="/bookings" style={styles.pillOutline}>
              Bookings
            </Link>
            <Link href="/bookings" style={styles.pillSolid}>
              Book Venue
            </Link>
          </div>
        </div>
      </header>

      <section style={styles.heroSection}>
        <div style={styles.heroContent}>
          <h1 style={styles.heroTitle}>
            Wedding &amp; Reception Venues Across All 64 Districts
          </h1>
          <p style={styles.heroSub}>
            From Momo Inn, Naz Garden &amp; Korotowa in Bogura to top halls in Dhaka,
            Chattogram, Sylhet, Rajshahi, and every district of Bangladesh.
          </p>
          <a href="#venues-64" style={styles.heroCta}>
            Explore Venues by District
          </a>
        </div>
      </section>

      <section id="venues-64" style={styles.section}>
        <h2 style={styles.sectionHeading}>
          Wedding &amp; Reception Venues ({ALL_VENUES.length}+ Listed)
        </h2>
        <p style={styles.sectionSub}>
          Select any of Bangladesh&apos;s 64 districts to see curated wedding &amp;
          reception venues, or search by venue name.
        </p>

        <div style={styles.filterBar}>
          <select
            value={selectedDistrict}
            onChange={(e) => {
              setSelectedDistrict(e.target.value);
              setShowAllVenues(false);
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

          <input
            type="text"
            placeholder="Search venue (e.g. Momo Inn, Naz Garden, Korotowa)"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={styles.input}
          />

          <button
            type="button"
            onClick={() => setShowAllVenues((prev) => !prev)}
            style={{
              ...styles.input,
              backgroundColor: "#fdf3f6",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {showAllVenues ? "Filter by District" : "Show Multi-District Sample"}
          </button>
        </div>

        <div style={styles.grid3}>
          {visibleVenues.map((venue) => (
            <div key={venue.id} style={styles.card}>
              <div>
                <img src={venue.image} alt={venue.name} style={styles.cardImg} />
                <div style={styles.cardBody}>
                  <h3 style={styles.cardTitle}>{venue.name}</h3>
                  <p style={styles.cardMeta}>
                    {venue.district} · {venue.type}
                  </p>
                  <p style={styles.cardMeta}>Capacity: {venue.capacity}</p>
                  <p
                    style={{
                      margin: "10px 0 0",
                      fontSize: "14px",
                      fontWeight: 700,
                      color: "#3c152b",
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
                    Request Booking
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="categories" style={styles.sectionSoftBg}>
        <div style={styles.section}>
          <h2 style={styles.sectionHeading}>Wedding Service Categories</h2>
          <p style={styles.sectionSub}>
            Complete your wedding &amp; reception plan with trusted vendors.
          </p>
          <div style={styles.grid3}>
            {CATEGORIES.map((cat) => (
              <div key={cat.name} style={styles.card}>
                <img src={cat.image} alt={cat.name} style={styles.cardImg} />
                <div style={styles.cardBody}>
                  <h3 style={styles.cardTitle}>{cat.name}</h3>
                  <p style={styles.cardMeta}>{cat.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}