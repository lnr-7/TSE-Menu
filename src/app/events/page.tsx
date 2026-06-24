"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Calendar, List, Plus } from "lucide-react";
import { getUser } from "@/lib/auth";
import { useEvents } from "@/lib/event-store";
import { computeEvent, inr0 } from "@/lib/compute";
import { AppShell, AppHeader } from "@/components/erp/app-shell";
import { EventsGrid } from "@/components/erp/dashboards/events-grid";
import type { StaffUser } from "@/lib/types";
import type { EventRec } from "@/lib/erp-types";

export default function EventsPage() {
  const router = useRouter();
  const { events } = useEvents();
  const [user, setUserState] = useState<StaffUser | null>(null);
  const [mode, setMode] = useState<"calendar" | "list">("calendar");
  const [cursor, setCursor] = useState<{ y: number; m: number }>(() => {
    const d = new Date();
    return { y: d.getFullYear(), m: d.getMonth() };
  });

  useEffect(() => {
    const u = getUser();
    if (!u) {
      router.replace("/");
      return;
    }
    setUserState(u);
  }, [router]);

  if (!user) return null;

  const monthLabel = new Date(cursor.y, cursor.m, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  function shiftMonth(delta: number) {
    setCursor((c) => {
      const d = new Date(c.y, c.m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });
  }

  function jumpToday() {
    const d = new Date();
    setCursor({ y: d.getFullYear(), m: d.getMonth() });
  }

  return (
    <AppShell user={user}>
      <AppHeader
        title="All Events"
        subtitle={user.full_name}
        right={
          user.department === "sales" ? (
            <button
              onClick={() => router.push("/event/new")}
              className="inline-flex items-center gap-2 bg-brand text-white hover:bg-brand-dark transition-colors px-3.5 py-2 rounded-lg shadow-md shadow-brand/20 text-sm font-semibold cursor-pointer"
            >
              <Plus className="h-4 w-4" /> New Event
            </button>
          ) : null
        }
      />
      <main className="flex-1 px-7 py-7 space-y-5 overflow-x-hidden">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="inline-flex p-0.5 rounded-md bg-muted gap-0.5">
            <button
              onClick={() => setMode("calendar")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                mode === "calendar"
                  ? "bg-brand text-white"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Calendar className="h-3 w-3" /> Calendar
            </button>
            <button
              onClick={() => setMode("list")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                mode === "list"
                  ? "bg-brand text-white"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <List className="h-3 w-3" /> List
            </button>
          </div>

          {mode === "calendar" && (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => shiftMonth(-1)}
                className="p-2 rounded-md border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <div className="font-heading italic text-xl text-foreground min-w-[180px] text-center">
                {monthLabel}
              </div>
              <button
                onClick={() => shiftMonth(1)}
                className="p-2 rounded-md border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                aria-label="Next month"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={jumpToday}
                className="ml-1 px-3 py-1.5 rounded-md border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground transition-colors cursor-pointer"
              >
                Today
              </button>
            </div>
          )}
        </div>

        {mode === "calendar" ? (
          <CalendarGrid year={cursor.y} month={cursor.m} events={events} router={router} />
        ) : (
          <EventsGrid />
        )}
      </main>
    </AppShell>
  );
}

function CalendarGrid({
  year,
  month,
  events,
  router,
}: {
  year: number;
  month: number;
  events: EventRec[];
  router: ReturnType<typeof useRouter>;
}) {
  // Build a 6-week grid (Sun-Sat)
  const first = new Date(year, month, 1);
  const startDow = first.getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const byDate = useMemo(() => {
    const m: Record<string, EventRec[]> = {};
    for (const e of events) {
      if (!e.date) continue;
      if (!m[e.date]) m[e.date] = [];
      m[e.date].push(e);
    }
    return m;
  }, [events]);

  const cells: Array<{ key: string; date: string | null; day: number | null; inMonth: boolean }> = [];
  // Leading blanks
  for (let i = 0; i < startDow; i++) cells.push({ key: `b${i}`, date: null, day: null, inMonth: false });
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    cells.push({ key: dateStr, date: dateStr, day: d, inMonth: true });
  }
  while (cells.length % 7 !== 0) cells.push({ key: `t${cells.length}`, date: null, day: null, inMonth: false });

  return (
    <section className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="grid grid-cols-7 bg-muted/40 text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="px-3 py-2 text-center border-b border-border">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((cell) => {
          const dayEvents = cell.date ? byDate[cell.date] ?? [] : [];
          const isToday = cell.date === todayKey;
          return (
            <div
              key={cell.key}
              className={`min-h-[110px] border-r border-b border-border p-1.5 ${
                cell.inMonth ? "bg-card" : "bg-muted/20"
              }`}
            >
              {cell.day !== null && (
                <div
                  className={`text-[11px] font-bold mb-1 inline-flex items-center justify-center w-6 h-6 rounded-full ${
                    isToday ? "bg-brand text-white" : "text-muted-foreground"
                  }`}
                >
                  {cell.day}
                </div>
              )}
              <div className="space-y-1">
                {dayEvents.slice(0, 3).map((e) => {
                  const c = computeEvent(e);
                  return (
                    <button
                      key={e.id}
                      onClick={() => router.push(`/event/${e.id}`)}
                      className="block w-full text-left px-1.5 py-1 rounded text-[10px] font-semibold truncate transition-colors cursor-pointer bg-brand/15 text-foreground hover:bg-brand/25"
                      title={`${e.name} · ${c.totalPax} pax · ${inr0(c.ledger.production)}`}
                    >
                      <span
                        className={`inline-block h-1.5 w-1.5 rounded-full mr-1 align-middle ${
                          e.status === "Draft"
                            ? "bg-muted-foreground"
                            : e.status === "Completed"
                              ? "bg-emerald-500"
                              : "bg-brand"
                        }`}
                      />
                      {e.name}
                    </button>
                  );
                })}
                {dayEvents.length > 3 && (
                  <div className="text-[10px] text-muted-foreground px-1.5">
                    +{dayEvents.length - 3} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
