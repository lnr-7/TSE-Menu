"use client";

import { useEffect, useState } from "react";
import { Package, AlertTriangle, IndianRupee, Truck, Inbox } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { Section } from "@/components/dashboard-panel";
import { supabase } from "@/lib/supabase";

type View = "dashboard" | "requests" | "inventory" | "pos";

function viewFromHash(): View {
  if (typeof window === "undefined") return "dashboard";
  const h = window.location.hash.replace("#", "");
  if (h === "requests") return "requests";
  if (h === "inventory") return "inventory";
  if (h === "pos" || h === "purchase-orders") return "pos";
  return "dashboard";
}

export function StoresContent() {
  const [view, setView] = useState<View>("dashboard");

  useEffect(() => {
    setView(viewFromHash());
    function onHash() {
      setView(viewFromHash());
    }
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  if (view === "requests") return <StoresRequests />;
  if (view === "inventory") return <StoresInventory />;
  if (view === "pos") return <StoresPOs />;
  return <StoresDashboard />;
}

interface EventRow {
  id: number;
  client_name: string | null;
  event_date: string | null;
  venue_name: string | null;
  event_type: string | null;
  guaranteed_pax: number | null;
}

function StoresDashboard() {
  const [events, setEvents] = useState<EventRow[]>([]);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("events")
        .select("id, client_name, event_date, venue_name, event_type, guaranteed_pax")
        .order("event_date", { ascending: false })
        .limit(20);
      setEvents((data ?? []) as EventRow[]);
    })();
  }, []);

  return (
    <div className="space-y-10">
      <header>
        <h2 className="font-heading italic text-3xl text-foreground leading-tight">
          Stores Dashboard
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Events &amp; menus from Sales · raw-material requests from Kitchen
        </p>
      </header>

      <Section title="Overview">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <StatCard icon={Package} value="—" label="Items in Stock" />
          <StatCard icon={AlertTriangle} value="—" label="Low Stock" />
          <StatCard icon={IndianRupee} value="—" label="Stock Value" />
          <StatCard icon={Inbox} value="—" label="Pending Requests" />
        </div>
      </Section>

      <Section title="Upcoming Events">
        <div className="bg-card border border-border rounded-xl card-lift overflow-hidden">
          {events.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-muted-foreground">
              No events yet.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-muted-foreground text-[10px] uppercase tracking-wider">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Date</th>
                  <th className="text-left px-4 py-3 font-medium">Client</th>
                  <th className="text-left px-4 py-3 font-medium">Venue</th>
                  <th className="text-left px-4 py-3 font-medium">Type</th>
                  <th className="text-right px-4 py-3 font-medium">Pax</th>
                </tr>
              </thead>
              <tbody>
                {events.map((e) => (
                  <tr key={e.id} className="border-t border-border hover:bg-muted/40 transition-colors">
                    <td className="px-4 py-3 text-foreground">{e.event_date}</td>
                    <td className="px-4 py-3 font-medium text-foreground">{e.client_name}</td>
                    <td className="px-4 py-3 text-foreground/80">{e.venue_name}</td>
                    <td className="px-4 py-3">
                      <span className="inline-block rounded-full bg-brand/15 text-brand px-2 py-0.5 text-[10px] font-medium">
                        {e.event_type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-brand">{e.guaranteed_pax}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Section>
    </div>
  );
}

function StoresRequests() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-heading italic text-4xl text-foreground leading-tight">
          Material Requests
        </h1>
        <p className="text-sm text-muted-foreground mt-1.5">
          Raw-material requirements from Sales (when a quote is saved) and Kitchen (when stock is missing)
        </p>
      </header>
      <div className="bg-card border border-border rounded-xl card-lift px-6 py-16 text-center text-sm text-muted-foreground">
        No pending requests.
      </div>
    </div>
  );
}

function StoresInventory() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-heading italic text-4xl text-foreground leading-tight">Stock Inventory</h1>
        <p className="text-sm text-muted-foreground mt-1.5">
          Full list of items, categories, in-stock levels, min levels
        </p>
      </header>
      <div className="bg-card border border-border rounded-xl card-lift px-6 py-16 text-center text-sm text-muted-foreground">
        Inventory data not loaded yet.
      </div>
    </div>
  );
}

function StoresPOs() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-heading italic text-4xl text-foreground leading-tight">
          Purchase Orders
        </h1>
        <p className="text-sm text-muted-foreground mt-1.5">
          Orders raised to suppliers — status, ETA, value
        </p>
      </header>
      <div className="bg-card border border-border rounded-xl card-lift px-6 py-16 text-center text-sm text-muted-foreground">
        No purchase orders yet.
      </div>
    </div>
  );
}

void Truck;
