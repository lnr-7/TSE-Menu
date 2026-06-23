"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Calendar, Users, MapPin, ChevronRight, LogOut, Sun, Moon } from "lucide-react";
import { clearUser, getUser } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { useEvents } from "@/lib/event-store";
import { computeEvent, inr0 } from "@/lib/compute";
import type { StaffUser } from "@/lib/types";

export default function DashboardPage() {
  const router = useRouter();
  const { events } = useEvents();
  const { theme, toggle } = useTheme();
  const [user, setUserState] = useState<StaffUser | null>(null);

  useEffect(() => {
    const u = getUser();
    if (!u) {
      router.replace("/");
      return;
    }
    setUserState(u);
  }, [router]);

  const stats = useMemo(() => {
    let upcoming = 0,
      completed = 0,
      revenue = 0,
      totalPax = 0;
    for (const e of events) {
      const c = computeEvent(e);
      totalPax += c.totalPax;
      revenue += c.ledger.sellingTotal;
      if ((e.status || "").toLowerCase().includes("complete")) completed++;
      else upcoming++;
    }
    return { upcoming, completed, revenue, totalPax, total: events.length };
  }, [events]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <header
        className="sticky top-0 z-30 border-b"
        style={{
          backgroundColor: "var(--header)",
          color: "var(--header-foreground)",
          borderColor: "var(--header-border)",
        }}
      >
        <div className="max-w-[1400px] mx-auto w-full flex items-center justify-between px-6 py-3.5">
          <div>
            <h1 className="font-heading italic text-xl leading-tight">The Steam Engine — ERP</h1>
            <div className="text-[10px] uppercase tracking-[0.2em] opacity-70 mt-0.5">
              Live event dashboard
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggle}
              className="p-2 rounded-lg ring-1 ring-white/15 hover:bg-white/8 transition-colors cursor-pointer"
            >
              {theme === "dark" ? <Sun className="h-4 w-4 opacity-80" /> : <Moon className="h-4 w-4 opacity-80" />}
            </button>
            <div className="hidden sm:flex flex-col px-3 border-l border-white/15 ml-1">
              <span className="text-sm font-medium">{user.full_name}</span>
              <span className="text-[10px] opacity-60 uppercase tracking-wider">
                {user.role.replace("_", " ")}
              </span>
            </div>
            <button
              onClick={() => {
                clearUser();
                router.replace("/");
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-white/20 hover:border-white/40 hover:bg-white/8 text-xs font-medium transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto w-full px-6 py-10 space-y-8">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <h2 className="font-heading italic text-4xl text-foreground leading-tight">Events</h2>
            <p className="text-sm text-muted-foreground mt-1 max-w-2xl">
              Click an event to open its workspace — Sales, Production, Stores, Wastage, Service, Masking, Logistics &amp; Management.
            </p>
          </div>
          <button
            onClick={() => router.push("/event/new")}
            className="inline-flex items-center gap-2 bg-brand text-white hover:bg-brand-dark transition-colors px-4 py-2.5 rounded-lg shadow-md shadow-brand/20 text-sm font-semibold cursor-pointer"
          >
            <Plus className="h-4 w-4" /> New Event
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatBox label="Total Events" value={String(stats.total)} hint="in workspace" />
          <StatBox label="Upcoming / Active" value={String(stats.upcoming)} hint="draft + confirmed" />
          <StatBox label="Completed" value={String(stats.completed)} hint="with wastage logged" />
          <StatBox label="Revenue" value={inr0(stats.revenue)} hint={`across ${stats.totalPax} pax`} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {events.map((e) => {
            const c = computeEvent(e);
            const costPerPax = c.totalPax > 0 ? c.ledger.production / c.totalPax : 0;
            return (
              <button
                key={e.id}
                onClick={() => router.push(`/event/${e.id}`)}
                className="text-left bg-card border border-border rounded-xl card-lift p-5 hover:border-brand/40 hover:-translate-y-0.5 transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-foreground leading-tight">{e.name}</div>
                    <div className="text-xs text-muted-foreground mt-1">{e.client}</div>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-brand/15 text-brand whitespace-nowrap">
                    {e.category}
                  </span>
                </div>
                <div className="flex flex-wrap gap-3 mt-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3 w-3" /> {e.date}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3 w-3" /> {c.totalPax} pax
                  </span>
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <MapPin className="h-3 w-3" /> {(e.venue ?? "").slice(0, 28)}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
                  <div>
                    <div className="text-[9px] uppercase tracking-[0.15em] text-muted-foreground">
                      Cost / Plate
                    </div>
                    <div className="font-mono font-bold text-base text-brand">{inr0(costPerPax)}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-muted text-foreground/70">
                      {e.status}
                    </span>
                    <ChevronRight className="h-4 w-4 text-brand group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
}

function StatBox({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="bg-card border border-border rounded-xl card-lift p-4">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">{label}</div>
      <div className="text-2xl font-bold font-mono mt-1.5 text-foreground">{value}</div>
      <div className="text-[11px] text-muted-foreground mt-0.5">{hint}</div>
    </div>
  );
}
