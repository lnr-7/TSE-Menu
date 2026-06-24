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
      receivedLines = 0,
      pendingLines = 0;
    for (const e of events) {
      const stk = e.stockStatus ?? {};
      const vals = Object.values(stk);
      if (vals.length > 0) openRequests++;
      for (const v of vals) {
        if (v === "short") shortLines++;
        else if (v === "received") receivedLines++;
        else pendingLines++;
      }
    }
    return { openRequests, shortLines, receivedLines, pendingLines };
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
          <Kpi label="Open Indents" value={String(stats.openRequests)} icon={Box} tone="brand" />
          <Kpi
            label="Short"
            value={String(stats.shortLines)}
            icon={AlertCircle}
            tone={stats.shortLines > 0 ? "red" : "default"}
          />
          <Kpi label="Pending" value={String(stats.pendingLines)} icon={Package} tone="amber" />
          <Kpi label="Received" value={String(stats.receivedLines)} icon={PackageCheck} tone="green" />
        </div>
      </SideDrawer>
    </>
  );
}
