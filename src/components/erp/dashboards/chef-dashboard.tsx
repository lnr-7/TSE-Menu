"use client";

import { useMemo } from "react";
import { ChefHat, ClipboardList, Scale } from "lucide-react";
import { useEvents } from "@/lib/event-store";
import { RECIPE_MASTER } from "@/data/recipes";
import type { StaffUser } from "@/lib/types";
import { AppHeader } from "@/components/erp/app-shell";
import { EventsGrid } from "@/components/erp/dashboards/events-grid";
import { Kpi } from "@/components/erp/dashboards/kpi";

export function ChefDashboard({ user }: { user: StaffUser }) {
  const { events } = useEvents();

  const stats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    let todaysEvents = 0,
      todaysPax = 0,
      pendingIndents = 0,
      totalWasteKg = 0;
    for (const e of events) {
      if (e.date === today) {
        todaysEvents++;
        todaysPax += e.sessions.reduce((a, s) => a + (s.pax || 0), 0);
      }
      const stk = e.stockStatus ?? {};
      const indentDone = Object.values(stk).every((v) => v === "received");
      if (!indentDone && Object.keys(stk).length > 0) pendingIndents++;
      for (const w of e.wastageLog?.entries ?? []) totalWasteKg += w.wasteKg;
    }
    return { todaysEvents, todaysPax, pendingIndents, totalWasteKg, recipes: RECIPE_MASTER.length };
  }, [events]);

  return (
    <>
      <AppHeader
        title={`Hey ${user.full_name.split(" ")[0]}, kitchen at a glance`}
        subtitle="Production · Yields & Indents"
      />
      <main className="flex-1 px-7 py-7 space-y-8 overflow-x-hidden">
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <Kpi
            label="Today's Events"
            value={String(stats.todaysEvents)}
            hint={stats.todaysPax > 0 ? `${stats.todaysPax} pax to feed` : "no service today"}
            icon={ChefHat}
            tone="brand"
          />
          <Kpi
            label="Pending Indents"
            value={String(stats.pendingIndents)}
            hint="not yet fully stocked"
            icon={ClipboardList}
            tone={stats.pendingIndents > 0 ? "amber" : "default"}
          />
          <Kpi
            label="Recipe Master"
            value={String(stats.recipes)}
            hint="dishes with full BOM"
            icon={ChefHat}
            tone="default"
          />
          <Kpi
            label="Wastage (logged)"
            value={`${stats.totalWasteKg.toFixed(0)} kg`}
            hint="across all closed events"
            icon={Scale}
            tone={stats.totalWasteKg > 0 ? "red" : "default"}
          />
        </section>

        <section>
          <div className="mb-4">
            <h2 className="font-heading italic text-2xl text-foreground leading-tight">Your Events</h2>
            <p className="text-xs text-muted-foreground mt-1">
              Confirmed events from Sales. Click to set CFs, build yield plans, send indent to stores.
            </p>
          </div>
          <EventsGrid
            defaultTab="prod"
            filter={(e) => e.status !== "Draft"}
            emptyTitle="Nothing on the line yet"
            emptyBody="Sales hasn't sent any confirmed events yet. You'll see them here the moment they ship."
            hideCreateCta
          />
        </section>
      </main>
    </>
  );
}
