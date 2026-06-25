"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ChefHat, ClipboardList, Scale } from "lucide-react";
import { useEvents } from "@/lib/event-store";
import { RECIPE_MASTER } from "@/data/recipes";
import type { StaffUser } from "@/lib/types";
import { AppHeader } from "@/components/erp/app-shell";
import { EventsGrid } from "@/components/erp/dashboards/events-grid";
import { Kpi } from "@/components/erp/dashboards/kpi";
import { HamburgerButton, SideDrawer } from "@/components/erp/side-drawer";

export function ChefDashboard({ user }: { user: StaffUser }) {
  const { events } = useEvents();
  const [statsOpen, setStatsOpen] = useState(false);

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
      if (e.indentRaised && !e.stockChecks) pendingIndents++;
      const checks = e.stockChecks ?? {};
      const hasShort = Object.values(checks).some((v) => !v.inStock);
      if (hasShort && !e.indentRaised) pendingIndents++;
      for (const w of e.wastageLog?.entries ?? []) totalWasteKg += w.wasteKg;
    }
    return { todaysEvents, todaysPax, pendingIndents, totalWasteKg, recipes: RECIPE_MASTER.length };
  }, [events]);

  return (
    <>
      <AppHeader
        title="Kitchen"
        subtitle={user.full_name}
        right={<HamburgerButton onClick={() => setStatsOpen(true)} label="Open stats" />}
      />
      <main className="flex-1 px-7 py-7 overflow-x-hidden">
        <EventsGrid
          defaultTab="prod"
          filter={(e) => e.status !== "Draft"}
          emptyTitle="Nothing on the line"
          emptyBody="Confirmed events from Sales will show up here."
          hideCreateCta
        />
      </main>
      <div className="hidden lg:block fixed bottom-0 right-0 pointer-events-none select-none">
        <Image
          src="/chef-illustration.png"
          alt=""
          width={380}
          height={403}
          className="object-contain"
          draggable={false}
          priority={false}
        />
      </div>

      <SideDrawer open={statsOpen} onClose={() => setStatsOpen(false)} title="Kitchen Stats">
        <div className="flex flex-col gap-3">
          <Kpi label="Today" value={`${stats.todaysEvents} · ${stats.todaysPax}p`} icon={ChefHat} tone="brand" />
          <Kpi
            label="Pending Indents"
            value={String(stats.pendingIndents)}
            icon={ClipboardList}
            tone={stats.pendingIndents > 0 ? "amber" : "default"}
          />
          <Kpi label="Recipes" value={String(stats.recipes)} icon={ChefHat} />
          <Kpi
            label="Wastage"
            value={`${stats.totalWasteKg.toFixed(0)} kg`}
            icon={Scale}
            tone={stats.totalWasteKg > 0 ? "red" : "default"}
          />
        </div>
      </SideDrawer>
    </>
  );
}
