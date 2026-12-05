"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();
  const [year, setYear] = useState(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  if (pathname?.startsWith("/dashboard")) {
    return null;
  }

  return (
    <footer
      style={{
        background: "#0f172a",
        color: "#e2e8f0",
        marginTop: 64,
        borderTop: "1px solid #1e293b",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: 1180,
          margin: "0 auto",
          padding: "44px 20px 28px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 28,
        }}
      >
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#fff" }}>
            WedPlan <span style={{ color: "#fb7185", fontSize: 16 }}>♥</span>
          </div>
          <p style={{ margin: "10px 0 0", fontSize: 13, lineHeight: 1.65, color: "#94a3b8" }}>
            Discover trusted venues, photographers, decorators, caterers, and wedding planners across Bangladesh in one place.
          </p>
        </div>

        <div>
          <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 700, color: "#fff" }}>
            Navigation
          </h3>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 8, fontSize: 13 }}>
            <li>
              <Link href="/" style={{ color: "#cbd5e1", textDecoration: "none" }}>
                Home
              </Link>
            </li>
            <li>
              <Link href="/venues" style={{ color: "#cbd5e1", textDecoration: "none" }}>
                Browse Services
              </Link>
            </li>
            <li>
              <Link href="/bookings" style={{ color: "#cbd5e1", textDecoration: "none" }}>
                Bookings &amp; Payment
              </Link>
            </li>
            <li>
              <Link href="/sign-in" style={{ color: "#cbd5e1", textDecoration: "none" }}>
                Sign In
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 700, color: "#fff" }}>
            Contact &amp; Support
          </h3>
          <div style={{ display: "grid", gap: 8, fontSize: 13, color: "#cbd5e1" }}>
            <span>Email: support@wedplan.app</span>
            <span>Phone: +880 1700-000000</span>
            <span>Location: Bogura &amp; Dhaka, Bangladesh</span>
          </div>
        </div>

        <div>
          <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 700, color: "#fff" }}>
            Follow Us
          </h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, fontSize: 13 }}>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              style={{ color: "#cbd5e1", textDecoration: "none" }}
            >
              Facebook
            </a>
            <span style={{ color: "#475569" }}>·</span>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              style={{ color: "#cbd5e1", textDecoration: "none" }}
            >
              Instagram
            </a>
            <span style={{ color: "#475569" }}>·</span>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              style={{ color: "#cbd5e1", textDecoration: "none" }}
            >
              LinkedIn
            </a>
          </div>
        </div>
      </div>

      <div
        style={{
          borderTop: "1px solid #1e293b",
          padding: "16px 20px",
          textAlign: "center",
          fontSize: 12,
          color: "#94a3b8",
        }}
      >
        © {year} WedPlan. All rights reserved.
      </div>
    </footer>
  );
}