import jsPDF from "jspdf";
import type { ComputedEvent, EventRec } from "@/lib/erp-types";
import { RECIPE_MAP } from "@/lib/compute";

const BRAND: [number, number, number] = [217, 118, 6];
const INK: [number, number, number] = [42, 31, 18];

const SECTION_ORDER = [
  "Welcome Drinks",
  "Salads",
  "Appetizers",
  "Live Stations",
  "Biryanis",
  "Rice & Noodles",
  "Indian Breads",
  "Curries Veg",
  "Curries Non-Veg",
  "Dals & Sambhars",
  "Accompaniments",
  "Fresh Chutneys",
  "Desserts",
];

async function loadLogoBase64(): Promise<string> {
  const res = await fetch("/tse-logo.png");
  const blob = await res.blob();
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(blob);
  });
}

function formatDate(d: string): string {
  if (!d) return "—";
  try {
    const dt = new Date(d);
    const day = dt.getDate();
    const suffix =
      day === 1 || day === 21 || day === 31
        ? "st"
        : day === 2 || day === 22
          ? "nd"
          : day === 3 || day === 23
            ? "rd"
            : "th";
    const month = dt.toLocaleString("en-IN", { month: "long" });
    const year = String(dt.getFullYear()).slice(-2);
    return `${day}${suffix} ${month} ${year}`;
  } catch {
    return d;
  }
}

function formatTime(t: string): string {
  if (!t) return "";
  const [h, m] = t.split(":");
  const hr = parseInt(h, 10);
  const ampm = hr >= 12 ? "Pm" : "Am";
  const hr12 = hr === 0 ? 12 : hr > 12 ? hr - 12 : hr;
  return `${String(hr12).padStart(2, "0")}:${m} ${ampm}`;
}

function drawPageBorder(doc: jsPDF) {
  const W = doc.internal.pageSize.getWidth();
  const PH = doc.internal.pageSize.getHeight();
  doc.setDrawColor(BRAND[0], BRAND[1], BRAND[2]);
  doc.setLineWidth(2);
  doc.rect(24, 18, W - 48, PH - 36);
}

function drawLogo(doc: jsPDF, logoData: string): number {
  const W = doc.internal.pageSize.getWidth();
  const logoW = 70;
  const logoH = 56;
  const logoX = (W - logoW) / 2;
  const logoY = 28;
  doc.addImage(logoData, "PNG", logoX, logoY, logoW, logoH);
  return logoY + logoH + 10;
}

function ensureSpace(doc: jsPDF, logoData: string, y: number, need: number): number {
  const PH = doc.internal.pageSize.getHeight();
  if (y + need > PH - 40) {
    doc.addPage();
    drawPageBorder(doc);
    return drawLogo(doc, logoData);
  }
  return y;
}

export async function exportMenuPdf(event: EventRec, computed: ComputedEvent): Promise<void> {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const logoData = await loadLogoBase64();
  const cx = W / 2;

  drawPageBorder(doc);
  let y = drawLogo(doc, logoData);

  /* ── Event details table ── */
  const session = event.sessions[0];
  const pax = session?.pax ?? 0;
  const sessionLabel = [
    session?.startTime ? formatTime(session.startTime) : "",
    session?.endTime ? formatTime(session.endTime) : "",
  ]
    .filter(Boolean)
    .join(" – ") || session?.name || "—";

  const details: [string, string][] = [
    ["Host Name", event.client || "—"],
    ["Date", formatDate(event.date)],
    ["Event", event.name || event.type || "—"],
    ["Venue", event.venue || "—"],
    ["Session", sessionLabel],
    ["Guaranteed Pax", `${pax} Pax`],
  ];

  const tableX = 60;
  const tableW = W - 120;
  const col1W = 120;
  const rowH = 18;

  doc.setDrawColor(BRAND[0], BRAND[1], BRAND[2]);
  doc.setLineWidth(0.75);

  for (let i = 0; i < details.length; i++) {
    const [label, value] = details[i];
    const ry = y + i * rowH;
    doc.rect(tableX, ry, col1W, rowH);
    doc.rect(tableX + col1W, ry, tableW - col1W, rowH);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(INK[0], INK[1], INK[2]);
    doc.text(label, tableX + 6, ry + 12.5);

    doc.setFont("helvetica", "normal");
    doc.text(value, tableX + col1W + 6, ry + 12.5);
  }

  y += details.length * rowH + 28;

  /* ── Group selected dishes by section ── */
  const codes = session?.selectedDishCodes ?? [];
  const bySection: Record<string, string[]> = {};
  for (const code of codes) {
    const recipe = RECIPE_MAP.get(code);
    if (!recipe) continue;
    if (!bySection[recipe.section]) bySection[recipe.section] = [];
    bySection[recipe.section].push(recipe.name);
  }

  const orderedSections = SECTION_ORDER.filter((s) => bySection[s]);

  /* ── Render menu sections ── */
  for (const section of orderedSections) {
    const dishes = bySection[section];

    y = ensureSpace(doc, logoData, y, 50 + dishes.length * 16);

    // Section header — centered, underlined
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(BRAND[0], BRAND[1], BRAND[2]);
    const headerW = doc.getTextWidth(section);
    doc.text(section, cx, y, { align: "center" });
    doc.setDrawColor(BRAND[0], BRAND[1], BRAND[2]);
    doc.setLineWidth(0.5);
    doc.line(cx - headerW / 2, y + 2, cx + headerW / 2, y + 2);
    y += 18;

    // Dish names — centered
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(INK[0], INK[1], INK[2]);
    for (const name of dishes) {
      y = ensureSpace(doc, logoData, y, 18);
      doc.text(name, cx, y, { align: "center" });
      y += 15;
    }

    y += 10;
  }

  const safeName = event.name.replace(/[^a-zA-Z0-9\- ]/g, "").slice(0, 40).trim() || "menu";
  doc.save(`TSE-Menu-${safeName}-${event.date || "draft"}.pdf`);
}
