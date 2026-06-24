"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Plus, TrendingUp, FileText, IndianRupee, Users } from "lucide-react";
import { useEvents } from "@/lib/event-store";
import { computeEvent, inr0 } from "@/lib/compute";
import type { StaffUser } from "@/lib/types";
import { AppHeader } from "@/components/erp/app-shell";
import { EventsGrid } from "@/components/erp/dashboards/events-grid";
import { Kpi } from "@/components/erp/dashboards/kpi";

export function SalesDashboard({ user }: { user: StaffUser }) {
  const router = useRouter();
  const { events } = useEvents();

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
        title={`Welcome, ${user.full_name.split(" ")[0]}`}
        subtitle="Sales · Quote & Margin Pipeline"
        right={
          <button
            onClick={() => router.push("/event/new")}
            className="inline-flex items-center gap-2 bg-brand text-white hover:bg-brand-dark transition-colors px-3.5 py-2 rounded-lg shadow-md shadow-brand/20 text-sm font-semibold cursor-pointer"
          >
            <Plus className="h-4 w-4" /> New Quote
          </button>
        }
      />
      <main className="flex-1 px-7 py-7 space-y-8 overflow-x-hidden">
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <Kpi
            label="Total Revenue"
            value={inr0(stats.revenue)}
            hint={`across ${stats.totalPax} pax`}
            icon={IndianRupee}
            tone="brand"
          />
          <Kpi
            label="Margin"
            value={inr0(stats.margin)}
            hint={`${stats.marginPct.toFixed(1)}% of revenue`}
            icon={TrendingUp}
            tone={stats.margin >= 0 ? "green" : "red"}
          />
          <Kpi
            label="Pending Quotes"
            value={String(stats.pendingQuotes)}
            hint="awaiting client decision"
            icon={FileText}
            tone="amber"
          />
          <Kpi
            label="Won Events"
            value={String(stats.confirmed + stats.completed)}
            hint={`${stats.confirmed} confirmed · ${stats.completed} done`}
            icon={Users}
            tone="default"
          />
        </section>

        <section>
          <div className="mb-4">
            <h2 className="font-heading italic text-2xl text-foreground leading-tight">
              Quote Pipeline
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Open events you&apos;re quoting. Click to refine menu, cost, or close the sale.
            </p>
          </div>
          <EventsGrid />
        </section>
      </main>
    </>
  );
}
