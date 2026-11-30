"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  WEDPLAN_SERVICES,
  SERVICE_CATEGORIES,
  SERVICE_LOCATIONS,
} from "@/data/services";

function normalizeServiceList(rawItems) {
  if (!Array.isArray(rawItems)) return [];
  return rawItems
    .filter((item) => {
      const statusOk =
        String(item.status || "").toLowerCase() === "approved";
      const activeOk =
        item.active !== false &&
        item.isActive !== false &&
        item.isAvailable !== false;
      return statusOk && activeOk;
    })
    .map((item, idx) => ({
      id: item._id || item.id || `srv-${idx}`,
      serviceName: item.serviceName || item.name || "Wedding Service",
      category: item.category || "Wedding Venues",
      location: item.location || item.district || "Bangladesh",
      price: Number(item.price || 0),
      vendorName:
        item.vendorName ||
        item.businessName ||
        item.vendor?.name ||
        "WedPlan Vendor",
      images: Array.isArray(item.images) && item.images.length > 0
        ? item.images
        : [
            item.image ||
              "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80",
          ],
    }));
}

export default function BrowseServicesPage() {
  const router = useRouter();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [location, setLocation] = useState("All Locations");
  const [sortOrder, setSortOrder] = useState("asc"); // "asc" | "desc"
  useEffect(() => {
    let active = true;

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const queryCat = params.get("category");
      if (queryCat && SERVICE_CATEGORIES.includes(queryCat)) {
        setCategory(queryCat);
      }
    }

    async function checkAuth() {
      try {
        const res = await fetch("/api/auth/get-session", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (active) {
          setIsAuthenticated(Boolean(data?.user));
        }
      } catch {
        if (active) setIsAuthenticated(false);
      }
    }

    async function fetchServices() {
      setLoading(true);
      const fallbackApproved = normalizeServiceList(WEDPLAN_SERVICES);

      try {
        const res = await fetch("/api/services?status=approved&active=true", {
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Failed to fetch /api/services");
        const data = await res.json();
        const rawList = Array.isArray(data) ? data : data.services || [];
        const normalizedApi = normalizeServiceList(rawList);

        if (active) {
          setServices(normalizedApi.length > 0 ? normalizedApi : fallbackApproved);
        }
      } catch {
        if (active) {
          setServices(fallbackApproved);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    checkAuth();
    fetchServices();

    return () => {
      active = false;
    };
  }, []);

  const visibleServices = useMemo(() => {
    const q = search.trim().toLowerCase();

    const filtered = services.filter((item) => {
      const okSearch =
        !q ||
        item.serviceName.toLowerCase().includes(q) ||
        item.vendorName.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);

      const okCategory =
        category === "All Categories" || item.category === category;

      const okLocation =
        location === "All Locations" || item.location === location;

      return okSearch && okCategory && okLocation;
    });

    return [...filtered].sort((a, b) =>
      sortOrder === "asc" ? a.price - b.price : b.price - a.price
    );
  }, [services, search, category, location, sortOrder]);

  function handleViewDetails(serviceId) {
    const targetPath = `/services/${serviceId}`;
    if (!isAuthenticated) {
      router.push(`/sign-in?callbackUrl=${encodeURIComponent(targetPath)}`);
      return;
    }
    router.push(targetPath);
  }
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
            marginBottom: 22,
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: 30, fontWeight: 800 }}>
              Browse Wedding Services &amp; Venues
            </h1>
            <p style={{ margin: "6px 0 0", color: "#6b7280", fontSize: 14 }}>
              Search by name, filter by category or location, and sort by price.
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
              href="/venues"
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
              64 Districts Venues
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
          <input
            type="text"
            placeholder="Search service or vendor name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              padding: 11,
              borderRadius: 10,
              border: "1px solid #d1d5db",
            }}
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={{
              padding: 11,
              borderRadius: 10,
              border: "1px solid #d1d5db",
            }}
          >
            {SERVICE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            style={{
              padding: 11,
              borderRadius: 10,
              border: "1px solid #d1d5db",
            }}
          >
            {SERVICE_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            style={{
              padding: 11,
              borderRadius: 10,
              border: "1px solid #d1d5db",
            }}
          >
            <option value="asc">Price: Low to High (Ascending)</option>
            <option value="desc">Price: High to Low (Descending)</option>
          </select>
        </div>
        {loading ? (
          <div
            style={{
              background: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: 14,
              padding: 36,
              textAlign: "center",
              fontWeight: 700,
              color: "#0f3d6e",
            }}
          >
            Loading wedding services...
          </div>
        ) : visibleServices.length === 0 ? (
          <div
            style={{
              background: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: 14,
              padding: 36,
              textAlign: "center",
            }}
          >
            <p style={{ margin: 0, fontWeight: 700, fontSize: 16 }}>
              No matching services found.
            </p>
            <p style={{ margin: "6px 0 14px", color: "#6b7280", fontSize: 13 }}>
              Try clearing your search text or choosing another category/location.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("All Categories");
                setLocation("All Locations");
                setSortOrder("asc");
              }}
              style={{
                padding: "9px 18px",
                borderRadius: 999,
                border: "none",
                background: "#0f3d6e",
                color: "#fff",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
              gap: 20,
            }}
          >
            {visibleServices.map((item) => (
              <div
                key={item.id}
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
                    src={item.images?.[0]}
                    alt={item.serviceName}
                    style={{
                      width: "100%",
                      height: 185,
                      objectFit: "cover",
                      display: "block",
                    }}
                  />
                  <div style={{ padding: 16 }}>
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 6,
                        marginBottom: 8,
                      }}
                    >
                      <span
                        style={{
                          padding: "3px 9px",
                          borderRadius: 999,
                          background: "#eef2ff",
                          color: "#0f3d6e",
                          fontSize: 11,
                          fontWeight: 700,
                        }}
                      >
                        {item.category}
                      </span>
                      <span
                        style={{
                          padding: "3px 9px",
                          borderRadius: 999,
                          background: "#f3f4f6",
                          color: "#374151",
                          fontSize: 11,
                          fontWeight: 600,
                        }}
                      >
                        {item.location}
                      </span>
                    </div>

                    <h2
                      style={{
                        margin: "0 0 6px",
                        fontSize: 18,
                        fontWeight: 700,
                      }}
                    >
                      {item.serviceName}
                    </h2>
                    <p
                      style={{
                        margin: "0 0 6px",
                        fontSize: 13,
                        color: "#4b5563",
                      }}
                    >
                      Vendor: <strong>{item.vendorName}</strong>
                    </p>
                    <p
                      style={{
                        margin: "8px 0 0",
                        fontSize: 16,
                        fontWeight: 800,
                        color: "#0f3d6e",
                      }}
                    >
                      ৳{Number(item.price).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div style={{ padding: "0 16px 16px" }}>
                  <button
                    type="button"
                    onClick={() => handleViewDetails(item.id)}
                    style={{
                      display: "inline-block",
                      border: "none",
                      background: "#0f3d6e",
                      color: "#fff",
                      padding: "9px 16px",
                      borderRadius: 999,
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
