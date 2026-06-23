"use client";

import { useEffect, useState } from "react";
import {
  Calendar,
  IndianRupee,
  Users,
  TrendingUp,
  Plus,
} from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { DashboardPanel, Section } from "@/components/dashboard-panel";
import { SalesNewEvent } from "@/components/sales/new-event";
import { SalesQuote } from "@/components/sales/quote";
import { SalesWastage } from "@/components/sales/wastage";

type View =
  | { name: "dashboard" }
  | { name: "new" }
  | { name: "quote"; eventId: string }
  | { name: "wastage" };

function viewFromHash(): View {
  if (typeof window === "undefined") return { name: "dashboard" };
  const h = window.location.hash.replace("#", "");
  if (h === "new") return { name: "new" };
  if (h === "wastage") return { name: "wastage" };
  return { name: "dashboard" };
}

export function SalesContent() {
  const [view, setView] = useState<View>({ name: "dashboard" });

  useEffect(() => {
    setView(viewFromHash());
    function onHash() {
      setView(viewFromHash());
    }
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  function navigate(next: View) {
    setView(next);
    const map: Record<View["name"], string> = {
      dashboard: "",
      new: "#new",
      quote: "",
      wastage: "#wastage",
    };
    if (typeof window !== "undefined") {
      const hash = map[next.name];
      if (window.location.hash !== hash) window.history.replaceState(null, "", window.location.pathname + hash);
    }
  }

  if (view.name === "new")
    return (
      <SalesNewEvent
        onCancel={() => navigate({ name: "dashboard" })}
        onCreated={(id) => navigate({ name: "quote", eventId: id })}
      />
    );

  if (view.name === "quote")
    return (
      <SalesQuote
        eventId={view.eventId}
        onBack={() => navigate({ name: "dashboard" })}
      />
    );

  if (view.name === "wastage")
    return <SalesWastage onBack={() => navigate({ name: "dashboard" })} />;

  return (
    <div className="space-y-10">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-heading italic text-3xl text-foreground leading-tight">
            Sales Dashboard
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Foundation of the workflow — finalize menu &amp; quote, downstream teams get notified
          </p>
        </div>
        <button
          onClick={() => navigate({ name: "new" })}
          className="inline-flex items-center gap-2 bg-brand text-white hover:bg-brand-dark transition-colors px-4 py-2.5 rounded-lg shadow-md shadow-brand/20 text-sm font-semibold cursor-pointer"
        >
          <Plus className="h-4 w-4" /> New Event
        </button>
      </div>

      <Section title="Overview">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 lg:max-w-3xl lg:ml-auto">
          <StatCard icon={Calendar} value="—" label="Upcoming Events" />
          <StatCard icon={Users} value="—" label="Total Pax This Week" />
          <StatCard icon={IndianRupee} value="—" label="Confirmed Revenue" />
          <StatCard icon={TrendingUp} value="—" label="Conversion Rate" />
        </div>
      </Section>

      <Section title="Event Pipeline">
        <DashboardPanel title="All Events" badge="Live">
          <div className="px-6 py-16 text-center">
            <p className="text-sm text-muted-foreground">
              No events yet. Click <strong className="text-foreground">New Event</strong> to start.
            </p>
            <p className="text-xs text-muted-foreground/70 mt-2 max-w-md mx-auto">
              When a quote is saved, Kitchen Production gets the menu &amp; yields,
              Stores receives the raw-material requirement.
            </p>
          </div>
        </DashboardPanel>
      </Section>
    </div>
  );
}
