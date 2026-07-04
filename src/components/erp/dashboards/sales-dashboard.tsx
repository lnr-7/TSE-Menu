"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, TrendingUp, FileText, IndianRupee, Users } from "lucide-react";
import { useEvents } from "@/lib/event-store";
import { computeEvent, inr0 } from "@/lib/compute";
import type { StaffUser } from "@/lib/types";
import { AppHeader } from "@/components/erp/app-shell";
import { EventsGrid } from "@/components/erp/dashboards/events-grid";
import { Kpi } from "@/components/erp/dashboards/kpi";
import { HamburgerButton, SideDrawer } from "@/components/erp/side-drawer";

export function SalesDashboard({ user }: { user: StaffUser }) {
  const router = useRouter();
  const { events } = useEvents();
  const [statsOpen, setStatsOpen] = useState(false);

  const stats = useMemo(() => {
    let revenue = 0,
      totalCost = 0,
      totalPax = 0,
      pendingQuotes = 0,
      confirmed = 0,
      completed = 0;
    for (const e of events) {
      const c = computeEvent(e);
      revenue += c.ledger.sellingTotal;
      totalCost += c.ledger.production;
      totalPax += c.totalPax;
      const s = (e.status || "").toLowerCase();
      if (s.includes("draft")) pendingQuotes++;
      else if (s.includes("confirm")) confirmed++;
      else if (s.includes("complete")) completed++;
    }
    const margin = revenue - totalCost;
    const marginPct = revenue > 0 ? (margin / revenue) * 100 : 0;
    return { revenue, margin, marginPct, totalPax, pendingQuotes, confirmed, completed };
  }, [events]);

  return (
    <>
      <AppHeader
        title="Sales"
        subtitle={user.full_name}
        right={
          <div className="flex items-center gap-2">
            <HamburgerButton onClick={() => setStatsOpen(true)} label="Open stats" />
            <button
              onClick={() => router.push("/event/new")}
              className="inline-flex items-center gap-2 bg-gradient-to-b from-brand-light to-brand text-white hover:from-brand hover:to-brand-dark transition-all duration-300 px-4 py-2.5 rounded-lg shadow-lg shadow-brand/30 hover:shadow-brand/45 hover:-translate-y-0.5 text-sm font-bold cursor-pointer ring-1 ring-white/20"
            >
              <Plus className="h-4 w-4" /> New Quote
            </button>
          </div>
        }
      />
      <main className="flex-1 px-7 py-7 overflow-x-hidden">
        <EventsGrid />
      </main>

      <SideDrawer open={statsOpen} onClose={() => setStatsOpen(false)} title="Pipeline Stats">
        <div className="flex flex-col gap-3">
          <Kpi label="Revenue" value={inr0(stats.revenue)} icon={IndianRupee} tone="brand" />
          <Kpi
            label={`Margin · ${stats.marginPct.toFixed(0)}%`}
            value={inr0(stats.margin)}
            icon={TrendingUp}
            tone={stats.margin >= 0 ? "green" : "red"}
          />
          <Kpi label="Drafts" value={String(stats.pendingQuotes)} icon={FileText} tone="amber" />
          <Kpi label="Confirmed" value={String(stats.confirmed + stats.completed)} icon={Users} />
        </div>
      </SideDrawer>
    </>
  );
}
