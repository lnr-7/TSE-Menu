"use client";

import { useState, useMemo } from "react";
import { ArrowLeft, FileText, Upload, CheckCircle2, Printer } from "lucide-react";
import { Input } from "@/components/ui/input";

interface Props {
  eventId: string;
  onBack: () => void;
}

interface MenuLine {
  id: number;
  section: string;
  item: string;
  costPer100: number;
}

export function SalesQuote({ eventId: _eventId, onBack }: Props) {
  void _eventId;
  const [pax] = useState(100);
  const [mode, setMode] = useState<"pdf" | "paste">("pdf");
  const [menu, setMenu] = useState<MenuLine[]>([]);
  const [sellingPricePerPax, setSellingPricePerPax] = useState(0);

  const rawFoodCost = useMemo(
    () => menu.reduce((sum, m) => sum + (m.costPer100 / 100) * pax, 0),
    [menu, pax]
  );
  const labor = rawFoodCost * 0.15;
  const logistics = rawFoodCost * 0.08;
  const wastage = rawFoodCost * 0.06;
  const totalProduction = rawFoodCost + labor + logistics + wastage;
  const costPerPlate = pax > 0 ? totalProduction / pax : 0;
  const revenue = sellingPricePerPax * pax;
  const margin = sellingPricePerPax > 0 ? (sellingPricePerPax - costPerPlate) * pax : -costPerPlate * pax;
  const marginPct = sellingPricePerPax > 0 ? ((sellingPricePerPax - costPerPlate) / sellingPricePerPax) * 100 : 0;

  const sectionTotals = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of menu) {
      const cost = (m.costPer100 / 100) * pax;
      map.set(m.section, (map.get(m.section) ?? 0) + cost);
    }
    return Array.from(map.entries())
      .map(([section, cost]) => ({ section, cost, share: rawFoodCost > 0 ? (cost / rawFoodCost) * 100 : 0 }))
      .sort((a, b) => b.cost - a.cost);
  }, [menu, pax, rawFoodCost]);

  function acceptPdf(file: File | undefined) {
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      alert("PDF only");
      return;
    }
    // Stub auto-match: in production, parse PDF → match recipes → fill `menu`
    setMenu([]);
  }

  function handlePdfChange(e: React.ChangeEvent<HTMLInputElement>) {
    acceptPdf(e.target.files?.[0]);
  }

  function handlePdfDrop(e: React.DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    acceptPdf(e.dataTransfer.files?.[0]);
  }

  function handleSaveQuote() {
    // Stub: persist quote + notify production + stores
    alert("Quote saved. Kitchen Production and Stores notified.");
    onBack();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-foreground/80 hover:text-foreground transition-colors px-3 py-2 rounded-md border border-border bg-card hover:bg-muted cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" /> Dashboard
          </button>
          <div>
            <div className="font-semibold text-foreground">New Event</div>
            <div className="text-xs text-muted-foreground">— · {pax} pax · STANDARD</div>
          </div>
        </div>
        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider px-3 py-1.5 rounded-full bg-muted">
          ● DRAFT
        </span>
      </div>

      <header>
        <h1 className="font-heading font-bold text-3xl text-foreground leading-tight">
          Sales — Quote &amp; Cost
        </h1>
        <p className="text-sm text-muted-foreground mt-1.5">
          Drop a PDF menu to auto-match dishes and get a per-plate cost in under 2 minutes. Adjust selling price to see live margin.
        </p>
      </header>

      <section className="bg-card border border-border rounded-xl card-lift p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="text-sm">
            <span className="text-muted-foreground">Import into session:</span>{" "}
            <span className="font-semibold text-foreground">Dinner ({pax} pax)</span>
          </div>
          <div className="inline-flex p-1 rounded-lg bg-muted gap-1">
            <button
              onClick={() => setMode("pdf")}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                mode === "pdf" ? "bg-brand text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              PDF Drop
            </button>
            <button
              onClick={() => setMode("paste")}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                mode === "paste" ? "bg-brand text-white shadow-sm" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Paste Text
            </button>
          </div>
        </div>

        {mode === "pdf" ? (
          <label
            htmlFor="menu-pdf"
            onDragOver={(e) => e.preventDefault()}
            onDrop={handlePdfDrop}
            className="block border-2 border-dashed border-brand/40 rounded-xl bg-brand/5 hover:bg-brand/10 transition-colors py-12 text-center cursor-pointer"
          >
            <input id="menu-pdf" type="file" accept="application/pdf" className="hidden" onChange={handlePdfChange} />
            <FileText className="h-7 w-7 mx-auto text-brand mb-2" />
            <div className="text-brand font-bold">Drop menu PDF here — get full cost in &lt;2 min</div>
            <div className="text-xs text-muted-foreground mt-1.5">Drag &amp; drop or click to browse · auto-matches dishes, calculates per-plate cost</div>
            <div className="inline-block mt-3 px-3 py-1 rounded-full bg-green-600 text-white text-[10px] font-bold uppercase tracking-wider">
              Sales Shortcut
            </div>
          </label>
        ) : (
          <textarea
            placeholder="Paste menu text..."
            rows={8}
            className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand resize-none"
          />
        )}
      </section>

      <section
        className="rounded-xl p-6 text-white shadow-lg"
        style={{ background: "linear-gradient(135deg, #EF9700 0%, #A76D12 100%)" }}
      >
        <div className="flex items-start justify-between gap-6">
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-white/80">Cost Per Plate</div>
            <div className="font-heading font-bold text-5xl mt-1">₹{Math.round(costPerPlate).toLocaleString("en-IN")}</div>
            <div className="text-xs text-white/80 mt-2">Total production ÷ {pax} pax · raw + labor + logistics + wastage</div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-[0.2em] text-white/80">Selling Price / Plate</div>
            <div className="font-heading font-bold text-5xl mt-1">₹{sellingPricePerPax}</div>
            <div
              className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold ${
                margin < 0 ? "bg-red-600/80" : "bg-emerald-600/80"
              }`}
            >
              {margin < 0 ? "−" : "+"}₹{Math.round(Math.abs(margin)).toLocaleString("en-IN")} ({marginPct.toFixed(1)}%) margin
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="bg-card border border-border rounded-xl card-lift p-5">
          <h3 className="text-sm font-bold text-foreground mb-4">Sessions Breakdown</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-muted-foreground border-b border-border">
                <th className="text-left py-2 font-medium">Session</th>
                <th className="text-center py-2 font-medium">Pax</th>
                <th className="text-right py-2 font-medium">Food Cost</th>
                <th className="text-right py-2 font-medium">Cost/Pax</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border">
                <td className="py-3 font-medium text-foreground">Dinner<div className="text-[10px] text-muted-foreground">20:00 – 23:00</div></td>
                <td className="py-3 text-center text-foreground">{pax}</td>
                <td className="py-3 text-right text-foreground font-mono">₹{Math.round(rawFoodCost).toLocaleString("en-IN")}</td>
                <td className="py-3 text-right text-foreground font-mono">₹{pax > 0 ? Math.round(rawFoodCost / pax).toLocaleString("en-IN") : 0}</td>
              </tr>
              <tr>
                <td className="py-3 font-bold text-foreground">Total</td>
                <td className="py-3 text-center font-bold text-foreground">{pax}</td>
                <td className="py-3 text-right font-bold text-foreground font-mono">₹{Math.round(rawFoodCost).toLocaleString("en-IN")}</td>
                <td className="py-3 text-right font-bold text-foreground font-mono">₹{pax > 0 ? Math.round(rawFoodCost / pax).toLocaleString("en-IN") : 0}</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section className="bg-card border border-border rounded-xl card-lift p-5">
          <h3 className="text-sm font-bold text-foreground mb-4">Cost Components</h3>
          <div className="space-y-3 text-sm">
            <Row label="Raw Food Cost" value={rawFoodCost} />
            <Row label="Labor (15%)" value={labor} />
            <Row label="Logistics (8%)" value={logistics} />
            <Row label="Wastage (6%)" value={wastage} />
            <div className="border-t border-border pt-3 flex items-center justify-between font-bold text-foreground">
              <span>Total Production Cost</span>
              <span className="font-mono">₹{Math.round(totalProduction).toLocaleString("en-IN")}</span>
            </div>
            <div className="pt-2">
              <label className="block text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">
                Selling Price / Pax (₹)
              </label>
              <Input
                type="number"
                value={sellingPricePerPax || ""}
                onChange={(e) => setSellingPricePerPax(Number(e.target.value) || 0)}
                placeholder="0"
              />
            </div>
          </div>
        </section>
      </div>

      <section className="bg-card border border-border rounded-xl card-lift p-5">
        <h3 className="text-sm font-bold text-foreground mb-1">
          Top Sections by Cost <span className="text-xs text-muted-foreground font-normal ml-2">live from selected dishes</span>
        </h3>
        {sectionTotals.length === 0 ? (
          <div className="px-2 py-10 text-center text-sm text-muted-foreground">
            Drop a menu PDF above to see section-wise cost share.
          </div>
        ) : (
          <table className="w-full text-sm mt-3">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-muted-foreground border-b border-border">
                <th className="text-left py-2 font-medium">Section</th>
                <th className="text-right py-2 font-medium">Cost</th>
                <th className="text-right py-2 font-medium">Share</th>
              </tr>
            </thead>
            <tbody>
              {sectionTotals.map((s) => (
                <tr key={s.section} className="border-b border-border last:border-0">
                  <td className="py-3 text-foreground">
                    <span className="inline-block w-2 h-2 rounded-full bg-brand mr-2" />
                    {s.section}
                  </td>
                  <td className="py-3 text-right text-foreground font-mono">₹{Math.round(s.cost).toLocaleString("en-IN")}</td>
                  <td className="py-3 text-right text-muted-foreground">{s.share.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-border bg-card hover:bg-muted text-sm font-medium transition-colors cursor-pointer">
          <Printer className="h-4 w-4" /> Print Proposal
        </button>
        <button
          onClick={handleSaveQuote}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 text-sm font-semibold shadow-md shadow-emerald-600/20 transition-colors cursor-pointer"
        >
          <CheckCircle2 className="h-4 w-4" /> Save Quote
        </button>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between text-foreground">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono">₹{Math.round(value).toLocaleString("en-IN")}</span>
    </div>
  );
}
