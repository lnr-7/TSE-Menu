"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  FileText,
  Send,
  Download,
  X,
  Loader2,
  CheckCircle2,
  Search,
  Plus,
  Trash2,
  ChefHat,
} from "lucide-react";
import type { ComputedEvent, EventRec, EventCategory } from "@/lib/erp-types";
import { RECIPE_MASTER } from "@/data/recipes";
import {
  defaultCF,
  inr0,
  matchDishLine,
  RECIPE_MAP,
  SECTIONS,
  secColor,
  type DishMatch,
} from "@/lib/compute";
import { exportQuotePdf } from "@/lib/pdf-export";
import { exportMenuPdf } from "@/lib/pdf-menu-export";

interface Props {
  event: EventRec;
  computed: ComputedEvent;
  onUpdate: (patch: (e: EventRec) => EventRec) => void;
}

export function SalesTab({ event, computed, onUpdate }: Props) {
  const totalPax = computed.totalPax;
  const costPerPlate = totalPax > 0 ? computed.ledger.production / totalPax : 0;
  const sellPerPlate = event.ledger.sellingPricePerPax || 0;
  const marginPerPlate = sellPerPlate - costPerPlate;
  const marginPct = sellPerPlate > 0 ? (marginPerPlate / sellPerPlate) * 100 : 0;
  const isProfit = marginPerPlate >= 0;

  const totalDishes = event.sessions.reduce((a, s) => a + s.selectedDishCodes.length, 0);

  function downloadQuotePdf() {
    if (totalDishes === 0) {
      alert("Add at least one dish to the menu before exporting the quote.");
      return;
    }
    exportQuotePdf(event, computed);
  }

  function downloadMenuPdf() {
    if (totalDishes === 0) {
      alert("Add at least one dish to the menu before exporting.");
      return;
    }
    exportMenuPdf(event, computed);
  }

  function sendToTeams() {
    if (totalDishes === 0) {
      alert("Menu is empty. Add dishes before sending to teams.");
      return;
    }
    if (sellPerPlate === 0) {
      if (!confirm("Selling price is ₹0. Send anyway? (Margin will be negative.)")) return;
    }
    if (!confirm("Confirm event and ship to Kitchen + Stores? They will see it in their dashboards.")) return;
    onUpdate((e) => ({ ...e, status: "Confirmed" }));
    alert("✓ Sent. Kitchen and Stores can now see this event in their dashboards.");
  }

  const sent = event.status === "Confirmed" || event.status === "In Progress" || event.status === "Completed";

  return (
    <div className="space-y-6 pb-24">
      <EventDetailsCard event={event} onUpdate={onUpdate} />

      <MenuBuilder event={event} onUpdate={onUpdate} />

      {totalDishes > 0 && (
        <SelectedDishesPanel event={event} computed={computed} onUpdate={onUpdate} />
      )}

      <CostPreview
        event={event}
        computed={computed}
        costPerPlate={costPerPlate}
        sellPerPlate={sellPerPlate}
        marginPerPlate={marginPerPlate}
        marginPct={marginPct}
        isProfit={isProfit}
        onUpdate={onUpdate}
      />

      <section className="rounded-xl border border-border glass-heavy p-3.5 flex flex-wrap items-center justify-end gap-3 sticky bottom-3 shadow-xl card-lift-lg">
        {sent && (
          <span className="text-[11px] font-bold text-emerald-600 inline-flex items-center gap-1.5 mr-auto">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-soft" />
            <CheckCircle2 className="h-3.5 w-3.5" /> Sent to teams
          </span>
        )}
        <button
          onClick={downloadMenuPdf}
          disabled={totalDishes === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-card hover:bg-muted hover:border-foreground/20 disabled:opacity-40 disabled:cursor-not-allowed text-sm font-bold text-foreground transition-all duration-200 cursor-pointer group"
        >
          <FileText className="h-4 w-4 group-hover:scale-110 transition-transform" /> Menu PDF
        </button>
        <button
          onClick={downloadQuotePdf}
          disabled={totalDishes === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-card hover:bg-muted hover:border-foreground/20 disabled:opacity-40 disabled:cursor-not-allowed text-sm font-bold text-foreground transition-all duration-200 cursor-pointer group"
        >
          <Download className="h-4 w-4 group-hover:scale-110 transition-transform" /> Quote PDF
        </button>
        <button
          onClick={sendToTeams}
          disabled={totalDishes === 0}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-white text-sm font-bold shadow-lg transition-all duration-300 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed hover:-translate-y-0.5 ${
            sent
              ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/25"
              : "bg-brand hover:bg-brand-dark shadow-brand/30 hover:shadow-brand/50"
          }`}
        >
          {sent ? (
            <>
              <CheckCircle2 className="h-4 w-4" /> Re-send to Teams
            </>
          ) : (
            <>
              <Send className="h-4 w-4" /> Send to Teams
            </>
          )}
        </button>
      </section>
    </div>
  );
}

/* ───── Event details ───── */

function EventDetailsCard({
  event,
  onUpdate,
}: {
  event: EventRec;
  onUpdate: (patch: (e: EventRec) => EventRec) => void;
}) {
  const session = event.sessions[0];
  const setField = <K extends keyof EventRec>(k: K, v: EventRec[K]) =>
    onUpdate((e) => ({ ...e, [k]: v }));

  const setPax = (v: number) =>
    onUpdate((e) => ({
      ...e,
      sessions: e.sessions.map((s, i) => (i === 0 ? { ...s, pax: Math.max(0, v) } : s)),
    }));

  return (
    <section className="bg-card border border-border rounded-xl p-5 card-lift animate-fade-in-up">
      <h3 className="text-sm font-bold text-foreground mb-5 flex items-center gap-2">
        <span className="w-1 h-4 rounded-full bg-brand" />
        Event Details
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Field label="Event Name">
          <input
            type="text"
            value={event.name}
            onChange={(e) => setField("name", e.target.value)}
            className={inpCls}
          />
        </Field>
        <Field label="Client Name">
          <input
            type="text"
            value={event.client}
            onChange={(e) => setField("client", e.target.value)}
            className={inpCls}
          />
        </Field>
        <Field label="Date">
          <input
            type="date"
            value={event.date}
            onChange={(e) => setField("date", e.target.value)}
            className={inpCls}
          />
        </Field>
        <Field label="Venue">
          <input
            type="text"
            value={event.venue}
            onChange={(e) => setField("venue", e.target.value)}
            className={inpCls}
          />
        </Field>
        <Field label="Event Type">
          <select
            value={event.type}
            onChange={(e) => setField("type", e.target.value)}
            className={`${inpCls} cursor-pointer`}
          >
            {["Wedding", "Sangeet", "Reception", "Engagement", "Ceremony", "Corporate", "Conference", "BirthdayParty", "Social", "Other"].map(
              (t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ),
            )}
          </select>
        </Field>
        <Field label="Category">
          <select
            value={event.category}
            onChange={(e) => setField("category", e.target.value as EventCategory)}
            className={`${inpCls} cursor-pointer`}
          >
            <option value="Standard">Standard</option>
            <option value="Premium">Premium</option>
            <option value="Ultra Premium">Ultra Premium</option>
          </select>
        </Field>
        <Field label="Pax (Headcount)">
          <input
            type="number"
            min={1}
            value={session?.pax ?? 0}
            onChange={(e) => setPax(Number(e.target.value) || 0)}
            className={`${inpCls} font-mono`}
          />
        </Field>
        <Field label="Session Time">
          <div className="flex gap-2 items-center">
            <input
              type="time"
              value={session?.startTime || ""}
              onChange={(ev) =>
                onUpdate((e) => ({
                  ...e,
                  sessions: e.sessions.map((s, i) =>
                    i === 0 ? { ...s, startTime: ev.target.value } : s,
                  ),
                }))
              }
              className={inpCls}
            />
            <span className="text-xs text-muted-foreground">to</span>
            <input
              type="time"
              value={session?.endTime || ""}
              onChange={(ev) =>
                onUpdate((e) => ({
                  ...e,
                  sessions: e.sessions.map((s, i) =>
                    i === 0 ? { ...s, endTime: ev.target.value } : s,
                  ),
                }))
              }
              className={inpCls}
            />
          </div>
        </Field>
      </div>
    </section>
  );
}

const inpCls =
  "h-10 w-full rounded-lg border border-input bg-card px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand transition-all duration-200 hover:border-foreground/20";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-bold mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}

/* ───── Menu builder (Manual + PDF tabs) ───── */

function MenuBuilder({
  event,
  onUpdate,
}: {
  event: EventRec;
  onUpdate: (patch: (e: EventRec) => EventRec) => void;
}) {
  const [mode, setMode] = useState<"manual" | "pdf">("manual");
  const totalDishes = event.sessions.reduce((a, s) => a + s.selectedDishCodes.length, 0);

  return (
    <section className="bg-card border border-border rounded-xl card-lift overflow-hidden animate-fade-in-up">
      <div className="flex flex-wrap items-center gap-3 px-5 py-3.5 border-b border-border">
        <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-brand" />
          Menu
        </h3>
        <span className="text-xs text-muted-foreground font-medium">
          {totalDishes === 0 ? "Empty" : `${totalDishes} dishes`}
        </span>
        <div className="ml-auto inline-flex p-0.5 rounded-md bg-muted gap-0.5">
          <button
            onClick={() => setMode("manual")}
            className={`px-3 py-1.5 rounded text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
              mode === "manual" ? "bg-brand text-white" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Manual
          </button>
          <button
            onClick={() => setMode("pdf")}
            className={`px-3 py-1.5 rounded text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
              mode === "pdf" ? "bg-brand text-white" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            PDF Upload
          </button>
        </div>
      </div>

      <div className="p-5">
        {mode === "manual" ? <ManualBuilder event={event} onUpdate={onUpdate} /> : <PDFImportPanel event={event} onUpdate={onUpdate} />}
      </div>
    </section>
  );
}

function ManualBuilder({
  event,
  onUpdate,
}: {
  event: EventRec;
  onUpdate: (patch: (e: EventRec) => EventRec) => void;
}) {
  const [query, setQuery] = useState("");
  const [filterSec, setFilterSec] = useState<string>("all");
  const targetSessionId = event.sessions[0]?.id ?? "";

  function toggleDish(code: string) {
    onUpdate((e) => ({
      ...e,
      sessions: e.sessions.map((s) => {
        if (s.id !== targetSessionId) return s;
        const has = s.selectedDishCodes.includes(code);
        if (has)
          return { ...s, selectedDishCodes: s.selectedDishCodes.filter((c) => c !== code) };
        const cf = { ...s.consumptionFactors, [code]: defaultCF(RECIPE_MAP.get(code)?.section) };
        return { ...s, selectedDishCodes: [...s.selectedDishCodes, code], consumptionFactors: cf };
      }),
    }));
  }

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return RECIPE_MASTER.filter((r) => {
      if (filterSec !== "all" && r.section !== filterSec) return false;
      if (q && !r.name.toLowerCase().includes(q) && !r.code.toLowerCase().includes(q)) return false;
      return true;
    }).slice(0, 60);
  }, [query, filterSec]);

  const selected = new Set(event.sessions.flatMap((s) => s.selectedDishCodes));

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search dishes by name or code…"
          className="h-10 w-full rounded-md border border-input bg-card pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
        />
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Chip on={filterSec === "all"} onClick={() => setFilterSec("all")}>
          All <CountTag>{RECIPE_MASTER.length}</CountTag>
        </Chip>
        {SECTIONS.slice(0, 10).map((s) => (
          <Chip key={s.name} on={filterSec === s.name} onClick={() => setFilterSec(s.name)}>
            <span className="inline-block w-2 h-2 rounded-sm" style={{ background: s.color }} />
            {s.name} <CountTag>{s.count}</CountTag>
          </Chip>
        ))}
      </div>
      <div className="max-h-[420px] overflow-y-auto -mx-2 px-2">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
          {filtered.map((r) => {
            const on = selected.has(r.code);
            return (
              <button
                key={r.code}
                onClick={() => toggleDish(r.code)}
                className={`text-left flex items-center gap-3 px-3 py-2 rounded-md border transition cursor-pointer ${
                  on
                    ? "bg-brand/10 border-brand/40"
                    : "bg-card border-transparent hover:border-border hover:bg-muted/40"
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm text-foreground truncate">{r.name}</div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <code className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded font-mono">
                      {r.code}
                    </code>
                    <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <span className="inline-block w-2 h-2 rounded-sm" style={{ background: secColor(r.section) }} />
                      {r.section}
                    </span>
                  </div>
                </div>
                <span
                  className={`w-7 h-7 rounded-md grid place-items-center flex-shrink-0 ${
                    on ? "bg-brand text-white" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {on ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                </span>
              </button>
            );
          })}
        </div>
        {filtered.length === 0 && (
          <div className="py-12 text-center text-sm text-muted-foreground">No recipes match.</div>
        )}
      </div>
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

/* ───── Selected dishes panel ───── */

function SelectedDishesPanel({
  event,
  computed,
  onUpdate,
}: {
  event: EventRec;
  computed: ComputedEvent;
  onUpdate: (patch: (e: EventRec) => EventRec) => void;
}) {
  const targetSessionId = event.sessions[0]?.id ?? "";
  const dishes = computed.sessions[0]?.dishes ?? [];

  const bySection: Record<string, typeof dishes> = {};
  for (const d of dishes) {
    if (!bySection[d.section]) bySection[d.section] = [];
    bySection[d.section].push(d);
  }

  function remove(code: string) {
    onUpdate((e) => ({
      ...e,
      sessions: e.sessions.map((s) =>
        s.id === targetSessionId
          ? { ...s, selectedDishCodes: s.selectedDishCodes.filter((c) => c !== code) }
          : s,
      ),
    }));
  }

  return (
    <section className="bg-card border border-border rounded-xl card-lift overflow-hidden animate-fade-in-up">
      <div className="flex items-center gap-2 px-5 py-3.5 border-b border-border">
        <ChefHat className="h-4 w-4 text-brand" />
        <h3 className="text-sm font-bold text-foreground">Selected Menu ({dishes.length})</h3>
        <span className="text-xs text-muted-foreground font-semibold ml-auto">{inr0(computed.sessions[0]?.foodCost ?? 0)} raw cost</span>
      </div>
      <div className="divide-y divide-border max-h-[360px] overflow-y-auto">
        {Object.entries(bySection).map(([section, items]) => (
          <div key={section}>
            <div className="px-5 py-2 bg-muted/30 flex items-center gap-2 sticky top-0 backdrop-blur-md">
              <span className="inline-block w-2 h-2 rounded-sm" style={{ background: secColor(section) }} />
              <span className="text-[11px] font-bold uppercase tracking-wider text-foreground/80">{section}</span>
              <span className="text-[10px] text-muted-foreground">{items.length}</span>
            </div>
            {items.map((d) => (
              <div key={d.code} className="px-5 py-2.5 flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm text-foreground">{d.name}</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5 flex gap-2">
                    <code className="bg-muted px-1.5 py-0.5 rounded font-mono">{d.code}</code>
                    {!d.pending && <span>≈ {d.reqYield.toFixed(1)} kg · {inr0(d.cost)}</span>}
                    {d.pending && <span className="text-amber-600">no BOM</span>}
                  </div>
                </div>
                <button
                  onClick={() => remove(d.code)}
                  className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                  title="Remove"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───── Cost preview ───── */

function CostPreview({
  event,
  computed,
  costPerPlate,
  sellPerPlate,
  marginPerPlate,
  marginPct,
  isProfit,
  onUpdate,
}: {
  event: EventRec;
  computed: ComputedEvent;
  costPerPlate: number;
  sellPerPlate: number;
  marginPerPlate: number;
  marginPct: number;
  isProfit: boolean;
  onUpdate: (patch: (e: EventRec) => EventRec) => void;
}) {
  function setSell(v: number) {
    onUpdate((e) => ({ ...e, ledger: { ...e.ledger, sellingPricePerPax: Math.max(0, v) } }));
  }

  if (computed.sessions.every((s) => s.dishes.length === 0)) return null;

  return (
    <>
      <section
        className="rounded-2xl px-7 py-6 text-white shadow-xl flex items-center justify-between gap-6 flex-wrap shimmer"
        style={{ background: "linear-gradient(135deg, #fbbf24 0%, #d97706 40%, #92400e 80%, #7c2d12 110%)" }}
      >
        <div>
          <div className="text-[10px] uppercase tracking-[0.25em] text-white/65 font-bold">
            Cost / Plate
          </div>
          <div className="font-mono font-bold text-4xl mt-1 leading-none drop-shadow-sm">{inr0(costPerPlate)}</div>
        </div>
        <div className="text-right">
          <div className="text-[10px] uppercase tracking-[0.25em] text-white/65 font-bold">
            Sell / Plate
          </div>
          <div className="font-mono font-bold text-4xl mt-1 leading-none drop-shadow-sm">{inr0(sellPerPlate)}</div>
          <div
            className={`inline-flex items-center mt-3 px-3 py-1.5 rounded-full text-[11px] font-bold backdrop-blur-sm ${
              isProfit ? "bg-white/20 ring-1 ring-white/15" : "bg-red-500/50 ring-1 ring-red-400/30"
            }`}
          >
            {isProfit ? "+" : ""}
            {inr0(marginPerPlate)} · {marginPct.toFixed(1)}%
          </div>
        </div>
      </section>

      <section className="bg-card border border-border rounded-xl card-lift p-5">
        <h3 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2">
          <span className="w-1 h-4 rounded-full bg-brand" />
          Cost Components
        </h3>
        <Row label="Raw Food Cost" value={inr0(computed.ledger.raw)} />
        <Row label={`Labor (${event.ledger.labor}%)`} value={inr0(computed.ledger.labor)} />
        <Row label={`Logistics (${event.ledger.logistics}%)`} value={inr0(computed.ledger.logistics)} />
        <Row label={`Wastage (${event.ledger.wastage}%)`} value={inr0(computed.ledger.wastage)} />
        <div className="border-t border-border mt-2 pt-3 flex items-center justify-between font-bold text-foreground">
          <span>Total Production Cost</span>
          <span className="font-mono">{inr0(computed.ledger.production)}</span>
        </div>
        <div className="mt-4 p-4 rounded-lg bg-muted/30 border border-border">
          <label className="block text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-medium mb-1.5">
            Selling Price / Pax (₹)
          </label>
          <input
            type="number"
            value={sellPerPlate || ""}
            onChange={(e) => setSell(Number(e.target.value) || 0)}
            placeholder="0"
            className="h-10 w-full rounded-md border border-input bg-card px-3 text-base font-bold font-mono focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
          />
          <div className="flex items-center justify-between mt-2 text-xs">
            <span className="text-muted-foreground">Total Selling</span>
            <span className="font-mono font-bold text-foreground">{inr0(computed.ledger.sellingTotal)}</span>
          </div>
        </div>
      </section>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-dashed border-border last:border-0">
      <span className="text-sm text-foreground/80">{label}</span>
      <span className="font-mono font-semibold text-foreground">{value}</span>
    </div>
  );
}

/* ───── PDF Import Panel ───── */

interface PDFTextItem {
  str: string;
  transform: number[];
}

function PDFImportPanel({
  event,
  onUpdate,
}: {
  event: EventRec;
  onUpdate: (patch: (e: EventRec) => EventRec) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [results, setResults] = useState<{ matched: DishMatch[]; fileName: string } | null>(null);
  const [sel, setSel] = useState<Record<string, boolean>>({});
  const targetSessionId = event.sessions[0]?.id ?? "";
  const [pasteText, setPasteText] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const [subMode, setSubMode] = useState<"drop" | "paste">("drop");

  useEffect(() => {
    document.body.style.overflow = results ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [results]);

  function runMatch(lines: string[], sourceName: string) {
    const splitLines: string[] = [];
    for (const l of lines) {
      l.split(/[,|•·–—\n]+/).forEach((p) => {
        const t = p.trim();
        if (t.length > 3) splitLines.push(t);
      });
    }
    const seen = new Set<string>();
    const matched: DishMatch[] = [];
    for (const line of splitLines) {
      const m = matchDishLine(line);
      if (m && !seen.has(m.code)) {
        seen.add(m.code);
        matched.push(m);
      }
    }
    const targetSess = event.sessions.find((s) => s.id === targetSessionId) ?? event.sessions[0];
    const initSel: Record<string, boolean> = {};
    for (const m of matched) initSel[m.code] = !(targetSess?.selectedDishCodes ?? []).includes(m.code);
    setSel(initSel);
    setResults({ matched, fileName: sourceName });
  }

  async function processFile(file: File) {
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      alert("PDF only");
      return;
    }
    setProcessing(true);
    try {
      const pdfjsLib = await import("pdfjs-dist/build/pdf");
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;
      const buf = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      const allLines: string[] = [];
      for (let p = 1; p <= pdf.numPages; p++) {
        const page = await pdf.getPage(p);
        const tc = await page.getTextContent();
        const items = (tc.items as PDFTextItem[]).filter((i) => i.str.trim());
        if (!items.length) continue;
        let curLine = "";
        let lastY: number | null = null;
        for (const item of items) {
          const y = Math.round(item.transform[5]);
          if (lastY !== null && Math.abs(y - lastY) > 3) {
            if (curLine.trim().length > 2) allLines.push(curLine.trim());
            curLine = "";
          }
          curLine += (curLine ? " " : "") + item.str;
          lastY = y;
        }
        if (curLine.trim().length > 2) allLines.push(curLine.trim());
      }
      runMatch(allLines, file.name);
    } catch (e) {
      console.error("PDF parse error", e);
      alert("Could not parse PDF. Try Paste Text mode instead.");
    }
    setProcessing(false);
  }

  function confirmAdd() {
    const codes = Object.keys(sel).filter((c) => sel[c]);
    onUpdate((e) => ({
      ...e,
      sessions: e.sessions.map((s) => {
        if (s.id !== targetSessionId) return s;
        const newCodes = codes.filter((c) => !s.selectedDishCodes.includes(c));
        const cf = { ...s.consumptionFactors };
        for (const c of newCodes) cf[c] = defaultCF(RECIPE_MAP.get(c)?.section);
        return { ...s, selectedDishCodes: [...s.selectedDishCodes, ...newCodes], consumptionFactors: cf };
      }),
    }));
    setResults(null);
  }

  function onDrop(e: React.DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) processFile(f);
  }

  return (
    <>
      <div className="space-y-3">
        <div className="inline-flex p-0.5 rounded-md bg-muted gap-0.5">
          {(["drop", "paste"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setSubMode(m)}
              className={`px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                subMode === m ? "bg-brand text-white" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {m === "drop" ? "PDF Drop" : "Paste Text"}
            </button>
          ))}
        </div>

        {subMode === "drop" ? (
          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => !processing && fileRef.current?.click()}
            className={`block border-2 border-dashed rounded-xl py-10 px-5 text-center cursor-pointer transition-colors ${
              dragging ? "border-brand bg-brand/15" : "border-brand/40 bg-brand/5 hover:bg-brand/10"
            }`}
          >
            <input
              ref={fileRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) processFile(f);
                e.target.value = "";
              }}
            />
            {processing ? (
              <>
                <Loader2 className="h-5 w-5 mx-auto animate-spin text-brand mb-2" />
                <div className="text-sm font-semibold text-brand">Reading PDF…</div>
              </>
            ) : (
              <>
                <FileText className="h-5 w-5 mx-auto text-brand mb-2" />
                <div className="text-sm font-semibold text-foreground">Drop menu PDF here</div>
                <div className="text-xs text-muted-foreground mt-1">or click to browse</div>
              </>
            )}
          </label>
        ) : (
          <div className="border-2 border-dashed border-border rounded-xl p-4 bg-muted/30">
            <div className="text-xs text-muted-foreground mb-2 font-medium">
              Paste dish names below (one per line). Open the PDF, select all (Ctrl+A), copy, paste.
            </div>
            <textarea
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder={"Steam Engine Mutton Dum Biryani\nKheema Cutlet\nAchari Fish Tikka\n…"}
              className="w-full min-h-[120px] p-3 border border-border rounded-md bg-card text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand resize-y"
            />
            <div className="flex items-center gap-3 mt-3">
              <button
                onClick={() => {
                  if (!pasteText.trim()) return;
                  runMatch(
                    pasteText.split(/\n/).map((l) => l.trim()).filter((l) => l.length > 2),
                    "Pasted text",
                  );
                  setPasteText("");
                  setSubMode("drop");
                }}
                disabled={!pasteText.trim()}
                className="px-4 py-2 rounded-md bg-brand text-white hover:bg-brand-dark disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold transition-colors cursor-pointer"
              >
                Match {pasteText.split("\n").filter((l) => l.trim().length > 3).length} lines
              </button>
              <span className="text-[11px] text-muted-foreground">Matches against 201 TSE recipes</span>
            </div>
          </div>
        )}
      </div>

      {results && (
        <div
          className="fixed inset-0 z-[100] bg-foreground/60 backdrop-blur-sm flex items-center justify-center p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) setResults(null);
          }}
        >
          <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden">
            <div className="px-5 py-3 border-b border-border flex items-center gap-2">
              <FileText className="h-5 w-5 text-brand" />
              <h3 className="font-bold text-foreground">
                {results.matched.length} dishes matched from &ldquo;{results.fileName}&rdquo;
              </h3>
              <button
                onClick={() => setResults(null)}
                className="ml-auto p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              {results.matched.length === 0 ? (
                <div className="py-12 text-center text-sm text-muted-foreground">
                  No TSE dishes found. Try Paste Text mode or add dishes manually.
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-muted-foreground font-semibold">
                      Check / uncheck dishes to add
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          const s: Record<string, boolean> = {};
                          for (const m of results.matched) s[m.code] = true;
                          setSel(s);
                        }}
                        className="px-2.5 py-1 text-xs font-semibold rounded border border-border hover:bg-muted transition cursor-pointer"
                      >
                        Select all
                      </button>
                      <button
                        onClick={() => {
                          const s: Record<string, boolean> = {};
                          for (const m of results.matched) s[m.code] = false;
                          setSel(s);
                        }}
                        className="px-2.5 py-1 text-xs font-semibold rounded border border-border hover:bg-muted transition cursor-pointer"
                      >
                        None
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    {results.matched.map((m) => {
                      const targetSess = event.sessions.find((s) => s.id === targetSessionId);
                      const already = targetSess?.selectedDishCodes.includes(m.code) ?? false;
                      return (
                        <label
                          key={m.code}
                          className={`flex items-center gap-3 px-3 py-2 rounded-md border transition cursor-pointer ${
                            already
                              ? "opacity-50 cursor-not-allowed border-border bg-muted/30"
                              : "border-border hover:border-brand/40 hover:bg-brand/5"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={!!sel[m.code]}
                            disabled={already}
                            onChange={(e) => {
                              if (!already) setSel((s) => ({ ...s, [m.code]: e.target.checked }));
                            }}
                            className="h-4 w-4 accent-brand cursor-pointer"
                          />
                          <code className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded font-mono">
                            {m.code}
                          </code>
                          <span className="flex-1 font-medium text-sm text-foreground">{m.name}</span>
                          <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded">
                            {Math.round(m.score * 100)}%
                          </span>
                          {already && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-muted text-foreground/60 uppercase tracking-wider">
                              in menu
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
            <div className="px-5 py-3 border-t-2 border-brand bg-brand/5 flex items-center gap-3">
              <button
                onClick={() => setResults(null)}
                className="px-4 py-2 rounded-md border border-border bg-card hover:bg-muted text-sm font-medium transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <div className="ml-auto text-xs text-muted-foreground">
                {Object.values(sel).filter(Boolean).length} selected
              </div>
              <button
                onClick={confirmAdd}
                disabled={!Object.values(sel).some(Boolean)}
                className="px-5 py-2 rounded-md bg-brand text-white hover:bg-brand-dark disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold transition-colors cursor-pointer"
              >
                Add {Object.values(sel).filter(Boolean).length} dishes
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
