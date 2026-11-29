"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const DEFAULT_TASKS = [
  { id: 1, title: "Shortlist wedding & reception venue (Momo Inn / Naz Garden / Hall)", done: true },
  { id: 2, title: "Finalize guest count & reception menu", done: false },
  { id: 3, title: "Book photography, stage decor & makeup team", done: false },
  { id: 4, title: "Confirm advance payment & event schedule", done: false },
];

export default function PlanningToolsPage() {
  const [tasks, setTasks] = useState(DEFAULT_TASKS);
  const [newTask, setNewTask] = useState("");
  const [budget, setBudget] = useState(600000);
  const [guests, setGuests] = useState(400);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("wedplan_checklist") || "null");
      if (Array.isArray(saved) && saved.length > 0) setTasks(saved);
    } catch {
      // ignore storage read error
    }
  }, []);

  const saveTasks = (next) => {
    setTasks(next);
    localStorage.setItem("wedplan_checklist", JSON.stringify(next));
  };

  const addTask = (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    saveTasks([{ id: Date.now(), title: newTask.trim(), done: false }, ...tasks]);
    setNewTask("");
  };

  const toggleTask = (id) => {
    saveTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const completedCount = tasks.filter((t) => t.done).length;
  const estPerGuest = guests > 0 ? Math.round(Number(budget) / Number(guests)) : 0;

  return (
    <main style={{ minHeight: "100vh", background: "#fffdfb", color: "#1f2937", padding: "32px 20px 64px", fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <div style={{ maxWidth: 1060, margin: "0 auto", display: "grid", gap: 22 }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 30, fontWeight: 800 }}>Wedding &amp; Reception Planning Tools</h1>
            <p style={{ margin: "6px 0 0", color: "#6b7280", fontSize: 14 }}>Checklist, guest count, and budget estimator all in one place.</p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Link href="/" style={{ padding: "9px 15px", borderRadius: 999, border: "1px solid #d1d5db", textDecoration: "none", color: "#111827", fontWeight: 600, fontSize: 13 }}>Home</Link>
            <Link href="/venues" style={{ padding: "9px 16px", borderRadius: 999, background: "#0f3d6e", textDecoration: "none", color: "#fff", fontWeight: 700, fontSize: 13 }}>Find Venues</Link>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
          <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 18 }}>
            <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 600 }}>CHECKLIST PROGRESS</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: "#0f3d6e", marginTop: 4 }}>{completedCount} / {tasks.length} Done</div>
          </div>
          <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 18 }}>
            <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 600 }}>ESTIMATED TOTAL BUDGET</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: "#0f3d6e", marginTop: 4 }}>৳{Number(budget || 0).toLocaleString()}</div>
          </div>
          <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 18 }}>
            <div style={{ fontSize: 12, color: "#6b7280", fontWeight: 600 }}>BUDGET PER GUEST ({guests || 0})</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: "#0f3d6e", marginTop: 4 }}>৳{estPerGuest.toLocaleString()}</div>
          </div>
        </div>

        <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 22 }}>
          <h2 style={{ margin: "0 0 12px", fontSize: 18, fontWeight: 700 }}>Budget &amp; Guest Planner</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600 }}>Total Wedding &amp; Reception Budget (৳)</label>
              <input type="number" value={budget} onChange={(e) => setBudget(e.target.value)} style={{ width: "100%", boxSizing: "border-box", padding: 10, borderRadius: 10, border: "1px solid #d1d5db", marginTop: 6 }} />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600 }}>Expected Guests</label>
              <input type="number" value={guests} onChange={(e) => setGuests(e.target.value)} style={{ width: "100%", boxSizing: "border-box", padding: 10, borderRadius: 10, border: "1px solid #d1d5db", marginTop: 6 }} />
            </div>
          </div>
        </section>

        <section style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 22 }}>
          <h2 style={{ margin: "0 0 12px", fontSize: 18, fontWeight: 700 }}>Interactive Wedding Checklist</h2>
          <form onSubmit={addTask} style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
            <input type="text" placeholder="Add a new planning task..." value={newTask} onChange={(e) => setNewTask(e.target.value)} style={{ flex: 1, minWidth: 220, padding: 10, borderRadius: 10, border: "1px solid #d1d5db" }} />
            <button type="submit" style={{ padding: "10px 18px", borderRadius: 10, border: "none", background: "#0f3d6e", color: "#fff", fontWeight: 700, cursor: "pointer" }}>Add Task</button>
          </form>
          <div style={{ display: "grid", gap: 10 }}>
            {tasks.map((t) => (
              <label key={t.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: 12, borderRadius: 10, border: "1px solid #f3f4f6", background: "#fafafa", cursor: "pointer" }}>
                <input type="checkbox" checked={t.done} onChange={() => toggleTask(t.id)} />
                <span style={{ textDecoration: t.done ? "line-through" : "none", color: t.done ? "#6b7280" : "#111827", fontSize: 14 }}>{t.title}</span>
              </label>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}