import jsPDF from "jspdf";
import type { ComputedEvent, EventRec } from "@/lib/erp-types";

const BRAND = [217, 118, 6] as const;
const INK = [42, 31, 18] as const;
const MUTED = [110, 96, 80] as const;
const FAINT = [232, 222, 200] as const;

function rupees(n: number): string {
  return "Rs. " + Math.round(n || 0).toLocaleString("en-IN");
}

export function exportQuotePdf(event: EventRec, c: ComputedEvent): void {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const PH = doc.internal.pageSize.getHeight();
  const M = 40;
  let y = M;

  /* ── Header band ── */
  doc.setFillColor(BRAND[0], BRAND[1], BRAND[2]);
  doc.rect(0, 0, W, 92, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("times", "italic");
  doc.setFontSize(22);
  doc.text("The Steam Engine — Catering Quote", M, 42);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Draft · ${new Date().toLocaleDateString("en-IN", { dateStyle: "long" })}`, M, 64);
  doc.setFontSize(8);
  doc.text("info@thesteamengine.in  ·  Hyderabad, India", M, 80);

  /* status pill */
  doc.setFillColor(255, 255, 255);
  const status = event.status || "Draft";
  const sw = doc.getTextWidth(status) + 22;
  doc.roundedRect(W - M - sw, 32, sw, 22, 11, 11, "F");
  doc.setTextColor(BRAND[0], BRAND[1], BRAND[2]);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(status.toUpperCase(), W - M - sw + 11, 47);

  y = 120;
  doc.setTextColor(INK[0], INK[1], INK[2]);

  /* ── Event details block ── */
  doc.setFont("times", "italic");
  doc.setFontSize(18);
  doc.text(event.name, M, y);
  y += 18;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
  doc.text(`Client: ${event.client}    ·    ${event.type}    ·    ${event.category}`, M, y);
  y += 14;
  doc.text(
    `Date: ${event.date || "—"}    ·    Venue: ${event.venue || "—"}    ·    Pax: ${c.totalPax}`,
    M,
    y,
  );
  y += 24;

  /* ── Cost-per-plate hero ── */
  const heroH = 76;
  doc.setFillColor(BRAND[0], BRAND[1], BRAND[2]);
  doc.roundedRect(M, y, W - 2 * M, heroH, 12, 12, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  const costPerPlate = c.totalPax > 0 ? c.ledger.production / c.totalPax : 0;
  const sellPerPlate = event.ledger.sellingPricePerPax || 0;
  const marginPerPlate = sellPerPlate - costPerPlate;
  const marginPct = sellPerPlate > 0 ? (marginPerPlate / sellPerPlate) * 100 : 0;
  doc.text("COST PER PLATE", M + 16, y + 22);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(28);
  doc.text(rupees(costPerPlate), M + 16, y + 52);

  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  const rightX = W - M - 16;
  doc.text("SELLING / PLATE", rightX, y + 22, { align: "right" });
  doc.setFontSize(20);
  doc.text(rupees(sellPerPlate), rightX, y + 50, { align: "right" });
  doc.setFontSize(9);
  doc.text(`Margin ${marginPct.toFixed(1)}%`, rightX, y + 66, { align: "right" });

  y += heroH + 24;
  doc.setTextColor(INK[0], INK[1], INK[2]);

  /* ── Sessions breakdown ── */
  doc.setFont("times", "italic");
  doc.setFontSize(14);
  doc.text("Sessions", M, y);
  y += 14;

  // table header
  doc.setFillColor(FAINT[0], FAINT[1], FAINT[2]);
  doc.rect(M, y, W - 2 * M, 22, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
  doc.text("SESSION", M + 12, y + 14);
  doc.text("PAX", M + 200, y + 14);
  doc.text("DISHES", M + 250, y + 14);
  doc.text("FOOD COST", W - M - 110, y + 14, { align: "left" });
  doc.text("COST / PAX", W - M - 12, y + 14, { align: "right" });
  y += 22;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(INK[0], INK[1], INK[2]);
  for (const s of c.sessions) {
    if (y > PH - 100) {
      doc.addPage();
      y = M;
    }
    doc.text(s.name, M + 12, y + 14);
    doc.text(String(s.pax), M + 200, y + 14);
    doc.text(String(s.dishes.length), M + 250, y + 14);
    doc.text(rupees(s.foodCost), W - M - 110, y + 14);
    doc.text(rupees(s.costPerPax), W - M - 12, y + 14, { align: "right" });
    y += 18;
    doc.setDrawColor(FAINT[0], FAINT[1], FAINT[2]);
    doc.line(M, y, W - M, y);
  }
  y += 16;

  /* ── Cost components ── */
  if (y > PH - 220) {
    doc.addPage();
    y = M;
  }
  doc.setFont("times", "italic");
  doc.setFontSize(14);
  doc.text("Cost Breakdown", M, y);
  y += 14;

  const ledgerRows: Array<[string, number, boolean]> = [
    [`Raw Food Cost`, c.ledger.raw, false],
    [`Labour (${event.ledger.labor}%)`, c.ledger.labor, false],
    [`Logistics (${event.ledger.logistics}%)`, c.ledger.logistics, false],
    [`Wastage (${event.ledger.wastage}%)`, c.ledger.wastage, false],
    [`Total Production Cost`, c.ledger.production, true],
    [`Selling Total`, c.ledger.sellingTotal, false],
    [`Margin`, c.ledger.marginRs, true],
  ];

  doc.setFontSize(10);
  for (const [lbl, val, bold] of ledgerRows) {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setTextColor(bold ? INK[0] : MUTED[0], bold ? INK[1] : MUTED[1], bold ? INK[2] : MUTED[2]);
    doc.text(lbl, M + 12, y + 14);
    doc.setTextColor(INK[0], INK[1], INK[2]);
    doc.text(rupees(val), W - M - 12, y + 14, { align: "right" });
    y += 18;
    if (bold) {
      doc.setDrawColor(FAINT[0], FAINT[1], FAINT[2]);
      doc.line(M, y, W - M, y);
    }
  }
  y += 16;

  /* ── Top sections by cost ── */
  if (c.sectionTotals.length > 0) {
    if (y > PH - 160) {
      doc.addPage();
      y = M;
    }
    doc.setFont("times", "italic");
    doc.setFontSize(14);
    doc.text("Menu Composition (by cost)", M, y);
    y += 14;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    for (const s of c.sectionTotals.slice(0, 10)) {
      const share = c.rawCost > 0 ? (s.cost / c.rawCost) * 100 : 0;
      doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
      doc.text(s.name, M + 12, y + 14);
      doc.setTextColor(INK[0], INK[1], INK[2]);
      doc.text(`${share.toFixed(1)}%`, M + 220, y + 14);
      doc.text(rupees(s.cost), W - M - 12, y + 14, { align: "right" });
      y += 16;
    }
  }

  /* ── Footer ── */
  const fy = PH - 32;
  doc.setDrawColor(FAINT[0], FAINT[1], FAINT[2]);
  doc.line(M, fy - 8, W - M, fy - 8);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
  doc.text(
    "This is a draft quote. Final pricing may vary based on menu finalisation and guest count adjustments.",
    M,
    fy,
  );
  doc.text(`Event ID: ${event.id}`, W - M, fy, { align: "right" });

  /* save */
  const safeName = event.name.replace(/[^a-zA-Z0-9\- ]/g, "").slice(0, 40).trim() || "quote";
  doc.save(`TSE-Quote-${safeName}-${event.date || "draft"}.pdf`);
}
