"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ALL_VENUES, BANGLADESH_DISTRICTS } from "@/data/venues";

const VENUE_TYPES = [
  "All Venue Types",
  "Wedding & Reception Resort",
  "Garden Wedding & Reception",
  "Grand Reception Hall",
  "Luxury Reception & Wedding",
  "Outdoor & Reception Venue",
];

export default function VenuesPage() {
  const [district, setDistrict] = useState("Bogura");
  const [venueType, setVenueType] = useState("All Venue Types");
  const [query, setQuery] = useState("");
  const [allDistrictsMode, setAllDistrictsMode] = useState(false);

  const venues = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = ALL_VENUES.filter((v) => {
      const okDist = allDistrictsMode || !district || v.district === district;
      const okType = venueType === "All Venue Types" || v.type === venueType;
      const okSearch =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.district.toLowerCase().includes(q) ||
        v.type.toLowerCase().includes(q);
      return okDist && okType && okSearch;
    });
    return allDistrictsMode ? list.slice(0, 30) : list;
  }, [district, venueType, query, allDistrictsMode]);

  return (
    <main style={{ minHeight: "100vh", background: "#fffdfb", color: "#1f2937", padding: "32px 20px 64px", fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 24 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 30, fontWeight: 800 }}>Wedding &amp; Reception Venues ({ALL_VENUES.length}+)</h1>
            <p style={{ margin: "6px 0 0", color: "#6b7280", fontSize: 14 }}>All 64 districts of Bangladesh—including Bogura&apos;s Momo Inn, Naz Garden &amp; Korotowa.</p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Link href="/" style={{ padding: "9px 15px", borderRadius: 999, border: "1px solid #d1d5db", textDecoration: "none", color: "#111827", fontWeight: 600, fontSize: 13 }}>Home</Link>
            <Link href="/bookings" style={{ padding: "9px 16px", borderRadius: 999, background: "#0f3d6e", textDecoration: "none", color: "#fff", fontWeight: 700, fontSize: 13 }}>Bookings &amp; Payments</Link>
          </div>
        </div>

        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 14, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 12, marginBottom: 24 }}>
          <select value={district} onChange={(e) => { setDistrict(e.target.value); setAllDistrictsMode(false); }} style={{ padding: 11, borderRadius: 10, border: "1px solid #d1d5db" }}>
            <option value="">All 64 Districts</option>
            {BANGLADESH_DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select value={venueType} onChange={(e) => setVenueType(e.target.value)} style={{ padding: 11, borderRadius: 10, border: "1px solid #d1d5db" }}>
            {VENUE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <input type="text" placeholder="Search Momo Inn, Naz Garden, Korotowa..." value={query} onChange={(e) => setQuery(e.target.value)} style={{ padding: 11, borderRadius: 10, border: "1px solid #d1d5db" }} />
          <button type="button" onClick={() => setAllDistrictsMode((p) => !p)} style={{ padding: 11, borderRadius: 10, border: "1px solid #c7d2fe", background: "#eef2ff", color: "#0f3d6e", fontWeight: 700, cursor: "pointer" }}>
            {allDistrictsMode ? "Single District View" : "Browse Multi-District"}
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: 20 }}>
          {venues.map((v) => (
            <div key={v.id} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <img src={v.image} alt={v.name} style={{ width: "100%", height: 185, objectFit: "cover", display: "block" }} />
                <div style={{ padding: 16 }}>
                  <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>{v.name}</h2>
                  <p style={{ margin: "5px 0 0", fontSize: 13, color: "#4b5563" }}>{v.district} · {v.type}</p>
                  <p style={{ margin: "4px 0 0", fontSize: 12, color: "#6b7280" }}>Capacity: {v.capacity}</p>
                  <p style={{ margin: "10px 0 0", fontSize: 15, fontWeight: 800, color: "#0f3d6e" }}>৳{Number(v.price).toLocaleString()}</p>
                  <Link href={`/bookings?venue=${encodeURIComponent(v.name)}&district=${encodeURIComponent(v.district)}&price=${v.price}`} style={{ display: "inline-block", marginTop: 12, background: "#0f3d6e", color: "#fff", textDecoration: "none", padding: "8px 15px", borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
                    Book This Venue
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}