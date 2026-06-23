"use client";

import { Package } from "lucide-react";
import type { ComputedEvent, EventRec } from "@/lib/erp-types";
import { inr0, num } from "@/lib/compute";

interface Props {
  event: EventRec;
  computed: ComputedEvent;
  onUpdate: (patch: (e: EventRec) => EventRec) => void;
}

export function StoresTab({ event, computed, onUpdate }: Props) {
  const stockStatus = event.stockStatus ?? {};
  const setStatus = (key: string, val: "received" | "short" | "pending") => {
    onUpdate((e) => ({ ...e, stockStatus: { ...(e.stockStatus ?? {}), [key]: val } }));
  };

  const stats = (() => {
    let received = 0,
      short = 0,
      pending = 0;
    for (const ig of computed.indent) {
      const s = stockStatus[ig.key] ?? "pending";
      if (s === "received") received++;
      else if (s === "short") short++;
      else pending++;
    }
    return { received, short, pending, total: computed.indent.length };
  })();

  return (
    <div className="space-y-7">
      <header>
        <h2 className="font-heading italic text-3xl text-foreground leading-tight">
          Stores — Indent &amp; Receivables
        </h2>
        <p className="text-sm text-muted-foreground mt-1 max-w-3xl">
          Stores team marks each ingredient as received, short or pending against the head chef&apos;s indent.
          Status feeds into the production go/no-go check.
        </p>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Box label="Total Lines" value={String(stats.total)} />
        <Box label="Received" value={String(stats.received)} tone="green" />
        <Box label="Short" value={String(stats.short)} tone="red" />
        <Box label="Pending" value={String(stats.pending)} tone="amber" />
      </div>

      <section className="bg-card border border-border rounded-xl card-lift overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-3 border-b border-border">
          <Package className="h-4 w-4 text-brand" />
          <h3 className="text-sm font-bold text-foreground">Ingredient Indent — Stock Check</h3>
          <span className="text-xs text-muted-foreground ml-auto">
            Update status as items arrive
          </span>
        </div>
        <div className="overflow-x-auto max-h-[560px] overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-muted-foreground text-[10px] uppercase tracking-wider sticky top-0">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Ingredient</th>
                <th className="text-right px-4 py-3 font-medium">Qty Required</th>
                <th className="text-left px-4 py-3 font-medium">Unit</th>
                <th className="text-right px-4 py-3 font-medium">Est. Cost</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {computed.indent.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">
                    No ingredients yet. Open the Production tab and add dishes first.
                  </td>
                </tr>
              ) : (
                computed.indent.map((ig) => {
                  const s = stockStatus[ig.key] ?? "pending";
                  return (
                    <tr key={ig.key} className="border-t border-border">
                      <td className="px-4 py-2.5 font-medium text-foreground">{ig.name}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-foreground">{num(ig.qty)}</td>
                      <td className="px-4 py-2.5 text-foreground/70">{ig.unit}</td>
                      <td className="px-4 py-2.5 text-right font-mono text-foreground/80">{inr0(ig.cost)}</td>
                      <td className="px-4 py-2.5">
                        <select
                          value={s}
                          onChange={(e) => setStatus(ig.key, e.target.value as "received" | "short" | "pending")}
                          className="text-xs px-2 py-1.5 rounded-md border border-input bg-card focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand cursor-pointer"
                        >
                          <option value="pending">⏳ Pending</option>
                          <option value="received">✓ Received</option>
                          <option value="short">⚠ Short</option>
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Box({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "green" | "red" | "amber";
}) {
  const toneCls =
    tone === "green"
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
    </div>
  );
}
