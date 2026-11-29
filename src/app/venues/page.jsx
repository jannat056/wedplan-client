"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

const DISTRICTS_64 = [
  "Bagerhat",
  "Bandarban",
  "Barguna",
  "Barishal",
  "Bhola",
  "Bogura",
  "Brahmanbaria",
  "Chandpur",
  "Chapainawabganj",
  "Chattogram",
  "Chuadanga",
  "Cox's Bazar",
  "Cumilla",
  "Dhaka",
  "Dinajpur",
  "Faridpur",
  "Feni",
  "Gaibandha",
  "Gazipur",
  "Gopalganj",
  "Habiganj",
  "Joypurhat",
  "Jamalpur",
  "Jashore",
  "Jhalokati",
  "Jhenaidah",
  "Khagrachari",
  "Khulna",
  "Kishoreganj",
  "Kurigram",
  "Kushtia",
  "Lakshmipur",
  "Lalmonirhat",
  "Madaripur",
  "Magura",
  "Manikganj",
  "Meherpur",
  "Moulvibazar",
  "Munshiganj",
  "Mymensingh",
  "Naogaon",
  "Narail",
  "Narayanganj",
  "Narsingdi",
  "Natore",
  "Netrokona",
  "Nilphamari",
  "Noakhali",
  "Pabna",
  "Panchagarh",
  "Patuakhali",
  "Pirojpur",
  "Rajbari",
  "Rajshahi",
  "Rangamati",
  "Rangpur",
  "Satkhira",
  "Shariatpur",
  "Sherpur",
  "Sirajganj",
  "Sunamganj",
  "Sylhet",
  "Tangail",
  "Thakurgaon",
];

const VENUE_TYPES = [
  "All Venue Types",
  "Wedding & Reception Resort",
  "Garden Wedding & Reception",
  "Grand Reception Hall",
  "Luxury Reception & Wedding",
  "Outdoor & Reception Venue",
];

const TYPE_CONFIG = [
  {
    type: "Wedding & Reception Resort",
    suffix: "Resort & Wedding Retreat",
    capacity: "700–1500 Guests",
    basePrice: 210000,
    image:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80",
  },
  {
    type: "Garden Wedding & Reception",
    suffix: "Garden Banquet & Lawn",
    capacity: "500–950 Guests",
    basePrice: 145000,
    image:
      "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80",
  },
  {
    type: "Grand Reception Hall",
    suffix: "Grand Convention & Reception Hall",
    capacity: "650–1400 Guests",
    basePrice: 175000,
    image:
      "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80",
  },
  {
    type: "Luxury Reception & Wedding",
    suffix: "Royal Ballroom & Heritage Suite",
    capacity: "600–1200 Guests",
    basePrice: 295000,
    image:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
  },
  {
    type: "Outdoor & Reception Venue",
    suffix: "Open-Air Courtyard & Reception Lawn",
    capacity: "450–1000 Guests",
    basePrice: 135000,
    image:
      "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=900&q=80",
  },
];

const LANDMARK_NAMES = {
  Bogura: {
    "Wedding & Reception Resort": "Momo Inn Park & Resort",
    "Garden Wedding & Reception": "Naz Garden Banquet & Lawn",
    "Grand Reception Hall": "Korotowa Convention & Heritage Hall",
  },
  Dhaka: {
    "Luxury Reception & Wedding": "Radisson Blu Water Garden Grand Ballroom",
    "Grand Reception Hall": "International Convention City Bashundhara (ICCB)",
    "Garden Wedding & Reception": "Sena Malancha Banquet & Garden",
    "Wedding & Reception Resort": "Purbachal Green Valley Resort",
    "Outdoor & Reception Venue": "Gulshan Lakeview Open Courtyard",
  },
  Chattogram: {
    "Luxury Reception & Wedding": "Radisson Blu Chattogram Bay View",
    "Grand Reception Hall": "The Peninsula Chittagong Banquet",
    "Garden Wedding & Reception": "Karnaphuli Garden & Convention",
  },
  Sylhet: {
    "Wedding & Reception Resort": "Grand Palace Hotel & Resort",
    "Grand Reception Hall": "Rose View Banquet & Convention",
    "Garden Wedding & Reception": "Surma Valley Garden Lawn",
  },
  Rajshahi: {
    "Grand Reception Hall": "Grand River View Hotel & Banquet",
    "Garden Wedding & Reception": "Padma Garden & Resort",
    "Wedding & Reception Resort": "Silk City Convention Center",
  },
};
const VENUES_64_DISTRICTS = DISTRICTS_64.flatMap((district, dIdx) =>
  TYPE_CONFIG.map((cfg, tIdx) => {
    const customTitle = LANDMARK_NAMES[district]?.[cfg.type];
    const slug = `${district}-${cfg.type}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");

    return {
      id: `${slug}-${tIdx + 1}`,
      name: customTitle || `${district} ${cfg.suffix}`,
      district,
      type: cfg.type,
      capacity: cfg.capacity,
      price: cfg.basePrice + ((dIdx + tIdx) % 5) * 15000,
      image: cfg.image,
    };
  })
);

export default function VenuesPage() {
  const [selectedDistrict, setSelectedDistrict] = useState("Bogura");
  const [selectedType, setSelectedType] = useState("All Venue Types");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAllDistricts, setShowAllDistricts] = useState(false);

  const filteredVenues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return VENUES_64_DISTRICTS.filter((venue) => {
      const matchesDistrict =
        showAllDistricts || !selectedDistrict || venue.district === selectedDistrict;
      const matchesType =
        selectedType === "All Venue Types" || venue.type === selectedType;
      const matchesQuery =
        !q ||
        venue.name.toLowerCase().includes(q) ||
        venue.district.toLowerCase().includes(q) ||
        venue.type.toLowerCase().includes(q);

      return matchesDistrict && matchesType && matchesQuery;
    });
  }, [selectedDistrict, selectedType, searchQuery, showAllDistricts]);

  const activeLabel = showAllDistricts
    ? "All 64 Districts"
    : selectedDistrict || "All 64 Districts";

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#fffdfb",
        color: "#1f2937",
        padding: "32px 20px 64px",
        fontFamily: "'Segoe UI', system-ui, sans-serif",
      }}
    >
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            marginBottom: 20,
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: 30, fontWeight: 800 }}>
              Wedding &amp; Reception Venues ({VENUES_64_DISTRICTS.length} Across 64 Districts)
            </h1>
            <p style={{ margin: "6px 0 0", color: "#4b5563", fontSize: 14 }}>
              Currently showing:{" "}
              <strong style={{ color: "#0f3d6e" }}>{activeLabel}</strong> ·{" "}
              <strong style={{ color: "#0f3d6e" }}>{selectedType}</strong> (
              {filteredVenues.length} venues)
            </p>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <Link
              href="/"
              style={{
                padding: "9px 15px",
                borderRadius: 999,
                border: "1px solid #d1d5db",
                textDecoration: "none",
                color: "#111827",
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              Home
            </Link>
            <Link
              href="/bookings"
              style={{
                padding: "9px 16px",
                borderRadius: 999,
                background: "#0f3d6e",
                textDecoration: "none",
                color: "#fff",
                fontWeight: 700,
                fontSize: 13,
              }}
            >
              Bookings &amp; Payments
            </Link>
          </div>
        </div>

        <div
          style={{
            background: "#fff",
            border: "1px solid #e5e7eb",
            borderRadius: 14,
            padding: 14,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
            gap: 12,
            marginBottom: 24,
          }}
        >
          <select
            value={showAllDistricts ? "" : selectedDistrict}
            onChange={(e) => {
              setShowAllDistricts(false);
              setSelectedDistrict(e.target.value);
            }}
            style={{ padding: 11, borderRadius: 10, border: "1px solid #d1d5db" }}
          >
            <option value="">All 64 Districts</option>
            {DISTRICTS_64.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            style={{ padding: 11, borderRadius: 10, border: "1px solid #d1d5db" }}
          >
            {VENUE_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Search venue, type or district..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ padding: 11, borderRadius: 10, border: "1px solid #d1d5db" }}
          />

          <button
            type="button"
            onClick={() => setShowAllDistricts((prev) => !prev)}
            style={{
              padding: 11,
              borderRadius: 10,
              border: "1px solid #c7d2fe",
              background: showAllDistricts ? "#0f3d6e" : "#eef2ff",
              color: showAllDistricts ? "#fff" : "#0f3d6e",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {showAllDistricts ? "Single District View" : "Show All Districts"}
          </button>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
            gap: 20,
          }}
        >
          {filteredVenues.map((v) => (
            <div
              key={v.id}
              style={{
                background: "#fff",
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
                  src={v.image}
                  alt={v.name}
                  style={{ width: "100%", height: 185, objectFit: "cover", display: "block" }}
                />
                <div style={{ padding: 16 }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "4px 10px",
                        borderRadius: 999,
                        background: "#eef2ff",
                        color: "#0f3d6e",
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      {v.district}
                    </span>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "4px 10px",
                        borderRadius: 999,
                        background: "#f3f4f6",
                        color: "#374151",
                        fontSize: 11,
                        fontWeight: 600,
                      }}
                    >
                      {v.type}
                    </span>
                  </div>
                  <h2 style={{ margin: "12px 0 6px", fontSize: 19 }}>{v.name}</h2>
                  <p style={{ margin: "0 0 8px", fontSize: 14, color: "#4b5563" }}>
                    Capacity: {v.capacity}
                  </p>
                  <p style={{ margin: 0, color: "#0f3d6e", fontWeight: 700 }}>
                    Starting from ৳{v.price.toLocaleString()}
                  </p>
                </div>
              </div>

              <div style={{ padding: "0 16px 16px" }}>
                <Link
                  href={`/bookings?venue=${encodeURIComponent(
                    v.name
                  )}&district=${encodeURIComponent(v.district)}&price=${v.price}`}
                  style={{
                    display: "inline-block",
                    background: "#0f3d6e",
                    color: "#fff",
                    textDecoration: "none",
                    padding: "9px 16px",
                    borderRadius: 999,
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  Book This Venue
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}    