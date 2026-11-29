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

const FEATURED_BY_DISTRICT = {
  Bogura: [
    {
      name: "Momo Inn Park & Resort",
      type: "Wedding & Reception Resort",
      capacity: "800–1500 Guests",
      price: 220000,
      image:
        "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80",
    },
    {
      name: "Naz Garden Banquet & Lawn",
      type: "Garden Wedding & Reception",
      capacity: "500–900 Guests",
      price: 135000,
      image:
        "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80",
    },
    {
      name: "Korotowa Convention & Heritage Hall",
      type: "Grand Reception Hall",
      capacity: "600–1100 Guests",
      price: 150000,
      image:
        "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
    },
  ],
  Dhaka: [
    {
      name: "Radisson Blu Water Garden Grand Ballroom",
      type: "Luxury Reception & Wedding",
      capacity: "700–1200 Guests",
      price: 450000,
      image:
        "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80",
    },
    {
      name: "International Convention City Bashundhara (ICCB)",
      type: "Grand Reception Hall",
      capacity: "1000–2500 Guests",
      price: 380000,
      image:
        "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80",
    },
    {
      name: "Sena Malancha Banquet & Garden",
      type: "Garden Wedding & Reception",
      capacity: "500–950 Guests",
      price: 240000,
      image:
        "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80",
    },
  ],
  Chattogram: [
    {
      name: "Radisson Blu Chattogram Bay View",
      type: "Luxury Reception & Wedding",
      capacity: "600–1100 Guests",
      price: 340000,
      image:
        "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
    },
    {
      name: "The Peninsula Chittagong Banquet",
      type: "Grand Reception Hall",
      capacity: "450–850 Guests",
      price: 210000,
      image:
        "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80",
    },
    {
      name: "Karnaphuli Garden & Convention",
      type: "Garden Wedding & Reception",
      capacity: "500–900 Guests",
      price: 165000,
      image:
        "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80",
    },
  ],
  Sylhet: [
    {
      name: "Grand Palace Hotel & Resort",
      type: "Wedding & Reception Resort",
      capacity: "600–1200 Guests",
      price: 290000,
      image:
        "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80",
    },
    {
      name: "Rose View Banquet & Convention",
      type: "Grand Reception Hall",
      capacity: "450–800 Guests",
      price: 175000,
      image:
        "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80",
    },
    {
      name: "Surma Valley Garden Lawn",
      type: "Garden Wedding & Reception",
      capacity: "400–750 Guests",
      price: 145000,
      image:
        "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80",
    },
  ],
  Rajshahi: [
    {
      name: "Grand River View Hotel & Banquet",
      type: "Grand Reception Hall",
      capacity: "500–900 Guests",
      price: 165000,
      image:
        "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
    },
    {
      name: "Padma Garden & Resort",
      type: "Garden Wedding & Reception",
      capacity: "450–800 Guests",
      price: 130000,
      image:
        "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80",
    },
    {
      name: "Silk City Convention Center",
      type: "Wedding & Reception Resort",
      capacity: "600–1000 Guests",
      price: 155000,
      image:
        "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80",
    },
  ],
};
const PHOTOS = [
  "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80",
];

const VENUES_64_DISTRICTS = DISTRICTS_64.flatMap((district, idx) => {
  if (FEATURED_BY_DISTRICT[district]) {
    return FEATURED_BY_DISTRICT[district].map((item, i) => ({
      id: `${district.toLowerCase().replace(/[^a-z0-9]/g, "-")}-${i + 1}`,
      name: item.name,
      district,
      type: item.type,
      capacity: item.capacity,
      price: item.price,
      image: item.image,
    }));
  }

  return [
    {
      id: `${district.toLowerCase().replace(/[^a-z0-9]/g, "-")}-1`,
      name: `${district} Royal Convention & Banquet`,
      district,
      type: "Grand Reception Hall",
      capacity: "500–900 Guests",
      price: 115000 + (idx % 6) * 18000,
      image: PHOTOS[idx % PHOTOS.length],
    },
    {
      id: `${district.toLowerCase().replace(/[^a-z0-9]/g, "-")}-2`,
      name: `${district} Garden Resort & Lawn`,
      district,
      type: "Garden Wedding & Reception",
      capacity: "600–1100 Guests",
      price: 135000 + (idx % 5) * 20000,
      image: PHOTOS[(idx + 1) % PHOTOS.length],
    },
    {
      id: `${district.toLowerCase().replace(/[^a-z0-9]/g, "-")}-3`,
      name: `${district} Heritage Reception Hall`,
      district,
      type: "Wedding & Reception Resort",
      capacity: "400–800 Guests",
      price: 125000 + (idx % 4) * 15000,
      image: PHOTOS[(idx + 2) % PHOTOS.length],
    },
  ];
});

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
              <strong style={{ color: "#0f3d6e" }}>{activeLabel}</strong> (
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
            placeholder="Search venue or district (e.g. Dhaka, Bandarban)"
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
                  <span
                    style={{
                      display: "inline-block",
                      padding: "5px 10px",
                      borderRadius: 999,
                      background: "#eef2ff",
                      color: "#0f3d6e",
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    {v.district}
                  </span>
                  <h2 style={{ margin: "12px 0 6px", fontSize: 19 }}>{v.name}</h2>
                  <p style={{ margin: "0 0 12px", color: "#4b5563", fontSize: 14 }}>
                    {v.type}
                  </p>
                  <p style={{ margin: "0 0 8px", fontSize: 14 }}>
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