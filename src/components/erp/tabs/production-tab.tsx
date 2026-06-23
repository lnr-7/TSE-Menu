"use client";

import { useMemo, useState } from "react";
import { Search, Plus, Check, Trash2, Scale, Package } from "lucide-react";
import type { ComputedEvent, EventRec } from "@/lib/erp-types";
import { RECIPE_MASTER } from "@/data/recipes";
import { SECTIONS, defaultCF, inr0, inr1, num, RECIPE_MAP, secColor } from "@/lib/compute";

interface Props {
  event: EventRec;
  computed: ComputedEvent;
  onUpdate: (patch: (e: EventRec) => EventRec) => void;
}

export function ProductionTab({ event, computed, onUpdate }: Props) {
  const [sessIdx, setSessIdx] = useState(0);
  const [query, setQuery] = useState("");
  const [filterSec, setFilterSec] = useState<string>("all");

  const session = event.sessions[sessIdx] ?? event.sessions[0];
  const compSess = computed.sessions[sessIdx] ?? computed.sessions[0];

  function toggleDish(code: string) {
    onUpdate((e) => ({
      ...e,
      sessions: e.sessions.map((s, i) => {
        if (i !== sessIdx) return s;
        const has = s.selectedDishCodes.includes(code);
        if (has) return { ...s, selectedDishCodes: s.selectedDishCodes.filter((c) => c !== code) };
        const cf = { ...s.consumptionFactors, [code]: defaultCF(RECIPE_MAP.get(code)?.section) };
        return { ...s, selectedDishCodes: [...s.selectedDishCodes, code], consumptionFactors: cf };
      }),
    }));
  }

  function setCF(code: string, v: number) {
    onUpdate((e) => ({
      ...e,
      sessions: e.sessions.map((s, i) =>
        i === sessIdx
          ? { ...s, consumptionFactors: { ...s.consumptionFactors, [code]: Math.max(0, Math.min(200, v)) } }
          : s,
      ),
    }));
  }

  function setPax(v: number) {
    onUpdate((e) => ({
      ...e,
      sessions: e.sessions.map((s, i) => (i === sessIdx ? { ...s, pax: Math.max(0, v) } : s)),
    }));
  }

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return RECIPE_MASTER.filter((r) => {
      if (filterSec !== "all" && r.section !== filterSec) return false;
      if (q && !r.name.toLowerCase().includes(q) && !r.code.toLowerCase().includes(q)) return false;
      return true;
    }).slice(0, 80);
  }, [query, filterSec]);

  if (!session || !compSess) {
    return <div className="text-sm text-muted-foreground">No sessions defined.</div>;
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="font-heading italic text-3xl text-foreground leading-tight">
          Production — Menu, Yield &amp; Indent
        </h2>
        <p className="text-sm text-muted-foreground mt-1 max-w-3xl">
          Head chef workspace. Select dishes per session, dial consumption factors (CF%) for batch sizing, send aggregated indent to stores.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {event.sessions.map((s, i) => {
          const on = i === sessIdx;
          return (
            <button
              key={s.id}
              onClick={() => setSessIdx(i)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
                on
                  ? "bg-brand/10 border-brand text-foreground"
                  : "bg-card border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {s.name}{" "}
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                {s.pax} pax · {s.selectedDishCodes.length} dishes
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-card border border-border rounded-xl card-lift p-4">
        <Field label="Session Name">
          <div className="text-sm font-semibold text-foreground mt-1">{session.name}</div>
        </Field>
        <Field label="Pax">
          <input
            type="number"
            value={session.pax}
            onChange={(e) => setPax(Number(e.target.value) || 0)}
            className="h-9 w-full rounded-md border border-input bg-card px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand font-mono"
          />
        </Field>
        <Field label="Food Cost / Pax">
          <div className="text-base font-bold font-mono text-brand mt-0.5">{inr0(compSess.costPerPax)}</div>
        </Field>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_440px] gap-5">
        <section className="bg-card border border-border rounded-xl card-lift overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-3 border-b border-border">
            <h3 className="text-sm font-bold text-foreground">Master Recipe Index</h3>
            <span className="text-xs text-muted-foreground ml-auto">
              {RECIPE_MASTER.length} dishes · click to add
            </span>
          </div>
          <div className="px-3 pt-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name or code…"
                className="h-9 w-full rounded-md border border-input bg-card pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
              />
            </div>
          </div>
          <div className="px-3 py-3 flex flex-wrap gap-1.5 border-b border-border">
            <Chip on={filterSec === "all"} onClick={() => setFilterSec("all")}>
              All <CountTag>{RECIPE_MASTER.length}</CountTag>
            </Chip>
            {SECTIONS.slice(0, 10).map((s) => (
              <Chip key={s.name} on={filterSec === s.name} onClick={() => setFilterSec(s.name)}>
                <span
                  className="inline-block w-2 h-2 rounded-sm"
                  style={{ background: s.color }}
                />
                {s.name} <CountTag>{s.count}</CountTag>
              </Chip>
            ))}
          </div>
          <div className="max-h-[520px] overflow-y-auto px-3 py-2 space-y-1">
            {filtered.map((r) => {
              const sel = session.selectedDishCodes.includes(r.code);
              return (
                <button
                  key={r.code}
                  onClick={() => toggleDish(r.code)}
                  className={`w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-lg border transition cursor-pointer ${
                    sel ? "bg-brand/10 border-brand/30" : "bg-card border-transparent hover:border-border hover:bg-muted/40"
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-foreground truncate">{r.name}</div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <code className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded font-mono">
                        {r.code}
                      </code>
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                        <span
                          className="inline-block w-2 h-2 rounded-sm"
                          style={{ background: secColor(r.section) }}
                        />
                        {r.section}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`w-7 h-7 rounded-md grid place-items-center text-xs flex-shrink-0 ${
                      sel ? "bg-brand text-white" : "bg-card border border-border text-muted-foreground"
                    }`}
                  >
                    {sel ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  </span>
                </button>
              );
            })}
            {filtered.length === 0 && (
              <div className="py-12 text-center text-sm text-muted-foreground">No matches.</div>
            )}
          </div>
        </section>

        <section className="bg-card border border-border rounded-xl card-lift overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-3 border-b border-border">
            <h3 className="text-sm font-bold text-foreground">Selected — {session.name}</h3>
            <span className="text-xs text-muted-foreground ml-auto">
              {session.selectedDishCodes.length} dishes · {inr0(compSess.foodCost)}
            </span>
          </div>
          <div className="max-h-[600px] overflow-y-auto">
            {compSess.dishes.length === 0 ? (
              <div className="py-12 text-center text-sm text-muted-foreground px-4">
                No dishes yet. Click items at left, or import a menu PDF in the Sales tab.
              </div>
            ) : (
              compSess.dishes.map((d) => (
                <div
                  key={d.code}
                  className="flex items-center gap-3 px-4 py-3 border-b border-border last:border-0"
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-foreground truncate">{d.name}</div>
                    <div className="flex items-center gap-2 mt-1 text-[10px] text-muted-foreground">
                      <code className="bg-muted text-muted-foreground px-1.5 py-0.5 rounded font-mono">
                        {d.code}
                      </code>
                      {!d.pending && (
                        <span>
                          ≈ {num(d.reqYield)} kg · {inr0(d.cost)}
                        </span>
                      )}
                      {d.pending && <span className="text-amber-600">no BOM</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="range"
                      min={20}
                      max={120}
                      value={d.cf}
                      onChange={(e) => setCF(d.code, Number(e.target.value))}
                      className="w-20 accent-brand"
                      title="CF %"
                    />
                    <div className="flex items-center border border-border rounded-md overflow-hidden">
                      <input
                        type="number"
                        min={0}
                        max={200}
                        value={d.cf}
                        onChange={(e) => setCF(d.code, Number(e.target.value) || 0)}
                        className="w-11 text-right px-1.5 py-1 text-xs font-mono bg-card focus:outline-none"
                      />
                      <span className="px-1.5 text-[10px] text-muted-foreground bg-muted">%</span>
                    </div>
                  </div>
                  <button
                    onClick={() => toggleDish(d.code)}
                    className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <section className="bg-card border border-border rounded-xl card-lift overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-3 border-b border-border">
          <Scale className="h-4 w-4 text-brand" />
          <h3 className="text-sm font-bold text-foreground">Yield Plan — {session.name}</h3>
          <span className="text-xs text-muted-foreground ml-auto">
            Output per dish at current CF · session pax: {session.pax}
          </span>
        </div>
        {compSess.dishes.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">No dishes yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-muted-foreground text-[10px] uppercase tracking-wider">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Dish</th>
                  <th className="text-left px-4 py-3 font-medium">Section</th>
                  <th className="text-right px-4 py-3 font-medium">CF</th>
                  <th className="text-right px-4 py-3 font-medium">Batch · 100 pax</th>
                  <th className="text-right px-4 py-3 font-medium">Yield (kg)</th>
                  <th className="text-right px-4 py-3 font-medium">Per Pax</th>
                  <th className="text-right px-4 py-3 font-medium">Live Cost</th>
                </tr>
              </thead>
              <tbody>
                {compSess.dishes.map((d) => {
                  const pax = session.pax || 0;
                  const perPaxG = d.pending || pax === 0 ? 0 : (d.reqYield * 1000) / pax;
                  return (
                    <tr key={d.code} className="border-t border-border">
                      <td className="px-4 py-2.5">
                        <div className="font-medium text-foreground">{d.name}</div>
                        <div className="text-[10px] text-muted-foreground mt-0.5 font-mono">{d.code}</div>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="inline-flex items-center gap-1.5 text-foreground/80 text-xs">
                          <span
                            className="inline-block w-2 h-2 rounded-sm"
                            style={{ background: secColor(d.section) }}
                          />
                          {d.section}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-foreground/80">{d.cf}%</td>
                      <td className="px-4 py-2.5 text-right font-mono text-muted-foreground">
                        {d.pending ? "—" : `${num(d.batch100 ?? 0)} kg`}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono font-bold text-foreground">
                        {d.pending ? "—" : `${num(d.reqYield)} kg`}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-foreground/80">
                        {d.pending ? "—" : `${num(perPaxG)} g`}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono font-bold text-brand">
                        {d.pending ? "—" : inr0(d.cost)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-border bg-muted/30 font-bold">
                  <td colSpan={4} className="px-4 py-3 text-foreground">
                    Session Total
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-foreground">
                    {num(compSess.dishes.reduce((a, d) => a + (d.pending ? 0 : d.reqYield), 0))} kg
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-foreground/80">
                    {session.pax > 0
                      ? `${num(compSess.dishes.reduce((a, d) => a + (d.pending ? 0 : d.reqYield * 1000), 0) / session.pax)} g/pax`
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-brand">
                    {inr0(compSess.dishes.reduce((a, d) => a + (d.pending ? 0 : d.cost), 0))}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>

      <section className="bg-card border border-border rounded-xl card-lift overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-3 border-b border-border">
          <Package className="h-4 w-4 text-brand" />
          <h3 className="text-sm font-bold text-foreground">Consolidated Ingredient Indent</h3>
          <span className="text-xs text-muted-foreground ml-auto">
            {computed.indent.length} ingredients · aggregated across all sessions
          </span>
        </div>
        <div className="max-h-[480px] overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-muted-foreground text-[10px] uppercase tracking-wider sticky top-0">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Ingredient</th>
                <th className="text-right px-4 py-3 font-medium">Qty</th>
                <th className="text-left px-4 py-3 font-medium">Unit</th>
                <th className="text-right px-4 py-3 font-medium">Rate</th>
                <th className="text-right px-4 py-3 font-medium">Cost</th>
              </tr>
            </thead>
            <tbody>
              {computed.indent.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">
                    No ingredients yet.
                  </td>
                </tr>
              ) : (
                computed.indent.slice(0, 50).map((ig) => (
                  <tr key={ig.key} className="border-t border-border">
                    <td className="px-4 py-2 font-medium text-foreground">{ig.name}</td>
                    <td className="px-4 py-2 text-right font-mono text-foreground">{num(ig.qty)}</td>
                    <td className="px-4 py-2 text-foreground/70">{ig.unit}</td>
                    <td className="px-4 py-2 text-right font-mono text-foreground/80">{inr1(ig.rate)}</td>
                    <td className="px-4 py-2 text-right font-mono font-bold text-foreground">{inr0(ig.cost)}</td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-border bg-muted/30 font-bold">
                <td colSpan={4} className="px-4 py-3 text-foreground">Raw Food Total</td>
                <td className="px-4 py-3 text-right font-mono text-brand">{inr0(computed.rawCost)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-medium">
        {label}
      </div>
      {children}
    </div>
  );
}

function Chip({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold transition-colors cursor-pointer ${
        on
          ? "bg-foreground text-background border-foreground"
          : "bg-card border-border text-muted-foreground hover:text-foreground hover:border-foreground/40"
      }`}
    >
      {children}
    </button>
  );
}

function CountTag({ children }: { children: React.ReactNode }) {
  return <span className="opacity-70 font-normal">({children})</span>;
}
