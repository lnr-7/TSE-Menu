"use client";

import { useMemo, useState } from "react";
import { Package, Box, AlertCircle, PackageCheck } from "lucide-react";
import { useEvents } from "@/lib/event-store";
import type { StaffUser } from "@/lib/types";
import { AppHeader } from "@/components/erp/app-shell";
import { EventsGrid } from "@/components/erp/dashboards/events-grid";
import { Kpi } from "@/components/erp/dashboards/kpi";
import { HamburgerButton, SideDrawer } from "@/components/erp/side-drawer";

export function StoresDashboard({ user }: { user: StaffUser }) {
  const { events } = useEvents();
  const [statsOpen, setStatsOpen] = useState(false);

  const stats = useMemo(() => {
    let openRequests = 0,
      shortLines = 0,
      inStockLines = 0,
      uncheckedEvents = 0;
    for (const e of events) {
      if (e.status === "Draft") continue;
      const checks = e.stockChecks ?? {};
      const vals = Object.values(checks);
      if (vals.length > 0) openRequests++;
      else if (e.sessions.some((s) => s.selectedDishCodes.length > 0)) uncheckedEvents++;
      for (const v of vals) {
        if (v.inStock) inStockLines++;
        else shortLines++;
      }
    }
    return { openRequests, shortLines, inStockLines, uncheckedEvents };
  }, [events]);

  return (
    <>
      <AppHeader
        title="Stores"
        subtitle={user.full_name}
        right={<HamburgerButton onClick={() => setStatsOpen(true)} label="Open stats" />}
      />
      <main className="flex-1 px-7 py-7 overflow-x-hidden">
        <EventsGrid
          defaultTab="stores"
          filter={(e) => e.status !== "Draft"}
          emptyTitle="Nothing to stock yet"
          emptyBody="Confirmed events from Sales will arrive here."
          hideCreateCta
        />
      </main>

      <SideDrawer open={statsOpen} onClose={() => setStatsOpen(false)} title="Stores Stats">
        <div className="flex flex-col gap-3">
          <Kpi label="Events Checked" value={String(stats.openRequests)} icon={Box} tone="brand" />
          <Kpi
            label="Short Items"
            value={String(stats.shortLines)}
            icon={AlertCircle}
            tone={stats.shortLines > 0 ? "red" : "default"}
          />
          <Kpi label="Unchecked Events" value={String(stats.uncheckedEvents)} icon={Package} tone="amber" />
          <Kpi label="In Stock" value={String(stats.inStockLines)} icon={PackageCheck} tone="green" />
        </div>
      </SideDrawer>
    </>
  );
}
