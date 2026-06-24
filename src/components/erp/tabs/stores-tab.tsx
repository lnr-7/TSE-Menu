"use client";

import { useMemo, useState } from "react";
import { Package, AlertCircle, CheckCircle2, Download, Search, Send } from "lucide-react";
import jsPDF from "jspdf";
import type { ComputedEvent, EventRec } from "@/lib/erp-types";
import { inr0, num } from "@/lib/compute";

interface Props {
  event: EventRec;
  computed: ComputedEvent;
  onUpdate: (patch: (e: EventRec) => EventRec) => void;
}

type StockState = "in_stock" | "short" | "unset";

function getState(stockChecks: EventRec["stockChecks"], key: string): StockState {
  const v = stockChecks?.[key];
  if (!v) return "unset";
  return v.inStock ? "in_stock" : "short";
}

export function StoresTab({ event, computed, onUpdate }: Props) {
  const indent = computed.indent;
  const stockChecks = event.stockChecks ?? {};
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | StockState>("all");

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
    let inStock = 0,
      short = 0,
      unset = 0,
      shortValue = 0;
    for (const ig of indent) {
      const state = getState(stockChecks, ig.key);
      if (state === "in_stock") inStock++;
      else if (state === "short") {
        short++;
        shortValue += ig.cost;
      } else unset++;
    }
    return { inStock, short, unset, shortValue, total: indent.length };
  }, [indent, stockChecks]);

  function raiseIndent() {
    const shortItems = indent.filter((ig) => getState(stockChecks, ig.key) === "short");
    if (shortItems.length === 0) {
      alert("No short items. Nothing to indent.");
      return;
    }
    if (!confirm(`Raise indent PO for ${shortItems.length} short item(s)? A printable indent will download.`)) {
      return;
    }

    onUpdate((e) => ({
      ...e,
      indentRaised: { at: new Date().toISOString(), shortKeys: shortItems.map((ig) => ig.key) },
    }));

    // Generate PDF indent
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
    doc.text(
      `${new Date().toLocaleDateString("en-IN", { dateStyle: "long" })}  ·  ${event.id}`,
      M,
      58,
    );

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

    // Header row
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
      if (y > 760) {
        doc.addPage();
        y = M;
      }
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
    alert(`✓ Indent raised for ${shortItems.length} items. PDF downloaded.`);
  }

  if (indent.length === 0) {
    return (
      <div className="bg-card border border-dashed border-border rounded-2xl px-6 py-16 text-center">
        <div className="mx-auto w-12 h-12 rounded-full bg-brand/10 grid place-items-center mb-4">
          <Package className="h-5 w-5 text-brand" />
        </div>
        <h3 className="font-heading italic text-xl text-foreground">No ingredients yet</h3>
        <p className="text-sm text-muted-foreground mt-1.5 max-w-sm mx-auto">
          Either the menu has no dishes with BOM data, or Sales hasn&apos;t built the menu yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      <header>
        <h2 className="font-heading italic text-3xl text-foreground leading-tight">
          Stores — Stock Check &amp; Indent
        </h2>
        <p className="text-sm text-muted-foreground mt-1 max-w-3xl">
          Ingredient list from the finalized menu. Mark each line as in stock or short. Raise an indent for short
          items to generate a printable PO.
        </p>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Stat label="Total Lines" value={String(stats.total)} hint="from menu BOM" tone="default" />
        <Stat label="In Stock" value={String(stats.inStock)} hint="ready to issue" tone="green" />
        <Stat label="Short" value={String(stats.short)} hint={inr0(stats.shortValue) + " to procure"} tone={stats.short > 0 ? "red" : "default"} />
        <Stat label="Unchecked" value={String(stats.unset)} hint="awaiting review" tone={stats.unset > 0 ? "amber" : "default"} />
      </div>

      <section className="bg-card border border-border rounded-xl card-lift overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 px-5 py-3 border-b border-border">
          <Package className="h-4 w-4 text-brand" />
          <h3 className="text-sm font-bold text-foreground">Ingredient List</h3>
          <div className="ml-auto flex items-center gap-2">
            <div className="relative">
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
              title="Mark all unchecked items as in stock"
            >
              ✓ All in Stock
            </button>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-muted-foreground text-[10px] uppercase tracking-wider sticky top-0 backdrop-blur-md">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Ingredient</th>
                <th className="text-right px-4 py-3 font-medium">Qty</th>
                <th className="text-left px-4 py-3 font-medium">Unit</th>
                <th className="text-right px-4 py-3 font-medium">Est. Cost</th>
                <th className="text-center px-4 py-3 font-medium">Stock</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((ig) => {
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
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground text-sm">
                    No ingredients match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card card-lift p-5 flex flex-wrap items-center gap-3 sticky bottom-3 backdrop-blur-md">
        <div className="flex-1 min-w-[200px]">
          <div className="text-xs font-bold text-foreground">
            {stats.short === 0 ? "Everything in stock" : `${stats.short} item(s) short — raise indent`}
          </div>
          <div className="text-[11px] text-muted-foreground mt-0.5">
            {stats.short === 0
              ? "Kitchen can proceed. No PO needed."
              : `Procurement value: ${inr0(stats.shortValue)}. PDF will list every short item with qty + rate.`}
          </div>
          {event.indentRaised && (
            <div className="text-[11px] text-emerald-600 mt-1 inline-flex items-center gap-1.5 font-semibold">
              <CheckCircle2 className="h-3 w-3" />
              Indent raised on {new Date(event.indentRaised.at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
            </div>
          )}
        </div>
        <button
          onClick={raiseIndent}
          disabled={stats.short === 0}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-brand text-white hover:bg-brand-dark disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold shadow-md shadow-brand/20 transition-colors cursor-pointer"
        >
          {event.indentRaised ? <Send className="h-4 w-4" /> : <Download className="h-4 w-4" />}
          {event.indentRaised ? "Re-raise Indent" : "Raise Indent (PDF)"}
        </button>
      </section>
    </div>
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
