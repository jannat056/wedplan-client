"use client";

import React, { useEffect, useState } from "react";

export function showToast(message, type = "info") {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("wedplan:toast", {
      detail: { message: String(message || ""), type },
    })
  );
}

export default function ToastProvider() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const onToast = (event) => {
      const detail = event?.detail || {};
      if (!detail.message) return;

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const item = {
        id,
        message: detail.message,
        type: detail.type || "info",
      };

      setToasts((prev) => [...prev.slice(-3), item]);

      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    };

    window.addEventListener("wedplan:toast", onToast);
    return () => window.removeEventListener("wedplan:toast", onToast);
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      style={{
        position: "fixed",
        right: 20,
        bottom: 20,
        zIndex: 9999,
        display: "grid",
        gap: 10,
        maxWidth: 360,
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      {toasts.map((t) => {
        const isError = t.type === "error";
        const isSuccess = t.type === "success";

        return (
          <div
            key={t.id}
            style={{
              padding: "12px 16px",
              borderRadius: 12,
              background: isError ? "#fef2f2" : isSuccess ? "#ecfdf5" : "#0f172a",
              color: isError ? "#991b1b" : isSuccess ? "#065f46" : "#f8fafc",
              border: `1px solid ${
                isError ? "#fecaca" : isSuccess ? "#a7f3d0" : "#1e293b"
              }`,
              boxShadow: "0 10px 25px rgba(0,0,0,0.12)",
              fontSize: 13,
              fontWeight: 600,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
            }}
          >
            <span>{t.message}</span>
            <button
              type="button"
              onClick={() =>
                setToasts((prev) => prev.filter((item) => item.id !== t.id))
              }
              style={{
                border: "none",
                background: "transparent",
                color: "inherit",
                fontWeight: 800,
                cursor: "pointer",
                fontSize: 13,
              }}
            >
              ✕
            </button>
          </div>
        );
      })}
    </div>
  );
}