"use client";

import { useEffect, useState } from "react";
import { Camera, Save, Plus, ArrowLeft } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface EventRow {
  id: number;
  event_code: string | null;
  client_name: string | null;
  event_date: string | null;
  venue_name: string | null;
  event_type: string | null;
  guaranteed_pax: number | null;
  community_type: string | null;
  venue_class: string | null;
}

interface MenuItem {
  id: number;
  event_id: number;
  section_name: string;
  menu_item_name: string;
  planned_pax: number;
  est_kg: number | null;
}

interface WastageRow {
  menu_item_id: number;
  actual_kg: string;
  wastage_kg: string;
  cost: string;
}

export function KitchenWastageEntry() {
  const [events, setEvents] = useState<EventRow[]>([]);
  const [selected, setSelected] = useState<EventRow | null>(null);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [wastage, setWastage] = useState<Record<number, WastageRow>>({});

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("events")
        .select("id, event_code, client_name, event_date, venue_name, event_type, guaranteed_pax, community_type, venue_class")
        .order("event_date", { ascending: false })
        .limit(50);
      setEvents((data ?? []) as EventRow[]);
    })();
  }, []);

  async function pickEvent(ev: EventRow) {
    setSelected(ev);
    const { data } = await supabase
      .from("event_menu_items")
      .select("id, event_id, section_name, menu_item_name, planned_pax, est_kg")
      .eq("event_id", ev.id)
      .order("section_name");
    setItems((data ?? []) as MenuItem[]);
    setWastage({});
  }

  function setRow(id: number, field: keyof WastageRow, val: string) {
    setWastage((prev) => ({
      ...prev,
      [id]: { ...(prev[id] ?? { menu_item_id: id, actual_kg: "", wastage_kg: "", cost: "" }), [field]: val },
    }));
  }

  async function saveRow(id: number) {
    const row = wastage[id];
    if (!row) return;
    await supabase.from("event_wastage").insert({
      event_menu_item_id: id,
      wastage_quantity: Number(row.wastage_kg) || 0,
      wastage_cost: Number(row.cost) || 0,
    });
    alert("Saved");
  }

  if (!selected) {
    return (
      <div className="space-y-6">
        <header>
          <h1 className="font-heading font-bold text-4xl text-foreground leading-tight">Wastage Entry</h1>
          <p className="text-sm text-muted-foreground mt-1.5">
            Pick an event to log actual yields and wastage per menu item
          </p>
        </header>

        <div className="bg-card border border-border rounded-xl card-lift overflow-hidden">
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
                <tr
                  key={e.id}
                  onClick={() => pickEvent(e)}
                  className="border-t border-border hover:bg-brand/5 cursor-pointer transition-colors"
                >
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
              {events.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                    No events
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  const grouped = new Map<string, MenuItem[]>();
  for (const item of items) {
    const sec = item.section_name || "Other";
    if (!grouped.has(sec)) grouped.set(sec, []);
    grouped.get(sec)!.push(item);
  }
  const totalItems = items.length;

  return (
    <div className="space-y-6">
      <button
        onClick={() => setSelected(null)}
        className="inline-flex items-center gap-2 text-sm font-medium text-foreground/80 hover:text-foreground transition-colors px-3 py-2 rounded-md border border-border bg-card hover:bg-muted cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" /> All Events
      </button>

      <section className="bg-card border border-border rounded-xl card-lift p-6">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <h1 className="font-heading font-bold text-3xl text-foreground leading-tight">
              {selected.client_name}
            </h1>
            <div className="text-xs text-muted-foreground font-mono mt-1.5">{selected.event_code}</div>
          </div>
          <button className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-card hover:bg-muted text-sm font-medium transition-colors cursor-pointer">
            <Plus className="h-4 w-4" /> Add Items
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-3 text-sm">
          <Meta label="Date" value={selected.event_date ?? "—"} />
          <Meta label="Venue" value={selected.venue_name ?? "—"} />
          <Meta label="Type" value={selected.event_type ?? "—"} />
          <Meta label="Pax" value={String(selected.guaranteed_pax ?? "—")} />
          <Meta label="Community" value={selected.community_type ?? "—"} />
          <Meta label="Class" value={selected.venue_class ?? "—"} />
          <Meta label="Weather" value="—" />
          <Meta label="Items" value={String(totalItems)} />
        </div>

        <div className="flex items-center gap-2 mt-5">
          <span className="px-3 py-1.5 rounded-md bg-muted text-xs font-semibold text-foreground">
            Total Waste: 0 kg
          </span>
          <span className="px-3 py-1.5 rounded-md bg-brand/15 text-brand text-xs font-semibold">
            Cost: ₹0
          </span>
        </div>
      </section>

      {Array.from(grouped.entries()).map(([section, sectionItems]) => (
        <section key={section} className="bg-card border border-border rounded-xl card-lift overflow-hidden">
          <div
            className="px-5 py-3 text-white flex items-center justify-between"
            style={{ background: "var(--color-brand-brown, #4A3422)" }}
          >
            <span className="text-xs font-bold uppercase tracking-[0.2em]">{section}</span>
            <span className="text-[10px] opacity-80">{sectionItems.length} items</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-muted-foreground text-[10px] uppercase tracking-wider">
                <tr>
                  <th className="text-left px-4 py-2.5 font-medium">Item · Planned</th>
                  <th className="text-center px-3 py-2.5 font-medium">Est. Kg</th>
                  <th className="text-center px-3 py-2.5 font-medium">Actual Kg</th>
                  <th className="text-center px-3 py-2.5 font-medium">Wastage Kg</th>
                  <th className="text-center px-3 py-2.5 font-medium">Consumed</th>
                  <th className="text-center px-3 py-2.5 font-medium">Cost ₹</th>
                  <th className="text-center px-3 py-2.5 font-medium">Waste %</th>
                  <th className="text-center px-3 py-2.5 font-medium">Photo</th>
                  <th className="text-center px-3 py-2.5 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {sectionItems.map((it) => {
                  const w = wastage[it.id] ?? { menu_item_id: it.id, actual_kg: "", wastage_kg: "", cost: "" };
                  const actual = Number(w.actual_kg) || 0;
                  const wkg = Number(w.wastage_kg) || 0;
                  const consumed = actual > 0 && wkg >= 0 ? Math.max(actual - wkg, 0) : null;
                  const pct = actual > 0 ? (wkg / actual) * 100 : null;
                  return (
                    <tr key={it.id} className="border-t border-border">
                      <td className="px-4 py-2.5">
                        <div className="font-medium text-foreground">{it.menu_item_name}</div>
                        <div className="text-[10px] text-muted-foreground">{it.planned_pax} pax</div>
                      </td>
                      <td className="px-3 py-2.5 text-center text-foreground/80 font-mono">
                        {it.est_kg ?? "—"}
                      </td>
                      <td className="px-3 py-2.5">
                        <NumCell value={w.actual_kg} onChange={(v) => setRow(it.id, "actual_kg", v)} />
                      </td>
                      <td className="px-3 py-2.5">
                        <NumCell value={w.wastage_kg} onChange={(v) => setRow(it.id, "wastage_kg", v)} />
                      </td>
                      <td className="px-3 py-2.5 text-center text-foreground/70 font-mono">
                        {consumed === null ? "—" : consumed.toFixed(2)}
                      </td>
                      <td className="px-3 py-2.5">
                        <NumCell value={w.cost} onChange={(v) => setRow(it.id, "cost", v)} />
                      </td>
                      <td className="px-3 py-2.5 text-center text-foreground/70 font-mono">
                        {pct === null ? "—" : `${pct.toFixed(1)}%`}
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <button className="p-2 rounded-md bg-muted hover:bg-brand/10 transition-colors cursor-pointer">
                          <Camera className="h-3.5 w-3.5 text-foreground/60" />
                        </button>
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <button
                          onClick={() => saveRow(it.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-white text-xs font-semibold transition-colors cursor-pointer"
                          style={{ background: "var(--color-brand-dark, #A76D12)" }}
                        >
                          <Save className="h-3 w-3" /> Save
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      {items.length === 0 && (
        <div className="bg-card border border-border rounded-xl card-lift p-10 text-center text-sm text-muted-foreground">
          No menu items for this event yet. Sales must save the menu first.
        </div>
      )}
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground">{label}</div>
      <div className="text-foreground font-medium mt-0.5">{value}</div>
    </div>
  );
}

function NumCell({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      type="number"
      step="0.01"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-20 text-center px-2 py-1.5 rounded-md border border-input bg-muted/30 focus:bg-card focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand text-sm font-mono"
    />
  );
}
