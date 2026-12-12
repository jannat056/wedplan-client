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
