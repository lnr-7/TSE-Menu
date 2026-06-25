"use client";

import { useMemo, useState } from "react";
import { Package, CheckCircle2, Download, Search, Send, Layers, List } from "lucide-react";
import jsPDF from "jspdf";
import type { ComputedEvent, EventRec } from "@/lib/erp-types";
import { inr0, num, getDepartment, type CuisineDept } from "@/lib/compute";

interface Props {
  event: EventRec;
  computed: ComputedEvent;
  onUpdate: (patch: (e: EventRec) => EventRec) => void;
}

type StockState = "in_stock" | "short" | "unset";
type ViewMode = "consolidated" | "department";

function getState(stockChecks: EventRec["stockChecks"], key: string): StockState {
  const v = stockChecks?.[key];
  if (!v) return "unset";
  return v.inStock ? "in_stock" : "short";
}

const DEPT_ORDER: CuisineDept[] = ["Indian", "Chinese", "Continental"];
const DEPT_COLORS: Record<CuisineDept, string> = {
  Indian: "#d97706",
  Chinese: "#dc2626",
  Continental: "#2563eb",
};

interface DeptDish {
  code: string;
  name: string;
  section: string;
  ingredients: Array<{ name: string; unit: string; rate: number; reqQty: number; cost: number }>;
}

interface DeptGroup {
  dept: CuisineDept;
  dishes: DeptDish[];
  totalCost: number;
}

export function StoresTab({ event, computed, onUpdate }: Props) {
  const indent = computed.indent;
  const stockChecks = event.stockChecks ?? {};
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | StockState>("all");
  const [view, setView] = useState<ViewMode>("consolidated");

  function setStock(key: string, inStock: boolean) {
    onUpdate((e) => ({
      ...e,
      stockChecks: {
        ...(e.stockChecks ?? {}),
        [key]: { inStock, checkedAt: new Date().toISOString() },
      },
    }));
  }

  function checkAllInStock() {
    const next = { ...(event.stockChecks ?? {}) };
    for (const ig of indent) {
      if (!next[ig.key]) next[ig.key] = { inStock: true, checkedAt: new Date().toISOString() };
    }
    onUpdate((e) => ({ ...e, stockChecks: next }));
  }

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return indent.filter((ig) => {
      if (q && !ig.name.toLowerCase().includes(q)) return false;
      const state = getState(stockChecks, ig.key);
      if (filter !== "all" && state !== filter) return false;
      return true;
    });
  }, [indent, query, filter, stockChecks]);

  const stats = useMemo(() => {
    let inStock = 0, short = 0, unset = 0, shortValue = 0;
    for (const ig of indent) {
      const state = getState(stockChecks, ig.key);
      if (state === "in_stock") inStock++;
      else if (state === "short") { short++; shortValue += ig.cost; }
      else unset++;
    }
    return { inStock, short, unset, shortValue, total: indent.length };
  }, [indent, stockChecks]);

  const deptGroups = useMemo((): DeptGroup[] => {
    const map: Record<CuisineDept, DeptDish[]> = { Indian: [], Chinese: [], Continental: [] };
    const allDishes = computed.sessions.flatMap((s) => s.dishes);
    for (const d of allDishes) {
      if (d.pending || d.ingredients.length === 0) continue;
      const dept = getDepartment(d.code);
      map[dept].push({
        code: d.code,
        name: d.name,
        section: d.section,
        ingredients: d.ingredients,
      });
    }
    return DEPT_ORDER
      .filter((dept) => map[dept].length > 0)
      .map((dept) => ({
        dept,
        dishes: map[dept],
        totalCost: map[dept].reduce((a, d) => a + d.ingredients.reduce((b, ig) => b + ig.cost, 0), 0),
      }));
  }, [computed.sessions]);

  function raiseIndent() {
    const shortItems = indent.filter((ig) => getState(stockChecks, ig.key) === "short");
    if (shortItems.length === 0) { alert("No short items."); return; }
    if (!confirm(`Raise indent for ${shortItems.length} short item(s)?`)) return;

    onUpdate((e) => ({
      ...e,
      indentRaised: { at: new Date().toISOString(), shortKeys: shortItems.map((ig) => ig.key) },
    }));

    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const W = doc.internal.pageSize.getWidth();
    const M = 40;
    let y = M;

    doc.setFillColor(217, 118, 6);
    doc.rect(0, 0, W, 80, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("times", "italic");
    doc.setFontSize(20);
    doc.text("Stock Indent — Purchase Order", M, 38);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`${new Date().toLocaleDateString("en-IN", { dateStyle: "long" })}  ·  ${event.id}`, M, 58);

    y = 110;
    doc.setTextColor(42, 31, 18);
    doc.setFont("times", "italic");
    doc.setFontSize(14);
    doc.text(event.name, M, y);
    y += 16;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(110, 96, 80);
    doc.text(`Event date: ${event.date}    ·    Venue: ${event.venue}    ·    Pax: ${computed.totalPax}`, M, y);
    y += 24;

    doc.setFillColor(232, 222, 200);
    doc.rect(M, y, W - 2 * M, 22, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(110, 96, 80);
    doc.text("INGREDIENT", M + 12, y + 14);
    doc.text("QTY", W - M - 200, y + 14);
    doc.text("UNIT", W - M - 130, y + 14);
    doc.text("RATE", W - M - 90, y + 14);
    doc.text("COST", W - M - 12, y + 14, { align: "right" });
    y += 22;

    doc.setTextColor(42, 31, 18);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    let total = 0;
    for (const ig of shortItems) {
      if (y > 760) { doc.addPage(); y = M; }
      doc.text(ig.name, M + 12, y + 14);
      doc.text(num(ig.qty), W - M - 200, y + 14);
      doc.text(ig.unit, W - M - 130, y + 14);
      doc.text(ig.rate.toFixed(2), W - M - 90, y + 14);
      doc.text(`Rs. ${Math.round(ig.cost).toLocaleString("en-IN")}`, W - M - 12, y + 14, { align: "right" });
      total += ig.cost;
      y += 18;
      doc.setDrawColor(232, 222, 200);
      doc.line(M, y, W - M, y);
    }

    y += 12;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Total Indent Value", M + 12, y + 14);
    doc.text(`Rs. ${Math.round(total).toLocaleString("en-IN")}`, W - M - 12, y + 14, { align: "right" });
    doc.save(`TSE-Indent-${event.id}-${event.date || "today"}.pdf`);
    alert(`Indent raised for ${shortItems.length} items. PDF downloaded.`);
  }

  if (indent.length === 0) {
    return (
      <div className="bg-card border border-dashed border-border rounded-2xl px-6 py-16 text-center">
        <div className="mx-auto w-12 h-12 rounded-full bg-brand/10 grid place-items-center mb-4">
          <Package className="h-5 w-5 text-brand" />
        </div>
        <h3 className="font-heading font-bold text-xl text-foreground">No ingredients yet</h3>
        <p className="text-sm text-muted-foreground mt-1.5 max-w-sm mx-auto">
          Menu has no dishes with BOM data, or Sales hasn&apos;t built the menu yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Total Lines" value={String(stats.total)} tone="default" />
        <StatCard label="In Stock" value={String(stats.inStock)} tone="green" />
        <StatCard label="Short" value={String(stats.short)} sub={stats.short > 0 ? inr0(stats.shortValue) : undefined} tone={stats.short > 0 ? "red" : "default"} />
        <StatCard label="Unchecked" value={String(stats.unset)} tone={stats.unset > 0 ? "amber" : "default"} />
      </div>

      {/* View toggle + filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-lg border border-border overflow-hidden">
          <button
            onClick={() => setView("consolidated")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              view === "consolidated" ? "bg-foreground text-background" : "bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            <List className="h-3.5 w-3.5" /> Consolidated
          </button>
          <button
            onClick={() => setView("department")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer border-l border-border ${
              view === "department" ? "bg-foreground text-background" : "bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            <Layers className="h-3.5 w-3.5" /> Department-wise
          </button>
        </div>

        {view === "consolidated" && (
          <>
            <div className="relative ml-auto">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search ingredient…"
                className="h-8 rounded-md border border-input bg-card pl-8 pr-3 text-xs focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand w-44"
              />
            </div>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as "all" | StockState)}
              className="h-8 rounded-md border border-input bg-card px-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand cursor-pointer"
            >
              <option value="all">All</option>
              <option value="unset">Unchecked</option>
              <option value="in_stock">In Stock</option>
              <option value="short">Short</option>
            </select>
            <button
              onClick={checkAllInStock}
              className="text-xs font-semibold px-2.5 py-1.5 rounded-md border border-border bg-card hover:bg-muted text-foreground transition-colors cursor-pointer"
            >
              ✓ All in Stock
            </button>
          </>
        )}
      </div>

      {/* Consolidated View */}
      {view === "consolidated" && (
        <ConsolidatedView
          items={filtered}
          stockChecks={stockChecks}
          setStock={setStock}
        />
      )}

      {/* Department-wise View */}
      {view === "department" && (
        <DepartmentView groups={deptGroups} />
      )}

      {/* Action bar */}
      <section className="rounded-xl border border-border bg-card/95 p-3 flex items-center justify-end gap-3 sticky bottom-3 backdrop-blur-md shadow-lg">
        {event.indentRaised && (
          <span className="text-[11px] font-semibold text-emerald-600 inline-flex items-center gap-1.5 mr-auto">
            <CheckCircle2 className="h-3.5 w-3.5" /> Indent raised
          </span>
        )}
        {stats.short > 0 && (
          <span className="text-xs text-muted-foreground mr-1">{inr0(stats.shortValue)} to procure</span>
        )}
        <button
          onClick={raiseIndent}
          disabled={stats.short === 0}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-brand text-white hover:bg-brand-dark disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold shadow-md shadow-brand/20 transition-colors cursor-pointer"
        >
          {event.indentRaised ? <Send className="h-4 w-4" /> : <Download className="h-4 w-4" />}
          {event.indentRaised ? "Re-raise" : "Raise Indent"}
        </button>
      </section>
    </div>
  );
}

/* ── Consolidated View ── */

function ConsolidatedView({
  items,
  stockChecks,
  setStock,
}: {
  items: ComputedEvent["indent"];
  stockChecks: NonNullable<EventRec["stockChecks"]>;
  setStock: (key: string, inStock: boolean) => void;
}) {
  return (
    <section className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="flex items-center gap-2 px-5 py-3 border-b border-border">
        <Package className="h-4 w-4 text-brand" />
        <h3 className="text-sm font-bold text-foreground">All Raw Materials (Consolidated)</h3>
        <span className="text-xs text-muted-foreground ml-auto">{items.length} ingredients</span>
      </div>
      <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-muted-foreground text-[10px] uppercase tracking-wider sticky top-0 z-10 backdrop-blur-md">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Ingredient</th>
              <th className="text-right px-4 py-3 font-medium">Qty</th>
              <th className="text-left px-4 py-3 font-medium">Unit</th>
              <th className="text-right px-4 py-3 font-medium">Est. Cost</th>
              <th className="text-center px-4 py-3 font-medium">Stock</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground text-sm">
                  No ingredients match your filter.
                </td>
              </tr>
            ) : (
              items.map((ig) => {
                const state = getState(stockChecks, ig.key);
                return (
                  <tr key={ig.key} className="border-t border-border">
                    <td className="px-4 py-2.5 font-medium text-foreground">{ig.name}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-foreground">{num(ig.qty)}</td>
                    <td className="px-4 py-2.5 text-foreground/70">{ig.unit}</td>
                    <td className="px-4 py-2.5 text-right font-mono text-foreground/80">{inr0(ig.cost)}</td>
                    <td className="px-4 py-2.5">
                      <div className="inline-flex gap-1 mx-auto">
                        <button
                          onClick={() => setStock(ig.key, true)}
                          className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors cursor-pointer ${
                            state === "in_stock"
                              ? "bg-emerald-600 text-white"
                              : "bg-muted text-muted-foreground hover:bg-emerald-100 hover:text-emerald-700"
                          }`}
                        >
                          ✓ In Stock
                        </button>
                        <button
                          onClick={() => setStock(ig.key, false)}
                          className={`px-2.5 py-1 rounded text-[11px] font-bold transition-colors cursor-pointer ${
                            state === "short"
                              ? "bg-destructive text-white"
                              : "bg-muted text-muted-foreground hover:bg-red-100 hover:text-destructive"
                          }`}
                        >
                          ⚠ Short
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* ── Department-wise View ── */

function DepartmentView({ groups }: { groups: DeptGroup[] }) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  function toggleDish(key: string) {
    setExpanded((p) => ({ ...p, [key]: !p[key] }));
  }

  if (groups.length === 0) {
    return (
      <div className="bg-card border border-dashed border-border rounded-xl px-6 py-12 text-center text-muted-foreground text-sm">
        No department data available.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {groups.map((g) => {
        const dishCount = g.dishes.length;
        const ingCount = g.dishes.reduce((a, d) => a + d.ingredients.length, 0);
        return (
          <section key={g.dept} className="bg-card border border-border rounded-xl overflow-hidden">
            {/* Department header */}
            <div className="flex items-center gap-3 px-5 py-3 border-b border-border">
              <span className="w-3 h-3 rounded-sm shrink-0" style={{ background: DEPT_COLORS[g.dept] }} />
              <h3 className="text-sm font-bold text-foreground">{g.dept} Department</h3>
              <span className="text-[10px] text-muted-foreground">
                {dishCount} dishes · {ingCount} ingredients
              </span>
              <span className="text-xs font-semibold text-brand ml-auto">{inr0(g.totalCost)}</span>
            </div>

            <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-muted-foreground text-[10px] uppercase tracking-wider sticky top-0 z-10 backdrop-blur-md">
                  <tr>
                    <th className="text-left px-4 py-2.5 font-medium">Ingredient</th>
                    <th className="text-right px-4 py-2.5 font-medium">Qty</th>
                    <th className="text-left px-4 py-2.5 font-medium">Unit</th>
                    <th className="text-right px-4 py-2.5 font-medium">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {g.dishes.map((dish) => {
                    const isOpen = expanded[`${g.dept}:${dish.code}`] ?? true;
                    const dishCost = dish.ingredients.reduce((a, ig) => a + ig.cost, 0);
                    return (
                      <DishBlock
                        key={dish.code}
                        dish={dish}
                        dishCost={dishCost}
                        deptColor={DEPT_COLORS[g.dept]}
                        isOpen={isOpen}
                        onToggle={() => toggleDish(`${g.dept}:${dish.code}`)}
                      />
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
    </div>
  );
}

function DishBlock({
  dish,
  dishCost,
  deptColor,
  isOpen,
  onToggle,
}: {
  dish: DeptDish;
  dishCost: number;
  deptColor: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      <tr
        className="border-t border-border bg-muted/20 cursor-pointer hover:bg-muted/40 transition-colors"
        onClick={onToggle}
      >
        <td className="px-4 py-2" colSpan={2}>
          <div className="flex items-center gap-2">
            <span
              className="text-[10px] w-4 h-4 rounded grid place-items-center font-bold shrink-0"
              style={{ background: deptColor + "20", color: deptColor }}
            >
              {isOpen ? "−" : "+"}
            </span>
            <span className="font-semibold text-foreground text-sm">{dish.name}</span>
            <code className="text-[9px] bg-muted text-muted-foreground px-1 py-0.5 rounded font-mono">{dish.code}</code>
            <span className="text-[10px] text-muted-foreground">{dish.ingredients.length} items</span>
          </div>
        </td>
        <td className="px-4 py-2 text-right text-[10px] text-muted-foreground">{dish.section}</td>
        <td className="px-4 py-2 text-right font-mono text-xs font-semibold text-foreground">{inr0(dishCost)}</td>
      </tr>
      {isOpen &&
        dish.ingredients.map((ig, i) => (
          <tr key={`${dish.code}-${i}`} className="border-t border-border/50">
            <td className="pl-10 pr-4 py-1.5 text-foreground/80 text-xs">{ig.name}</td>
            <td className="px-4 py-1.5 text-right font-mono text-xs text-foreground/80">{num(ig.reqQty)}</td>
            <td className="px-4 py-1.5 text-xs text-foreground/60">{ig.unit}</td>
            <td className="px-4 py-1.5 text-right font-mono text-xs text-foreground/60">{inr0(ig.cost)}</td>
          </tr>
        ))}
    </>
  );
}

/* ── Stat Card ── */

function StatCard({
  label,
  value,
  sub,
  tone = "default",
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: "brand" | "green" | "red" | "amber" | "default";
}) {
  const toneCls =
    tone === "brand" ? "text-brand"
    : tone === "green" ? "text-emerald-600 dark:text-emerald-400"
    : tone === "red" ? "text-destructive"
    : tone === "amber" ? "text-amber-600 dark:text-amber-400"
    : "text-foreground";
  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2">{label}</div>
      <div className={`text-2xl font-bold font-mono leading-none ${toneCls}`}>{value}</div>
      {sub && <div className="text-[10px] text-muted-foreground mt-1">{sub}</div>}
    </div>
  );
}
