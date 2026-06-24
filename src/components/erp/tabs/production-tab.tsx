"use client";

import { useState, useMemo } from "react";
import { Save, Scale, ChefHat, CheckCircle2 } from "lucide-react";
import type { ComputedEvent, EventRec } from "@/lib/erp-types";
import { inr0, num, secColor } from "@/lib/compute";

interface Props {
  event: EventRec;
  computed: ComputedEvent;
  onUpdate: (patch: (e: EventRec) => EventRec) => void;
}

export function ProductionTab({ event, computed, onUpdate }: Props) {
  const allDishes = computed.sessions.flatMap((s) => s.dishes);
  const yields = event.yields ?? {};

  // local draft state for actual-yield inputs (commit on save)
  const [drafts, setDrafts] = useState<Record<string, string>>(() => {
    const d: Record<string, string> = {};
    for (const dish of allDishes) {
      const stored = yields[dish.code];
      d[dish.code] = stored && stored.actualKg > 0 ? String(stored.actualKg) : "";
    }
    return d;
  });

  function setActual(code: string, v: string) {
    setDrafts((d) => ({ ...d, [code]: v }));
  }

  function saveAll() {
    const next: Record<string, { estKg: number; actualKg: number; savedAt?: string }> = { ...yields };
    let saved = 0;
    for (const dish of allDishes) {
      const draft = drafts[dish.code];
      const actualKg = Number(draft) || 0;
      next[dish.code] = {
        estKg: dish.pending ? 0 : dish.reqYield,
        actualKg,
        savedAt: actualKg > 0 ? new Date().toISOString() : undefined,
      };
      if (actualKg > 0) saved++;
    }
    onUpdate((e) => ({ ...e, yields: next }));
    alert(`✓ Saved yields for ${saved} dish(es).`);
  }

  const stats = useMemo(() => {
    let estTotal = 0,
      actualTotal = 0,
      logged = 0;
    for (const d of allDishes) {
      if (d.pending) continue;
      estTotal += d.reqYield;
      const draft = drafts[d.code];
      const actual = Number(draft) || yields[d.code]?.actualKg || 0;
      if (actual > 0) {
        logged++;
        actualTotal += actual;
      }
    }
    const variance = estTotal > 0 ? ((actualTotal - estTotal) / estTotal) * 100 : 0;
    return { estTotal, actualTotal, logged, variance, total: allDishes.length };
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
        <h3 className="font-heading italic text-xl text-foreground">Menu not finalized yet</h3>
        <p className="text-sm text-muted-foreground mt-1.5 max-w-sm mx-auto">
          Sales is still building the menu. As soon as they send it, dishes show up here for yield logging.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      <header>
        <h2 className="font-heading italic text-3xl text-foreground leading-tight">
          Production — Yield Log
        </h2>
        <p className="text-sm text-muted-foreground mt-1 max-w-3xl">
          Menu from Sales (read-only). Est Yield is computed from each recipe&apos;s BOM. After cook, enter the actual kg.
        </p>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Dishes" value={`${stats.logged} / ${stats.total}`} hint="logged / total" tone="brand" />
        <Stat label="Est Total" value={`${stats.estTotal.toFixed(1)} kg`} hint="from BOMs" tone="default" />
        <Stat label="Actual Total" value={`${stats.actualTotal.toFixed(1)} kg`} hint="entered so far" tone="default" />
        <Stat
          label="Variance"
          value={`${stats.variance >= 0 ? "+" : ""}${stats.variance.toFixed(1)}%`}
          hint="actual vs est"
          tone={Math.abs(stats.variance) > 10 ? "amber" : "green"}
        />
      </div>

      <section className="bg-card border border-border rounded-xl card-lift overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-3 border-b border-border">
          <Scale className="h-4 w-4 text-brand" />
          <h3 className="text-sm font-bold text-foreground">Menu &amp; Yields</h3>
          <span className="text-xs text-muted-foreground ml-auto">
            {event.sessions[0]?.pax ?? 0} pax · {allDishes.length} dishes
          </span>
        </div>
        <div className="overflow-x-auto max-h-[640px] overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-muted-foreground text-[10px] uppercase tracking-wider sticky top-0 backdrop-blur-md">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Dish</th>
                <th className="text-left px-4 py-3 font-medium">Code</th>
                <th className="text-right px-4 py-3 font-medium">Est Yield (kg)</th>
                <th className="text-right px-4 py-3 font-medium">Actual Yield (kg)</th>
                <th className="text-right px-4 py-3 font-medium">Δ</th>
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
                  setActual={setActual}
                />
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card card-lift p-5 flex flex-wrap items-center gap-3 sticky bottom-3 backdrop-blur-md">
        <div className="flex-1 min-w-[200px]">
          <div className="text-xs font-bold text-foreground">Save yields</div>
          <div className="text-[11px] text-muted-foreground mt-0.5">
            Once you save, variance is tracked against the BOM estimate. You can update any time.
          </div>
        </div>
        <button
          onClick={saveAll}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-brand text-white hover:bg-brand-dark transition-colors text-sm font-semibold shadow-md shadow-brand/20 cursor-pointer"
        >
          <Save className="h-4 w-4" /> Save All Yields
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
  setActual,
}: {
  section: string;
  items: ComputedEvent["sessions"][number]["dishes"];
  drafts: Record<string, string>;
  yields: NonNullable<EventRec["yields"]>;
  setActual: (code: string, v: string) => void;
}) {
  return (
    <>
      <tr className="bg-muted/30">
        <td colSpan={5} className="px-4 py-1.5">
          <span className="inline-flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-sm" style={{ background: secColor(section) }} />
            <span className="text-[11px] font-bold uppercase tracking-wider text-foreground/80">{section}</span>
            <span className="text-[10px] text-muted-foreground">{items.length}</span>
          </span>
        </td>
      </tr>
      {items.map((d) => {
        const draft = drafts[d.code] ?? "";
        const actualKg = Number(draft) || yields[d.code]?.actualKg || 0;
        const estKg = d.pending ? 0 : d.reqYield;
        const variance = estKg > 0 && actualKg > 0 ? ((actualKg - estKg) / estKg) * 100 : null;
        const saved = (yields[d.code]?.actualKg ?? 0) > 0;
        return (
          <tr key={d.code} className="border-t border-border">
            <td className="px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="font-medium text-foreground">{d.name}</span>
                {saved && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-label="Saved" />}
              </div>
            </td>
            <td className="px-4 py-2.5">
              <code className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded font-mono">{d.code}</code>
            </td>
            <td className="px-4 py-2.5 text-right font-mono text-foreground/80">
              {d.pending ? <span className="text-amber-600 text-xs">no BOM</span> : num(estKg)}
            </td>
            <td className="px-4 py-2.5 text-right">
              <input
                type="number"
                step="0.1"
                min={0}
                value={draft}
                onChange={(e) => setActual(d.code, e.target.value)}
                placeholder="0"
                className="w-24 h-8 rounded-md border border-input bg-card px-2 text-right text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
              />
            </td>
            <td className="px-4 py-2.5 text-right">
              {variance === null ? (
                <span className="text-muted-foreground text-xs">—</span>
              ) : (
                <span
                  className={`text-xs font-bold font-mono ${
                    Math.abs(variance) > 15
                      ? "text-destructive"
                      : Math.abs(variance) > 5
                        ? "text-amber-600"
                        : "text-emerald-600"
                  }`}
                >
                  {variance >= 0 ? "+" : ""}
                  {variance.toFixed(1)}%
                </span>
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
  hint,
  tone = "default",
}: {
  label: string;
  value: string;
  hint: string;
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
    <div className="bg-card border border-border rounded-xl card-lift p-4">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">{label}</div>
      <div className={`text-2xl font-bold font-mono mt-1.5 ${toneCls}`}>{value}</div>
      <div className="text-[11px] text-muted-foreground mt-0.5 truncate">{hint}</div>
    </div>
  );
}
