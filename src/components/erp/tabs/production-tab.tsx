"use client";

import { useState, useMemo } from "react";
import { Save, Scale, ChefHat } from "lucide-react";
import type { ComputedEvent, EventRec } from "@/lib/erp-types";
import { num, inr0, secColor } from "@/lib/compute";

interface Props {
  event: EventRec;
  computed: ComputedEvent;
  onUpdate: (patch: (e: EventRec) => EventRec) => void;
}

type DraftRow = {
  chefYieldKg: string;
  actualKg: string;
  wastageKg: string;
};

const PORTION_MAP: Record<string, { grams: number; uom: string; note?: string }> = {
  "Curries Veg":     { grams: 150, uom: "g" },
  "Curries Non-Veg": { grams: 200, uom: "g" },
  "Dals & Sambhars": { grams: 150, uom: "g" },
  "Rice & Noodles":  { grams: 100, uom: "g" },
  "Accompaniments":  { grams: 100, uom: "g" },
  "Fresh Chutneys":  { grams: 25,  uom: "g" },
  "Indian Breads":   { grams: 120, uom: "g" },
  "Desserts":        { grams: 100, uom: "g" },
  "Biryanis":        { grams: 300, uom: "g" },
  "Salads":          { grams: 50,  uom: "g" },
};

export function ProductionTab({ event, computed, onUpdate }: Props) {
  const allDishes = computed.sessions.flatMap((s) => s.dishes);
  const yields = event.yields ?? {};

  const [drafts, setDrafts] = useState<Record<string, DraftRow>>(() => {
    const d: Record<string, DraftRow> = {};
    for (const dish of allDishes) {
      const stored = yields[dish.code];
      d[dish.code] = {
        chefYieldKg: stored?.chefYieldKg ? String(stored.chefYieldKg) : "",
        actualKg: stored?.actualKg ? String(stored.actualKg) : "",
        wastageKg: stored?.wastageKg ? String(stored.wastageKg) : "",
      };
    }
    return d;
  });

  function setField(code: string, field: keyof DraftRow, v: string) {
    setDrafts((d) => ({ ...d, [code]: { ...d[code], [field]: v } }));
  }

  function saveAll() {
    const next: EventRec["yields"] = { ...yields };
    let saved = 0;
    for (const dish of allDishes) {
      const draft = drafts[dish.code];
      if (!draft) continue;
      const chefYieldKg = Number(draft.chefYieldKg) || 0;
      const actualKg = Number(draft.actualKg) || 0;
      const wastageKg = Number(draft.wastageKg) || 0;
      const hasData = chefYieldKg > 0 || actualKg > 0 || wastageKg > 0;
      next![dish.code] = {
        estKg: dish.pending ? 0 : dish.reqYield,
        chefYieldKg,
        actualKg,
        wastageKg,
        savedAt: hasData ? new Date().toISOString() : undefined,
      };
      if (hasData) saved++;
    }
    onUpdate((e) => ({ ...e, yields: next }));
    alert(`Saved yields for ${saved} dish(es).`);
  }

  const stats = useMemo(() => {
    let estTotal = 0, chefTotal = 0, actualTotal = 0, wastageTotal = 0, consumptionTotal = 0, logged = 0, wastageCostTotal = 0;
    for (const d of allDishes) {
      if (d.pending) continue;
      estTotal += d.reqYield;
      const draft = drafts[d.code];
      const chefKg = Number(draft?.chefYieldKg) || yields[d.code]?.chefYieldKg || 0;
      const actual = Number(draft?.actualKg) || yields[d.code]?.actualKg || 0;
      const waste = Number(draft?.wastageKg) || yields[d.code]?.wastageKg || 0;
      if (chefKg > 0 || actual > 0) logged++;
      chefTotal += chefKg;
      actualTotal += actual;
      wastageTotal += waste;
      const consumption = actual > 0 ? Math.max(0, actual - waste) : 0;
      consumptionTotal += consumption;
      const costPerKg = d.reqYield > 0 ? d.cost / d.reqYield : 0;
      wastageCostTotal += waste * costPerKg;
    }
    const wastPct = actualTotal > 0 ? (wastageTotal / actualTotal) * 100 : 0;
    return { estTotal, chefTotal, actualTotal, wastageTotal, consumptionTotal, logged, wastPct, wastageCostTotal, total: allDishes.length };
  }, [allDishes, drafts, yields]);

  const bySection: Record<string, typeof allDishes> = {};
  for (const d of allDishes) {
    if (!bySection[d.section]) bySection[d.section] = [];
    bySection[d.section].push(d);
  }

  if (allDishes.length === 0) {
    return (
      <div className="bg-card border border-dashed border-border rounded-2xl px-6 py-16 text-center">
        <div className="mx-auto w-12 h-12 rounded-full bg-brand/10 grid place-items-center mb-4">
          <ChefHat className="h-5 w-5 text-brand" />
        </div>
        <h3 className="font-heading font-bold text-xl text-foreground">Menu not finalized yet</h3>
        <p className="text-sm text-muted-foreground mt-1.5 max-w-sm mx-auto">
          Sales is still building the menu. Dishes show up here once the menu is saved.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      {/* Stats strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Dishes" value={`${stats.logged} / ${stats.total}`} tone="brand" />
        <Stat label="Est. Total" value={`${stats.estTotal.toFixed(1)} kg`} tone="default" />
        <Stat label="Wastage" value={`${stats.wastageTotal.toFixed(1)} kg`} tone={stats.wastageTotal > 0 ? "red" : "default"} />
        <Stat label="Wastage Cost" value={inr0(stats.wastageCostTotal)} tone={stats.wastageCostTotal > 0 ? "red" : "default"} />
      </div>

      {/* Production table */}
      <section className="bg-card border border-border rounded-xl card-lift overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-3 border-b border-border">
          <Scale className="h-4 w-4 text-brand" />
          <h3 className="text-sm font-bold text-foreground">Production Yield Sheet</h3>
          <span className="text-xs text-muted-foreground ml-auto">
            {event.sessions[0]?.pax ?? 0} pax · {allDishes.length} dishes
          </span>
        </div>
        <div className="overflow-x-auto max-h-[640px] overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-muted-foreground text-[10px] uppercase tracking-wider sticky top-0 z-10 backdrop-blur-md">
              <tr>
                <th className="text-left px-3 py-3 font-medium">Item Name</th>
                <th className="text-left px-3 py-3 font-medium">Code</th>
                <th className="text-center px-3 py-3 font-medium">Portion<br /><span className="normal-case text-[9px] opacity-60">(per pax)</span></th>
                <th className="text-right px-3 py-3 font-medium">Est. Yield<br /><span className="normal-case text-[9px] opacity-60">(kg, auto)</span></th>
                <th className="text-right px-3 py-3 font-medium">Chef Yield<br /><span className="normal-case text-[9px] opacity-60">(kg)</span></th>
                <th className="text-right px-3 py-3 font-medium">Actual Yield<br /><span className="normal-case text-[9px] opacity-60">(kg)</span></th>
                <th className="text-right px-3 py-3 font-medium">Wastage<br /><span className="normal-case text-[9px] opacity-60">(kg)</span></th>
                <th className="text-right px-3 py-3 font-medium">Consumption<br /><span className="normal-case text-[9px] opacity-60">(kg, auto)</span></th>
                <th className="text-right px-3 py-3 font-medium">%<br /><span className="normal-case text-[9px] opacity-60">waste</span></th>
                <th className="text-right px-3 py-3 font-medium">Cost<br /><span className="normal-case text-[9px] opacity-60">(waste)</span></th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(bySection).map(([section, items]) => (
                <SectionRows
                  key={section}
                  section={section}
                  items={items}
                  drafts={drafts}
                  yields={yields}
                  setField={setField}
                />
              ))}
            </tbody>
            <tfoot className="bg-muted/30 border-t-2 border-border font-semibold text-xs">
              <tr>
                <td className="px-3 py-3 text-foreground" colSpan={2}>TOTAL</td>
                <td className="px-3 py-3" />
                <td className="px-3 py-3 text-right font-mono text-foreground">{num(stats.estTotal)}</td>
                <td className="px-3 py-3 text-right font-mono text-foreground">{stats.chefTotal > 0 ? num(stats.chefTotal) : "—"}</td>
                <td className="px-3 py-3 text-right font-mono text-foreground">{stats.actualTotal > 0 ? num(stats.actualTotal) : "—"}</td>
                <td className="px-3 py-3 text-right font-mono text-destructive">{stats.wastageTotal > 0 ? num(stats.wastageTotal) : "—"}</td>
                <td className="px-3 py-3 text-right font-mono text-foreground">{stats.consumptionTotal > 0 ? num(stats.consumptionTotal) : "—"}</td>
                <td className="px-3 py-3 text-right font-mono">
                  {stats.wastPct > 0 ? (
                    <span className={stats.wastPct > 10 ? "text-destructive" : stats.wastPct > 5 ? "text-amber-600" : "text-emerald-600"}>
                      {stats.wastPct.toFixed(1)}%
                    </span>
                  ) : "—"}
                </td>
                <td className="px-3 py-3 text-right font-mono text-destructive">{stats.wastageCostTotal > 0 ? inr0(stats.wastageCostTotal) : "—"}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Save bar */}
      <section className="rounded-xl border border-border bg-card/95 p-3 flex items-center justify-end gap-3 sticky bottom-3 backdrop-blur-md shadow-lg">
        <button
          onClick={saveAll}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-brand text-white hover:bg-brand-dark transition-colors text-sm font-semibold shadow-md shadow-brand/20 cursor-pointer"
        >
          <Save className="h-4 w-4" /> Save All
        </button>
      </section>
    </div>
  );
}

function SectionRows({
  section,
  items,
  drafts,
  yields,
  setField,
}: {
  section: string;
  items: ComputedEvent["sessions"][number]["dishes"];
  drafts: Record<string, DraftRow>;
  yields: NonNullable<EventRec["yields"]>;
  setField: (code: string, field: keyof DraftRow, v: string) => void;
}) {
  return (
    <>
      <tr className="bg-muted/30">
        <td colSpan={10} className="px-3 py-1.5">
          <span className="inline-flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-sm" style={{ background: secColor(section) }} />
            <span className="text-[11px] font-bold uppercase tracking-wider text-foreground/80">{section}</span>
            <span className="text-[10px] text-muted-foreground">{items.length}</span>
          </span>
        </td>
      </tr>
      {items.map((d) => {
        const draft = drafts[d.code] ?? { chefYieldKg: "", actualKg: "", wastageKg: "" };
        const estKg = d.pending ? 0 : d.reqYield;
        const actualKg = Number(draft.actualKg) || 0;
        const wastageKg = Number(draft.wastageKg) || 0;
        const consumption = actualKg > 0 ? Math.max(0, actualKg - wastageKg) : 0;
        const wastPct = actualKg > 0 && wastageKg > 0 ? (wastageKg / actualKg) * 100 : 0;
        const costPerKg = estKg > 0 ? d.cost / estKg : 0;
        const wastageCost = wastageKg * costPerKg;

        return (
          <tr key={d.code} className="border-t border-border">
            <td className="px-3 py-2">
              <span className="font-medium text-foreground text-sm">{d.name}</span>
            </td>
            <td className="px-3 py-2">
              <code className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded font-mono">{d.code}</code>
            </td>
            <td className="px-3 py-2 text-center text-xs font-mono text-foreground/70">
              {PORTION_MAP[d.section] ? (
                <span>{PORTION_MAP[d.section].grams}{PORTION_MAP[d.section].uom}</span>
              ) : (
                <span className="text-muted-foreground/50">—</span>
              )}
            </td>
            <td className="px-3 py-2 text-right font-mono text-foreground/80 text-sm">
              {d.pending ? <span className="text-amber-600 text-xs">no BOM</span> : num(estKg)}
            </td>
            <td className="px-3 py-2 text-right">
              <input
                type="number"
                step="0.1"
                min={0}
                value={draft.chefYieldKg}
                onChange={(e) => setField(d.code, "chefYieldKg", e.target.value)}
                placeholder="—"
                className="w-20 h-7 rounded-md border border-input bg-card px-2 text-right text-xs font-mono focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
              />
            </td>
            <td className="px-3 py-2 text-right">
              <input
                type="number"
                step="0.1"
                min={0}
                value={draft.actualKg}
                onChange={(e) => setField(d.code, "actualKg", e.target.value)}
                placeholder="—"
                className="w-20 h-7 rounded-md border border-input bg-card px-2 text-right text-xs font-mono focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
              />
            </td>
            <td className="px-3 py-2 text-right">
              <input
                type="number"
                step="0.1"
                min={0}
                value={draft.wastageKg}
                onChange={(e) => setField(d.code, "wastageKg", e.target.value)}
                placeholder="—"
                className="w-20 h-7 rounded-md border border-destructive/30 bg-card px-2 text-right text-xs font-mono focus:outline-none focus:ring-2 focus:ring-destructive/20 focus:border-destructive"
              />
            </td>
            <td className="px-3 py-2 text-right font-mono text-sm text-foreground/80">
              {consumption > 0 ? num(consumption) : <span className="text-muted-foreground/50">—</span>}
            </td>
            <td className="px-3 py-2 text-right">
              {wastPct > 0 ? (
                <span className={`text-xs font-bold font-mono ${
                  wastPct > 15 ? "text-destructive" : wastPct > 5 ? "text-amber-600" : "text-emerald-600"
                }`}>
                  {wastPct.toFixed(1)}%
                </span>
              ) : (
                <span className="text-muted-foreground/50 text-xs">—</span>
              )}
            </td>
            <td className="px-3 py-2 text-right font-mono text-sm">
              {wastageCost > 0 ? (
                <span className="text-destructive font-semibold">{inr0(wastageCost)}</span>
              ) : (
                <span className="text-muted-foreground/50">—</span>
              )}
            </td>
          </tr>
        );
      })}
    </>
  );
}

function Stat({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "brand" | "green" | "red" | "amber" | "default";
}) {
  const toneCls =
    tone === "brand"
      ? "text-brand"
      : tone === "green"
        ? "text-emerald-600 dark:text-emerald-400"
        : tone === "red"
          ? "text-destructive"
          : tone === "amber"
            ? "text-amber-600 dark:text-amber-400"
            : "text-foreground";
  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2">{label}</div>
      <div className={`text-2xl font-bold font-mono leading-none ${toneCls}`}>{value}</div>
    </div>
  );
}
