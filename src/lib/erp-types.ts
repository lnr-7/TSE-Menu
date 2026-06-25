// TSE ERP — core domain types (ported from TSE_Web)

export interface Ingredient {
  name: string;
  qty: number;
  unit: string;
  rate: number;
}

export interface Recipe {
  code: string;
  name: string;
  section: string;
  sectionCode: string;
  subCategory: string;
  totalYield100Pax: number | null;
  ingredients: Ingredient[];
}

export type EventCategory = "Standard" | "Premium" | "Ultra Premium";
export type EventStatus = "Draft" | "Confirmed" | "In Progress" | "Completed";

export interface Session {
  id: string;
  name: string;
  pax: number;
  startTime: string;
  endTime: string;
  selectedDishCodes: string[];
  consumptionFactors: Record<string, number>;
}

export interface CounterSetup {
  id: string;
  name: string;
  type: string;
  length: number;
  staff: number;
  items: string;
}

export interface WastageEntry {
  category: string;
  section: string;
  plannedKg: number;
  wasteKg: number;
  rate: number;
}

export interface WastageLog {
  locked: boolean;
  recordedBy?: string;
  recordedAt?: string;
  entries: WastageEntry[];
}

export interface EventLedger {
  labor: number;
  logistics: number;
  wastage: number;
  sellingPricePerPax: number;
}

export interface EventRec {
  id: string;
  name: string;
  client: string;
  date: string;
  venue: string;
  type: string;
  category: EventCategory;
  status: EventStatus;
  driversPax?: number;
  securityPax?: number;
  tableCount?: number;
  ledger: EventLedger;
  counterSetup?: CounterSetup[];
  sessions: Session[];
  wastageLog?: WastageLog;
  stockStatus?: Record<string, "received" | "short" | "pending">;
  yields?: Record<string, {
    estKg: number;
    chefYieldKg: number;
    actualKg: number;
    wastageKg: number;
    note?: string;
    savedAt?: string;
    rateOverrides?: Record<string, number>;
  }>;
  // Stores per-ingredient stock check (key matches IndentLine.key)
  stockChecks?: Record<string, { inStock: boolean; checkedAt?: string }>;
  // Stores has raised an indent for short items
  indentRaised?: { at: string; shortKeys: string[] };
}

// Compute output shapes

export interface ComputedDish {
  code: string;
  name: string;
  section: string;
  cf: number;
  pending: boolean;
  cost: number;
  reqYield: number;
  scale: number;
  batch100?: number;
  ingredients: Array<{ name: string; unit: string; rate: number; reqQty: number; cost: number }>;
}

export interface ComputedSession {
  id: string;
  name: string;
  pax: number;
  startTime: string;
  endTime: string;
  dishes: ComputedDish[];
  foodCost: number;
  costPerPax: number;
  pendingCount: number;
}

export interface IndentLine {
  key: string;
  name: string;
  unit: string;
  rate: number;
  qty: number;
  cost: number;
}

export interface SectionTotal {
  name: string;
  cost: number;
  color: string;
}

export interface ComputedEvent {
  sessions: ComputedSession[];
  rawCost: number;
  totalPax: number;
  sectionTotals: SectionTotal[];
  indent: IndentLine[];
  costPerPax: number;
  ledger: {
    raw: number;
    labor: number;
    logistics: number;
    wastage: number;
    production: number;
    sellingTotal: number;
    marginRs: number;
    marginPct: number;
  };
  pendingTotal: number;
}
