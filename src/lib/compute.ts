// TSE ERP compute layer — ports TSE_Web's computeDish / computeEvent / computeStaffing / computeLogistics

import { RECIPE_MASTER } from "@/data/recipes";
import { MENU_MASTER } from "@/data/menu-master";
import type {
  ComputedDish,
  ComputedEvent,
  ComputedSession,
  EventRec,
  IndentLine,
  Recipe,
  Session,
} from "@/lib/erp-types";

export const RECIPE_MAP: Map<string, Recipe> = new Map(RECIPE_MASTER.map((r) => [r.code, r]));

export type CuisineDept = "Indian" | "Chinese" | "Continental";

const MENU_SUB_MAP = new Map(MENU_MASTER.map((m) => [m.code, m.subSection]));

const SUB_TO_DEPT: Record<string, CuisineDept> = {
  SI: "Indian", NI: "Indian", IND: "Indian", VEG: "Indian", NVR: "Indian", NVP: "Indian",
  "South Indian": "Indian", "North Indian": "Indian", "Indian": "Indian",
  "Premium": "Indian", "Items": "Indian", "BF": "Indian", "LTA": "Indian",
  AS: "Chinese", "Asian": "Chinese",
  CNF: "Continental", CT: "Continental", "Continental": "Continental",
  IC: "Continental", "Ice-Creams": "Continental", "Confectionary": "Continental",
};

export function getDepartment(code: string): CuisineDept {
  const recipe = RECIPE_MAP.get(code);
  if (recipe?.subCategory) {
    const dept = SUB_TO_DEPT[recipe.subCategory];
    if (dept) return dept;
  }
  const menuSub = MENU_SUB_MAP.get(code);
  if (menuSub) {
    const dept = SUB_TO_DEPT[menuSub];
    if (dept) return dept;
  }
  return "Indian";
}

export const PALETTE = [
  "#d97706",
  "#0ea5e9",
  "#16a34a",
  "#7c3aed",
  "#db2777",
  "#0891b2",
  "#ca8a04",
  "#2563eb",
  "#059669",
  "#9333ea",
  "#e11d48",
  "#475569",
  "#b45309",
  "#0d9488",
];

export interface SectionMeta {
  name: string;
  code: string;
  count: number;
  color: string;
}

const _sections: SectionMeta[] = (() => {
  const seen: string[] = [];
  const m: Record<string, SectionMeta> = {};
  for (const r of RECIPE_MASTER) {
    if (!m[r.section]) {
      m[r.section] = {
        name: r.section,
        code: r.sectionCode,
        count: 0,
        color: PALETTE[seen.length % PALETTE.length],
      };
      seen.push(r.section);
    }
    m[r.section].count++;
  }
  return seen.map((n) => m[n]);
})();

export const SECTIONS = _sections;
export const SECTION_BY_NAME: Record<string, SectionMeta> = Object.fromEntries(_sections.map((s) => [s.name, s]));

export function secColor(name: string): string {
  return SECTION_BY_NAME[name]?.color ?? "#94a3b8";
}

export function defaultCF(section: string | undefined): number {
  const s = (section ?? "").toLowerCase();
  if (s.includes("salad")) return 30;
  if (s.includes("chutney")) return 30;
  if (s.includes("live")) return 40;
  if (s.includes("welcome")) return 50;
  if (s.includes("deser") || s.includes("desser")) return 60;
  if (s.includes("appetizer")) return 75;
  return 80;
}

const EVT_MULT: Record<string, number> = {
  Wedding: 1.0,
  Corporate: 0.85,
  BirthdayParty: 0.9,
  Engagement: 0.95,
  Social: 0.95,
  Conference: 0.85,
  Sangeet: 1.0,
  Reception: 1.0,
  Ceremony: 0.95,
  Other: 1.0,
};
const CAT_MULT: Record<string, number> = {
  "Ultra Premium": 1.15,
  Premium: 1.05,
  Standard: 1.0,
};

export function predictCF(section: string, evtType: string, category: string): number {
  return Math.round(defaultCF(section) * (EVT_MULT[evtType] ?? 1.0) * (CAT_MULT[category] ?? 1.0));
}

export function hasBOM(r: Recipe | undefined): r is Recipe {
  return !!r && r.ingredients.length > 0 && r.totalYield100Pax != null;
}

export function computeDish(code: string, pax: number, cf: number): ComputedDish {
  const r = RECIPE_MAP.get(code);
  const base: ComputedDish = {
    code,
    name: r ? r.name : code,
    section: r ? r.section : "—",
    cf,
    pending: true,
    cost: 0,
    reqYield: 0,
    scale: 0,
    ingredients: [],
  };
  if (!hasBOM(r)) return base;
  const scale = (pax / 100) * (cf / 100);
  const ingredients = r.ingredients.map((ig) => {
    const reqQty = ig.qty * scale;
    return { name: ig.name, unit: ig.unit, rate: ig.rate, reqQty, cost: reqQty * ig.rate };
  });
  const cost = ingredients.reduce((a, b) => a + b.cost, 0);
  return {
    ...base,
    pending: false,
    scale,
    ingredients,
    reqYield: (r.totalYield100Pax ?? 0) * scale,
    batch100: r.totalYield100Pax ?? 0,
    cost,
  };
}

export function computeEvent(event: EventRec): ComputedEvent {
  const sessions: ComputedSession[] = event.sessions.map((s: Session) => {
    const dishes = s.selectedDishCodes.map((code) => {
      const cf = s.consumptionFactors[code] ?? defaultCF(RECIPE_MAP.get(code)?.section);
      return computeDish(code, s.pax || 0, cf);
    });
    const foodCost = dishes.reduce((a, b) => a + b.cost, 0);
    return {
      id: s.id,
      name: s.name,
      pax: s.pax || 0,
      startTime: s.startTime,
      endTime: s.endTime,
      dishes,
      foodCost,
      costPerPax: s.pax > 0 ? foodCost / s.pax : 0,
      pendingCount: dishes.filter((d) => d.pending).length,
    };
  });

  const rawCost = sessions.reduce((a, b) => a + b.foodCost, 0);
  const totalPax = event.sessions.reduce((a, b) => a + (b.pax || 0), 0);

  const secMap: Record<string, number> = {};
  for (const s of sessions)
    for (const d of s.dishes) {
      if (d.pending) continue;
      secMap[d.section] = (secMap[d.section] ?? 0) + d.cost;
    }
  const sectionTotals = Object.entries(secMap)
    .map(([name, cost]) => ({ name, cost, color: secColor(name) }))
    .sort((a, b) => b.cost - a.cost);

  const ingMap: Record<string, IndentLine> = {};
  for (const s of sessions)
    for (const d of s.dishes) {
      if (d.pending) continue;
      for (const ig of d.ingredients) {
        const key = ig.name.trim().toLowerCase() + "|" + ig.unit;
        if (!ingMap[key])
          ingMap[key] = { key, name: ig.name.trim(), unit: ig.unit, rate: ig.rate, qty: 0, cost: 0 };
        ingMap[key].qty += ig.reqQty;
        ingMap[key].cost += ig.cost;
      }
    }
  const indent = Object.values(ingMap).sort((a, b) => b.cost - a.cost);

  const L = event.ledger;
  const labor = (rawCost * L.labor) / 100;
  const logistics = (rawCost * L.logistics) / 100;
  const wastage = (rawCost * L.wastage) / 100;
  const production = rawCost + labor + logistics + wastage;
  const sellingTotal = (L.sellingPricePerPax || 0) * totalPax;
  const marginRs = sellingTotal - production;
  const marginPct = sellingTotal > 0 ? (marginRs / sellingTotal) * 100 : 0;
  const costPerPax = totalPax > 0 ? production / totalPax : 0;

  return {
    sessions,
    rawCost,
    totalPax,
    sectionTotals,
    indent,
    costPerPax,
    ledger: { raw: rawCost, labor, logistics, wastage, production, sellingTotal, marginRs, marginPct },
    pendingTotal: sessions.reduce((a, b) => a + b.pendingCount, 0),
  };
}

// PDF dish matcher

const normName = (s: string) =>
  String(s ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const MASTER_TOKENS = RECIPE_MASTER.map((r) => ({
  r,
  toks: new Set(normName(r.name).split(" ").filter((w) => w.length > 2)),
  full: normName(r.name),
}));

export interface DishMatch {
  code: string;
  name: string;
  score: number;
}

export function matchDishLine(line: string): DishMatch | null {
  const lt = normName(line);
  if (lt.length < 4) return null;
  const lineToks = new Set(lt.split(" ").filter((w) => w.length > 2));
  if (lineToks.size === 0) return null;
  let best: Recipe | null = null;
  let bestScore = 0;
  for (const m of MASTER_TOKENS) {
    if (m.toks.size === 0) continue;
    let shared = 0;
    for (const t of m.toks) if (lineToks.has(t)) shared++;
    if (shared === 0) {
      let fuzzy = 0;
      for (const mt of m.toks)
        for (const lt2 of lineToks) {
          if (
            mt.length > 3 &&
            lt2.length > 3 &&
            (mt.startsWith(lt2.slice(0, 4)) || lt2.startsWith(mt.slice(0, 4)))
          )
            fuzzy++;
        }
      if (fuzzy > 0) shared = fuzzy * 0.8;
    }
    if (shared === 0) continue;
    const s = Math.max(shared / m.toks.size, (shared / lineToks.size) * 0.9);
    if (s > bestScore) {
      bestScore = s;
      best = m.r;
    }
  }
  return best && bestScore >= 0.5 ? { code: best.code, name: best.name, score: bestScore } : null;
}

// Format helpers

const INR0 = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const INR1 = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 1, maximumFractionDigits: 1 });
const NUM = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
export const inr0 = (n: number) => INR0.format(Math.round(n || 0));
export const inr1 = (n: number) => INR1.format(n || 0);
export const num = (n: number) => NUM.format(n || 0);
