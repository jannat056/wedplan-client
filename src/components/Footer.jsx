"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

function FooterContent() {
  const pathname = usePathname();
  const [year, setYear] = useState(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  if (pathname?.startsWith("/dashboard")) {
    return null;
  }

  return (
    <footer className="wp-footer">
      <div className="wp-footer-inner">
        <div>
          <div className="wp-footer-brand">WedPlan</div>
          <p className="wp-footer-desc">
            Plan weddings across Bangladesh with verified venues, photographers, decorators, caterers, and stylists.
          </p>
        </div>

        <div>
          <div className="wp-footer-title">Explore</div>
          <ul className="wp-footer-links">
            <li><Link href="/">Home</Link></li>
            <li><Link href="/venues">Venues</Link></li>
            <li><Link href="/bookings">My Bookings</Link></li>
            <li><Link href="/dashboard">Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <div className="wp-footer-title">Account</div>
          <ul className="wp-footer-links">
            <li><Link href="/sign-in">Sign In</Link></li>
            <li><Link href="/sign-up">Create Account</Link></li>
          </ul>
        </div>
      </div>

      <div className="wp-footer-bottom">
        <span>© {year} WedPlan Bangladesh. All rights reserved.</span>
        <span>Dhaka · Chattogram · Bogura · Sylhet</span>
      </div>

      <style>{`
        .wp-footer {
          margin-top: 56px;
          background: #0b1f3a;
          color: #e2e8f0;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
        .wp-footer-inner {
          max-width: 1180px;
          margin: 0 auto;
          padding: 48px 20px 32px;
          display: grid;
          grid-template-columns: minmax(240px, 2fr) repeat(2, minmax(150px, 1fr));
          gap: 32px;
        }
        .wp-footer-brand {
          font-size: 22px;
          font-weight: 800;
          color: #ffffff;
          letter-spacing: -0.02em;
          margin-bottom: 10px;
        }
        .wp-footer-desc {
          margin: 0;
          font-size: 14px;
          line-height: 1.65;
          color: #cbd5e1;
          max-width: 380px;
        }
        .wp-footer-title {
          font-size: 13px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: #93c5fd;
          margin-bottom: 14px;
        }
        .wp-footer-links {
          list-style: none;
          margin: 0;
          padding: 0;
          display: grid;
          gap: 10px;
        }
        .wp-footer-links a {
          color: #e2e8f0;
          text-decoration: none;
          font-size: 14px;
          font-weight: 500;
          transition: color 0.15s ease;
        }
        .wp-footer-links a:hover {
          color: #ffffff;
          text-decoration: underline;
          text-underline-offset: 4px;
        }
        .wp-footer-bottom {
          max-width: 1180px;
          margin: 0 auto;
          padding: 18px 20px 28px;
          border-top: 1px solid rgba(255, 255, 255, 0.12);
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          font-size: 13px;
          color: #94a3b8;
        }
        @media (max-width: 768px) {
          .wp-footer-inner {
            grid-template-columns: 1fr;
            padding: 36px 20px 24px;
            gap: 24px;
          }
          .wp-footer-bottom {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </footer>
  );
}

export default function Footer() {
  return (
    <Suspense fallback={null}>
      <FooterContent />
    </Suspense>
  );
}
