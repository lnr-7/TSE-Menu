"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  List,
  Plus,
  X,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { getUser } from "@/lib/auth";
import { useEvents } from "@/lib/event-store";
import { computeEvent, inr0 } from "@/lib/compute";
import { AppShell, AppHeader } from "@/components/erp/app-shell";
import { EventsGrid } from "@/components/erp/dashboards/events-grid";
import type { StaffUser } from "@/lib/types";
import type { EventRec, EventStatus, EventCategory } from "@/lib/erp-types";

const STATUSES: EventStatus[] = ["Draft", "Confirmed", "In Progress", "Completed"];
const CATEGORIES: EventCategory[] = ["Standard", "Premium", "Ultra Premium"];

export default function EventsPage() {
  const router = useRouter();
  const { events } = useEvents();
  const [user, setUserState] = useState<StaffUser | null>(null);
  const [mode, setMode] = useState<"calendar" | "list">("calendar");
  const [expanded, setExpanded] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<Set<EventStatus>>(new Set());
  const [categoryFilter, setCategoryFilter] = useState<Set<EventCategory>>(new Set());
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

  const filteredEvents = useMemo(() => {
    return events.filter((e) => {
      if (statusFilter.size > 0 && !statusFilter.has(e.status)) return false;
      if (categoryFilter.size > 0 && !categoryFilter.has(e.category)) return false;
      return true;
    });
  }, [events, statusFilter, categoryFilter]);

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

  function toggleStatus(s: EventStatus) {
    setStatusFilter((prev) => {
      const next = new Set(prev);
      if (next.has(s)) next.delete(s);
      else next.add(s);
      return next;
    });
  }
  function toggleCategory(c: EventCategory) {
    setCategoryFilter((prev) => {
      const next = new Set(prev);
      if (next.has(c)) next.delete(c);
      else next.add(c);
      return next;
    });
  }
  function clearFilters() {
    setStatusFilter(new Set());
    setCategoryFilter(new Set());
  }

  const activeFilterCount = statusFilter.size + categoryFilter.size;

  return (
    <AppShell user={user}>
      <AppHeader
        title="All Events"
        subtitle={user.full_name}
        right={
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDrawerOpen(true)}
              className="relative inline-flex flex-col items-center justify-center gap-[5px] p-2 rounded-md border border-border bg-card hover:bg-muted transition-colors cursor-pointer"
              aria-label="Open filters"
            >
              <span className="block w-4 h-[1.5px] bg-foreground" />
              <span className="block w-4 h-[1.5px] bg-foreground" />
              <span className="block w-4 h-[1.5px] bg-foreground" />
              {activeFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-brand text-white text-[9px] font-bold flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
            {user.department === "sales" && (
              <button
                onClick={() => router.push("/event/new")}
                className="inline-flex items-center gap-2 bg-brand text-white hover:bg-brand-dark transition-all duration-300 px-4 py-2.5 rounded-lg shadow-lg shadow-brand/25 hover:shadow-brand/40 hover:-translate-y-0.5 text-sm font-bold cursor-pointer"
              >
                <Plus className="h-4 w-4" /> New Event
              </button>
            )}
          </div>
        }
      />

      <main className="flex-1 px-7 py-7 space-y-5 overflow-x-hidden animate-fade-in-up">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="inline-flex p-0.5 rounded-md bg-muted gap-0.5">
            <button
              onClick={() => setMode("calendar")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                mode === "calendar" ? "bg-brand text-white" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <CalendarIcon className="h-3 w-3" /> Calendar
            </button>
            <button
              onClick={() => setMode("list")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                mode === "list" ? "bg-brand text-white" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <List className="h-3 w-3" /> List
            </button>
          </div>

          {mode === "calendar" && (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => shiftMonth(-1)}
                className="p-1.5 rounded-md border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <div className="font-heading font-bold text-base text-foreground min-w-[140px] text-center">
                {monthLabel}
              </div>
              <button
                onClick={() => shiftMonth(1)}
                className="p-1.5 rounded-md border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                aria-label="Next month"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={jumpToday}
                className="ml-1 px-2.5 py-1 rounded-md border border-border bg-card hover:bg-muted text-[11px] font-semibold text-foreground transition-colors cursor-pointer"
              >
                Today
              </button>
              <button
                onClick={() => setExpanded((v) => !v)}
                className="p-1.5 rounded-md border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                aria-label={expanded ? "Shrink calendar" : "Expand calendar"}
                title={expanded ? "Shrink" : "Expand"}
              >
                {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              </button>
            </div>
          )}
        </div>

        {mode === "calendar" ? (
          <CalendarGrid
            year={cursor.y}
            month={cursor.m}
            events={filteredEvents}
            router={router}
            size={expanded ? "large" : "mini"}
            onCellClick={() => !expanded && setExpanded(true)}
          />
        ) : (
          <FilteredList events={filteredEvents} />
        )}
      </main>

      <FilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        statusFilter={statusFilter}
        categoryFilter={categoryFilter}
        toggleStatus={toggleStatus}
        toggleCategory={toggleCategory}
        clearFilters={clearFilters}
        totalEvents={events.length}
        shownEvents={filteredEvents.length}
      />
    </AppShell>
  );
}

/* ───── Calendar grid (mini / large) ───── */

function CalendarGrid({
  year,
  month,
  events,
  router,
  size,
  onCellClick,
}: {
  year: number;
  month: number;
  events: EventRec[];
  router: ReturnType<typeof useRouter>;
  size: "mini" | "large";
  onCellClick: () => void;
}) {
  const first = new Date(year, month, 1);
  const startDow = first.getDay();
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
  for (let i = 0; i < startDow; i++) cells.push({ key: `b${i}`, date: null, day: null, inMonth: false });
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    cells.push({ key: dateStr, date: dateStr, day: d, inMonth: true });
  }
  while (cells.length % 7 !== 0) cells.push({ key: `t${cells.length}`, date: null, day: null, inMonth: false });

  const cellMin = size === "mini" ? "min-h-[44px]" : "min-h-[110px]";
  const wrapper = size === "mini"
    ? "bg-card border border-border rounded-xl overflow-hidden max-w-md cursor-pointer hover:border-brand/40 transition-colors"
    : "bg-card border border-border rounded-xl overflow-hidden";

  return (
    <section className={wrapper} onClick={size === "mini" ? onCellClick : undefined}>
      <div className="grid grid-cols-7 bg-muted/40 text-[9px] uppercase tracking-wider text-muted-foreground font-semibold">
        {(size === "mini" ? ["S", "M", "T", "W", "T", "F", "S"] : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]).map((d, i) => (
          <div key={`${d}-${i}`} className={`${size === "mini" ? "py-1.5" : "py-2"} text-center border-b border-border`}>
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((cell) => {
          const dayEvents = cell.date ? byDate[cell.date] ?? [] : [];
          const isToday = cell.date === todayKey;

          if (size === "mini") {
            return (
              <div
                key={cell.key}
                className={`${cellMin} border-r border-b border-border p-1 flex flex-col items-center gap-0.5 ${cell.inMonth ? "bg-card" : "bg-muted/20"}`}
              >
                {cell.day !== null && (
                  <div
                    className={`text-[10px] font-semibold inline-flex items-center justify-center w-5 h-5 rounded-full ${isToday ? "bg-brand text-white" : "text-muted-foreground"}`}
                  >
                    {cell.day}
                  </div>
                )}
                {dayEvents.length > 0 && (
                  <div className="flex gap-0.5 items-center">
                    {dayEvents.slice(0, 3).map((e) => (
                      <span
                        key={e.id}
                        className={`h-1.5 w-1.5 rounded-full ${
                          e.status === "Draft"
                            ? "bg-muted-foreground"
                            : e.status === "Completed"
                              ? "bg-emerald-500"
                              : "bg-brand"
                        }`}
                      />
                    ))}
                    {dayEvents.length > 3 && <span className="text-[8px] text-muted-foreground">+{dayEvents.length - 3}</span>}
                  </div>
                )}
              </div>
            );
          }

          return (
            <div
              key={cell.key}
              className={`${cellMin} border-r border-b border-border p-1.5 ${cell.inMonth ? "bg-card" : "bg-muted/20"}`}
            >
              {cell.day !== null && (
                <div className={`text-[11px] font-bold mb-1 inline-flex items-center justify-center w-6 h-6 rounded-full ${isToday ? "bg-brand text-white" : "text-muted-foreground"}`}>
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
                {dayEvents.length > 3 && <div className="text-[10px] text-muted-foreground px-1.5">+{dayEvents.length - 3} more</div>}
              </div>
            </div>
          );
        })}
      </div>
      {size === "mini" && (
        <div className="px-3 py-2 text-center text-[10px] text-muted-foreground uppercase tracking-wider font-semibold border-t border-border">
          Click to expand
        </div>
      )}
    </section>
  );
}

/* ───── Filtered list (re-uses EventsGrid behaviour but with filter prop) ───── */

function FilteredList({ events }: { events: EventRec[] }) {
  if (events.length === 0) {
    return (
      <div className="bg-card border border-dashed border-border rounded-2xl px-6 py-16 text-center">
        <h3 className="font-heading font-bold text-xl text-foreground">No matches</h3>
        <p className="text-sm text-muted-foreground mt-1.5">Adjust filters in the side drawer.</p>
      </div>
    );
  }
  return <EventsGrid filter={(e) => events.some((x) => x.id === e.id)} hideCreateCta />;
}

/* ───── Right-side filter drawer ───── */

function FilterDrawer({
  open,
  onClose,
  statusFilter,
  categoryFilter,
  toggleStatus,
  toggleCategory,
  clearFilters,
  totalEvents,
  shownEvents,
}: {
  open: boolean;
  onClose: () => void;
  statusFilter: Set<EventStatus>;
  categoryFilter: Set<EventCategory>;
  toggleStatus: (s: EventStatus) => void;
  toggleCategory: (c: EventCategory) => void;
  clearFilters: () => void;
  totalEvents: number;
  shownEvents: number;
}) {
  return (
    <>
      {/* backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-foreground/40 backdrop-blur-sm z-40 transition-opacity ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden
      />
      {/* drawer */}
      <aside
        className={`fixed top-0 right-0 h-screen w-[340px] glass-heavy border-l border-border z-50 flex flex-col transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-label="Filters"
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-border">
          <h3 className="font-heading font-bold text-lg text-foreground flex-1">Filters</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-all duration-200 cursor-pointer hover:rotate-90"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          <section>
            <div className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-semibold mb-2.5">
              Status
            </div>
            <div className="flex flex-col gap-1.5">
              {STATUSES.map((s) => {
                const on = statusFilter.has(s);
                return (
                  <button
                    key={s}
                    onClick={() => toggleStatus(s)}
                    className={`text-left px-3 py-2 rounded-md border text-sm font-medium transition-colors cursor-pointer ${
                      on
                        ? "bg-brand/15 border-brand text-foreground"
                        : "bg-card border-border text-muted-foreground hover:text-foreground hover:border-foreground/30"
                    }`}
                  >
                    <span
                      className={`inline-block h-2 w-2 rounded-full mr-2 align-middle ${
                        s === "Draft"
                          ? "bg-muted-foreground"
                          : s === "Completed"
                            ? "bg-emerald-500"
                            : "bg-brand"
                      }`}
                    />
                    {s}
                  </button>
                );
              })}
            </div>
          </section>

          <section>
            <div className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-semibold mb-2.5">
              Category
            </div>
            <div className="flex flex-col gap-1.5">
              {CATEGORIES.map((c) => {
                const on = categoryFilter.has(c);
                return (
                  <button
                    key={c}
                    onClick={() => toggleCategory(c)}
                    className={`text-left px-3 py-2 rounded-md border text-sm font-medium transition-colors cursor-pointer ${
                      on
                        ? "bg-brand/15 border-brand text-foreground"
                        : "bg-card border-border text-muted-foreground hover:text-foreground hover:border-foreground/30"
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <div className="px-5 py-4 border-t border-border flex items-center gap-3">
          <div className="flex-1">
            <div className="text-xs font-bold text-foreground">
              {shownEvents} / {totalEvents}
            </div>
            <div className="text-[10px] text-muted-foreground">events match</div>
          </div>
          <button
            onClick={clearFilters}
            className="text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            Clear
          </button>
        </div>
      </aside>
    </>
  );
}
