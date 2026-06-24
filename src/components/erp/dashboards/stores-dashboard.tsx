"use client";

import { useMemo } from "react";
import { Package, Box, AlertCircle, PackageCheck } from "lucide-react";
import { useEvents } from "@/lib/event-store";
import type { StaffUser } from "@/lib/types";
import { AppHeader } from "@/components/erp/app-shell";
import { EventsGrid } from "@/components/erp/dashboards/events-grid";
import { Kpi } from "@/components/erp/dashboards/kpi";

export function StoresDashboard({ user }: { user: StaffUser }) {
  const { events } = useEvents();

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
        title={`${user.full_name.split(" ")[0]} — Stores Desk`}
        subtitle="Indents · Receivables · Stock"
      />
      <main className="flex-1 px-7 py-7 space-y-8 overflow-x-hidden">
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <Kpi
            label="Open Indents"
            value={String(stats.openRequests)}
            hint="events awaiting stock"
            icon={Box}
            tone="brand"
          />
          <Kpi
            label="Short Lines"
            value={String(stats.shortLines)}
            hint="need urgent PO"
            icon={AlertCircle}
            tone={stats.shortLines > 0 ? "red" : "default"}
          />
          <Kpi
            label="Pending Lines"
            value={String(stats.pendingLines)}
            hint="not yet received"
            icon={Package}
            tone="amber"
          />
          <Kpi
            label="Received"
            value={String(stats.receivedLines)}
            hint="ready for kitchen"
            icon={PackageCheck}
            tone="green"
          />
        </section>

        <section>
          <div className="mb-4">
            <h2 className="font-heading italic text-2xl text-foreground leading-tight">Active Indents</h2>
            <p className="text-xs text-muted-foreground mt-1">
              Confirmed events from Sales. Open one to mark ingredients received / short / pending.
            </p>
          </div>
          <EventsGrid
            defaultTab="stores"
            filter={(e) => e.status !== "Draft"}
            emptyTitle="Nothing to stock yet"
            emptyBody="Sales hasn't confirmed any events yet. Indents arrive here as soon as they ship."
            hideCreateCta
          />
        </section>
      </main>
    </>
  );
}
