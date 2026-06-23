"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Users, IndianRupee, Percent, Search, ArrowLeft } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { StatCard } from "@/components/stat-card";
import { Section } from "@/components/dashboard-panel";
import { Input } from "@/components/ui/input";

interface EventRow {
  id: number | string;
  event_code?: string;
  client_name?: string;
  event_date?: string;
  venue_name?: string;
  event_type?: string;
  guaranteed_pax?: number;
  community_type?: string;
  venue_class?: string;
}

interface TopRow {
  wastage_cost: number;
  event_menu_items?: { menu_item_name?: string } | null;
}

interface Props {
  onBack: () => void;
}

export function SalesWastage({ onBack }: Props) {
  const [stat, setStat] = useState({ events: 0, pax: 0, cost: 0, avg: 0 });
  const [events, setEvents] = useState<EventRow[]>([]);
  const [top, setTop] = useState<TopRow[]>([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    (async () => {
      const { data: ev } = await supabase
        .from("events")
        .select("id, event_code, client_name, event_date, venue_name, event_type, guaranteed_pax, community_type, venue_class")
        .order("event_date", { ascending: false })
        .limit(200);
      const list = (ev ?? []) as EventRow[];
      const pax = list.reduce((s, e) => s + (Number(e.guaranteed_pax) || 0), 0);

      const { data: w } = await supabase
        .from("event_wastage")
        .select("wastage_cost, wastage_percentage")
        .limit(5000);
      const ws = (w ?? []) as { wastage_cost: number; wastage_percentage: number | null }[];
      const cost = ws.reduce((s, r) => s + (Number(r.wastage_cost) || 0), 0);
      const pct = ws.filter((r) => r.wastage_percentage != null).map((r) => Number(r.wastage_percentage));
      const avg = pct.length ? pct.reduce((a, b) => a + b, 0) / pct.length : 0;

      setStat({ events: list.length, pax, cost, avg });
      setEvents(list);

      const { data: t } = await supabase
        .from("event_wastage")
        .select("wastage_cost, event_menu_items(menu_item_name)")
        .order("wastage_cost", { ascending: false })
        .limit(5);
      setTop((t ?? []) as unknown as TopRow[]);
    })();
  }, []);

  const filtered = events.filter((r) => {
    const s = q.toLowerCase();
    if (!s) return true;
    return (
      r.client_name?.toLowerCase().includes(s) ||
      r.venue_name?.toLowerCase().includes(s) ||
      r.event_code?.toLowerCase().includes(s)
    );
  });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-foreground/80 hover:text-foreground transition-colors px-3 py-2 rounded-md border border-border bg-card hover:bg-muted cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" /> Dashboard
        </button>
      </div>

      <header>
        <h1 className="font-heading italic text-4xl text-foreground leading-tight">
          Wastage
        </h1>
        <p className="text-sm text-muted-foreground mt-1.5">
          Events recorded by Sales · wastage logged by Kitchen Production
        </p>
      </header>

      <Section title="Overview">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          <StatCard icon={CalendarDays} value={stat.events.toString()} label="Total Events" />
          <StatCard icon={Users} value={stat.pax.toLocaleString("en-IN")} label="Total Pax" />
          <StatCard icon={IndianRupee} value={`₹${Math.round(stat.cost).toLocaleString("en-IN")}`} label="Wastage Cost" />
          <StatCard icon={Percent} value={`${stat.avg.toFixed(1)}%`} label="Avg Wastage" />
        </div>
      </Section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Section title="Top 5 Wasted Items">
          <div className="bg-card border border-border rounded-xl card-lift p-5">
            {top.length === 0 ? (
              <p className="text-sm text-muted-foreground">No data yet</p>
            ) : (
              <ul className="divide-y divide-border">
                {top.map((r, i) => (
                  <li key={i} className="flex items-center justify-between py-2.5 text-sm">
                    <span className="text-foreground">{r.event_menu_items?.menu_item_name ?? "—"}</span>
                    <span className="font-mono text-brand">₹{Math.round(Number(r.wastage_cost) || 0).toLocaleString("en-IN")}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Section>

        <Section title="Recent Events">
          <div className="bg-card border border-border rounded-xl card-lift p-5">
            {events.length === 0 ? (
              <p className="text-sm text-muted-foreground">No events yet</p>
            ) : (
              <ul className="divide-y divide-border">
                {events.slice(0, 5).map((e) => (
                  <li key={e.id} className="py-2.5 flex items-center justify-between text-sm">
                    <div>
                      <div className="font-medium text-foreground">{e.client_name}</div>
                      <div className="text-xs text-muted-foreground">
                        {e.event_date} · {e.venue_name} · {e.event_type}
                      </div>
                    </div>
                    <span className="text-xs font-medium text-brand">{e.guaranteed_pax} pax</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Section>
      </div>

      <Section title="All Events">
        <div className="bg-card border border-border rounded-xl card-lift overflow-hidden">
          <div className="flex items-center gap-2 p-3 border-b border-border">
            <Search className="h-4 w-4 text-muted-foreground ml-2" />
            <Input
              placeholder="Search by client, venue, code…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="border-0 shadow-none focus-visible:ring-0 px-0"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-muted-foreground text-[10px] uppercase tracking-wider">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Date</th>
                  <th className="text-left px-4 py-3 font-medium">Client</th>
                  <th className="text-left px-4 py-3 font-medium">Venue</th>
                  <th className="text-left px-4 py-3 font-medium">Type</th>
                  <th className="text-left px-4 py-3 font-medium">Community</th>
                  <th className="text-left px-4 py-3 font-medium">Class</th>
                  <th className="text-right px-4 py-3 font-medium">Pax</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} className="border-t border-border hover:bg-muted/40 transition-colors">
                    <td className="px-4 py-3 text-foreground">{r.event_date}</td>
                    <td className="px-4 py-3 font-medium text-foreground">{r.client_name}</td>
                    <td className="px-4 py-3 text-foreground/80">{r.venue_name}</td>
                    <td className="px-4 py-3">
                      <span className="inline-block rounded-full bg-brand/15 text-brand px-2 py-0.5 text-[10px] font-medium">
                        {r.event_type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-foreground/70">{r.community_type ?? "—"}</td>
                    <td className="px-4 py-3 text-foreground/70">{r.venue_class ?? "—"}</td>
                    <td className="px-4 py-3 text-right font-medium text-brand">{r.guaranteed_pax}</td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                      No events
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </Section>
    </div>
  );
}
