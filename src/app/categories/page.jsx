"use client";

import { useState } from "react";
import Link from "next/link";

const CATEGORY_DETAILS = [
  {
    name: "Wedding Venues",
    summary: "Banquet halls, garden lawns, resorts, and reception conventions across all 64 districts.",
    highlights: ["Capacity 300 to 2,500+ guests", "Wedding & Reception packages", "Parking, stage & lighting options"],
    startingFrom: "৳1,10,000",
    image: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Photography & Videography",
    summary: "Holud, wedding, and reception candid photography, drone coverage, and highlight films.",
    highlights: ["Multi-day event coverage", "Edited high-res gallery & albums", "Cinematic teaser & full film"],
    startingFrom: "৳35,000",
    image: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Decoration & Florist",
    summary: "Floral stage setups, entrance gates, reception backdrops, and warm ambient lighting.",
    highlights: ["Fresh flowers & custom themes", "Holud & reception stage design", "Lighting & walkway styling"],
    startingFrom: "৳45,000",
    image: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Catering Services",
    summary: "Traditional Bangladeshi wedding feasts, kacchi/polao menus, live stations, and desserts.",
    highlights: ["Per-plate & bulk packages", "Hygienic live cooking stations", "Custom menu tasting"],
    startingFrom: "৳850 / guest",
    image: "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Makeup & Styling",
    summary: "Bridal makeup, hair styling, saree/lehenga draping, and groom/family grooming.",
    highlights: ["HD & airbrush bridal looks", "On-location venue service", "Holud, wedding & reception looks"],
    startingFrom: "৳18,000",
    image: "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Wedding Fashion",
    summary: "Bridal lehengas, sarees, sherwanis, panjabis, jewelry sets, and rings.",
    highlights: ["Custom fitting & tailoring", "Coordinated couple outfits", "Rental & purchase options"],
    startingFrom: "৳25,000",
    image: "https://images.unsplash.com/photo-1594552072238-b8a33785b261?auto=format&fit=crop&w=800&q=80",
  },
];

export default function CategoriesPage() {
  const [activeName, setActiveName] = useState("All");

  const visible =
    activeName === "All"
      ? CATEGORY_DETAILS
      : CATEGORY_DETAILS.filter((c) => c.name === activeName);

  return (
    <main style={{ minHeight: "100vh", background: "#fffdfb", color: "#1f2937", padding: "32px 20px 64px", fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 20 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 30, fontWeight: 800 }}>Wedding Categories &amp; Details</h1>
            <p style={{ margin: "6px 0 0", color: "#6b7280", fontSize: 14 }}>Detailed overview of every wedding &amp; reception category on WedPlan.</p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Link href="/" style={{ padding: "9px 15px", borderRadius: 999, border: "1px solid #d1d5db", textDecoration: "none", color: "#111827", fontWeight: 600, fontSize: 13 }}>Home</Link>
            <Link href="/venues" style={{ padding: "9px 16px", borderRadius: 999, background: "#0f3d6e", textDecoration: "none", color: "#fff", fontWeight: 700, fontSize: 13 }}>Explore Venues</Link>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 24 }}>
          {["All", ...CATEGORY_DETAILS.map((c) => c.name)].map((tab) => (
            <button key={tab} type="button" onClick={() => setActiveName(tab)} style={{ padding: "8px 14px", borderRadius: 999, border: "1px solid #d1d5db", background: activeName === tab ? "#0f3d6e" : "#fff", color: activeName === tab ? "#fff" : "#1f2937", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
              {tab}
            </button>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))", gap: 22 }}>
          {visible.map((cat) => (
            <div key={cat.name} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, overflow: "hidden" }}>
              <img src={cat.image} alt={cat.name} style={{ width: "100%", height: 190, objectFit: "cover", display: "block" }} />
              <div style={{ padding: 18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                  <h2 style={{ margin: 0, fontSize: 19, fontWeight: 800 }}>{cat.name}</h2>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "#0f3d6e" }}>From {cat.startingFrom}</span>
                </div>
                <p style={{ margin: "8px 0 12px", fontSize: 13, color: "#4b5563", lineHeight: 1.5 }}>{cat.summary}</p>
                <ul style={{ margin: "0 0 14px", paddingLeft: 18, fontSize: 13, color: "#374151" }}>
                  {cat.highlights.map((h) => <li key={h} style={{ marginBottom: 4 }}>{h}</li>)}
                </ul>
                <Link href="/venues" style={{ display: "inline-block", background: "#0f3d6e", color: "#fff", textDecoration: "none", padding: "8px 15px", borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
                  View Venues &amp; Options →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}