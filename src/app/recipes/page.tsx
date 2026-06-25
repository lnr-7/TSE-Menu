"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ChefHat, ChevronDown, Package, X } from "lucide-react";
import { getUser } from "@/lib/auth";
import { RECIPE_MASTER } from "@/data/recipes";
import { MENU_MASTER } from "@/data/menu-master";
import { RECIPE_MAP, inr0 } from "@/lib/compute";
import { AppShell, AppHeader } from "@/components/erp/app-shell";
import type { StaffUser } from "@/lib/types";

interface MergedItem {
  code: string;
  name: string;
  section: string;
  subSection: string;
  hasBOM: boolean;
  ingredientCount: number;
  yield100: number | null;
  cost100: number;
}

function buildMergedList(): MergedItem[] {
  const seen = new Set<string>();
  const items: MergedItem[] = [];

  for (const m of MENU_MASTER) {
    seen.add(m.code);
    const r = RECIPE_MAP.get(m.code);
    const hasBOM = !!r && r.ingredients.length > 0;
    items.push({
      code: m.code,
      name: r?.name ?? m.name,
      section: m.section,
      subSection: m.subSection,
      hasBOM,
      ingredientCount: r?.ingredients.length ?? 0,
      yield100: r?.totalYield100Pax ?? null,
      cost100: hasBOM ? r!.ingredients.reduce((a, ig) => a + ig.qty * ig.rate, 0) : 0,
    });
  }

  for (const r of RECIPE_MASTER) {
    if (seen.has(r.code)) continue;
    const hasBOM = r.ingredients.length > 0;
    items.push({
      code: r.code,
      name: r.name,
      section: r.section,
      subSection: r.subCategory,
      hasBOM,
      ingredientCount: r.ingredients.length,
      yield100: r.totalYield100Pax,
      cost100: hasBOM ? r.ingredients.reduce((a, ig) => a + ig.qty * ig.rate, 0) : 0,
    });
  }

  return items;
}

const SECTION_COLORS: Record<string, string> = {
  "Accompaniments": "#0ea5e9",
  "Biryanis & Pulaos": "#d97706",
  "Breakfast": "#f59e0b",
  "Curries Non-Veg": "#dc2626",
  "Curries Veg": "#16a34a",
  "Dal Sambar Rasam": "#ca8a04",
  "Deserts": "#7c3aed",
  "Fresh Chutneys & Pickles": "#059669",
  "Indian Breads": "#b45309",
  "Light Table Accompaniments": "#64748b",
  "Live Stations": "#e11d48",
  "Non-Veg Appetizers": "#db2777",
  "Rice & Noodles": "#2563eb",
  "Salads": "#0d9488",
  "Veg Appetizers": "#ea580c",
  "Welcome Drink": "#0891b2",
  // recipes.ts section names (for BOM-only items)
  "Biryanis": "#d97706",
  "Desserts": "#7c3aed",
  "Fresh Chutneys": "#059669",
  "Dals & Sambhars": "#ca8a04",
  "Welcome Drinks": "#0891b2",
  "Appetizers": "#ea580c",
};

const DEPT_COLORS: Record<string, string> = {
  "South Indian": "#d97706",
  "North Indian": "#ea580c",
  "Indian": "#b45309",
  "Asian": "#dc2626",
  "Continental": "#2563eb",
  "Premium": "#7c3aed",
  "NVR": "#db2777",
  "Ice-Creams": "#0891b2",
  "Confectionary": "#059669",
  "Items": "#64748b",
  "BF": "#f59e0b",
  "LTA": "#475569",
};

export default function RecipesPage() {
  const router = useRouter();
  const [user, setUserState] = useState<StaffUser | null>(null);
  const [query, setQuery] = useState("");
  const [filterSec, setFilterSec] = useState<string>("all");
  const [filterDept, setFilterDept] = useState<string>("all");
  const [bomOnly, setBomOnly] = useState(false);
  const [expandedCode, setExpandedCode] = useState<string | null>(null);

  const allItems = useMemo(() => buildMergedList(), []);

  const sections = useMemo(() => {
    const map: Record<string, number> = {};
    for (const it of allItems) {
      map[it.section] = (map[it.section] ?? 0) + 1;
    }
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count, color: SECTION_COLORS[name] ?? "#94a3b8" }));
  }, [allItems]);

  const depts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const it of allItems) {
      if (it.subSection) map[it.subSection] = (map[it.subSection] ?? 0) + 1;
    }
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count]) => ({ name, count, color: DEPT_COLORS[name] ?? "#94a3b8" }));
  }, [allItems]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return allItems.filter((it) => {
      if (filterSec !== "all" && it.section !== filterSec) return false;
      if (filterDept !== "all" && it.subSection !== filterDept) return false;
      if (bomOnly && !it.hasBOM) return false;
      if (q && !it.name.toLowerCase().includes(q) && !it.code.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [allItems, query, filterSec, filterDept, bomOnly]);

  const bomCount = useMemo(() => allItems.filter((it) => it.hasBOM).length, [allItems]);

  useEffect(() => {
    const u = getUser();
    if (!u) {
      router.replace("/");
      return;
    }
    setUserState(u);
  }, [router]);

  if (!user) return null;

  const activeFilters = (filterSec !== "all" ? 1 : 0) + (filterDept !== "all" ? 1 : 0) + (bomOnly ? 1 : 0);

  return (
    <AppShell user={user}>
      <AppHeader
        title="Master Menu"
        subtitle={`${allItems.length} items · ${bomCount} with BOM`}
      />
      <main className="flex-1 px-7 py-7 space-y-5 overflow-x-hidden">
        {/* Search + filters bar */}
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[240px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or code…"
              className="h-10 w-full rounded-md border border-input bg-card pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            />
          </div>
          <button
            onClick={() => setBomOnly(!bomOnly)}
            className={`h-10 px-3 rounded-md border text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              bomOnly
                ? "bg-brand text-white border-brand"
                : "bg-card border-border text-muted-foreground hover:text-foreground hover:border-foreground/40"
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            BOM Only ({bomCount})
          </button>
          {activeFilters > 0 && (
            <button
              onClick={() => { setFilterSec("all"); setFilterDept("all"); setBomOnly(false); }}
              className="h-10 px-3 rounded-md border border-border text-xs font-semibold text-muted-foreground hover:text-foreground hover:border-foreground/40 transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <X className="h-3 w-3" /> Clear filters
            </button>
          )}
          <span className="text-xs text-muted-foreground ml-auto">
            {filtered.length} of {allItems.length}
          </span>
        </div>

        {/* Section chips */}
        <div className="space-y-2">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Category</div>
          <div className="flex flex-wrap gap-1.5">
            <Chip on={filterSec === "all"} onClick={() => setFilterSec("all")}>
              All
            </Chip>
            {sections.map((s) => (
              <Chip
                key={s.name}
                on={filterSec === s.name}
                onClick={() => setFilterSec(filterSec === s.name ? "all" : s.name)}
              >
                <span className="inline-block w-2 h-2 rounded-sm shrink-0" style={{ background: s.color }} />
                {s.name} <CountTag>{s.count}</CountTag>
              </Chip>
            ))}
          </div>
        </div>

        {/* Sub-section chips */}
        <div className="space-y-2">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Department</div>
          <div className="flex flex-wrap gap-1.5">
            <Chip on={filterDept === "all"} onClick={() => setFilterDept("all")}>
              All
            </Chip>
            {depts.map((d) => (
              <Chip
                key={d.name}
                on={filterDept === d.name}
                onClick={() => setFilterDept(filterDept === d.name ? "all" : d.name)}
              >
                <span className="inline-block w-2 h-2 rounded-full shrink-0" style={{ background: d.color }} />
                {d.name} <CountTag>{d.count}</CountTag>
              </Chip>
            ))}
          </div>
        </div>

        {/* Table */}
        <section className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto max-h-[640px] overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-muted-foreground text-[10px] uppercase tracking-wider sticky top-0 z-10 backdrop-blur-md">
                <tr>
                  <th className="text-left px-4 py-3 font-medium w-8">#</th>
                  <th className="text-left px-4 py-3 font-medium">Item</th>
                  <th className="text-left px-4 py-3 font-medium">Code</th>
                  <th className="text-left px-4 py-3 font-medium">Category</th>
                  <th className="text-left px-4 py-3 font-medium">Dept</th>
                  <th className="text-right px-4 py-3 font-medium">Ingredients</th>
                  <th className="text-right px-4 py-3 font-medium">Yield (100 pax)</th>
                  <th className="text-right px-4 py-3 font-medium">Cost (100 pax)</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-16 text-center text-muted-foreground">
                      <ChefHat className="h-6 w-6 mx-auto mb-3 opacity-30" />
                      <div className="text-sm">No items match your filters.</div>
                    </td>
                  </tr>
                ) : (
                  filtered.map((item, idx) => {
                    const secCol = SECTION_COLORS[item.section] ?? "#94a3b8";
                    const deptCol = DEPT_COLORS[item.subSection] ?? "#94a3b8";
                    const isExpanded = expandedCode === item.code;
                    const recipe = RECIPE_MAP.get(item.code);
                    return (
                      <ItemRow
                        key={item.code}
                        item={item}
                        idx={idx}
                        secCol={secCol}
                        deptCol={deptCol}
                        isExpanded={isExpanded}
                        recipe={recipe}
                        onToggle={() => setExpandedCode(isExpanded ? null : item.code)}
                      />
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </AppShell>
  );
}

function ItemRow({
  item,
  idx,
  secCol,
  deptCol,
  isExpanded,
  recipe,
  onToggle,
}: {
  item: MergedItem;
  idx: number;
  secCol: string;
  deptCol: string;
  isExpanded: boolean;
  recipe: ReturnType<typeof RECIPE_MAP.get>;
  onToggle: () => void;
}) {
  return (
    <>
      <tr
        className={`border-t border-border transition-colors ${
          item.hasBOM ? "hover:bg-muted/20 cursor-pointer" : ""
        }`}
        onClick={item.hasBOM ? onToggle : undefined}
      >
        <td className="px-4 py-2.5 text-[10px] text-muted-foreground font-mono">{idx + 1}</td>
        <td className="px-4 py-2.5">
          <div className="flex items-center gap-2">
            <span className="font-medium text-foreground">{item.name}</span>
            {item.hasBOM && (
              <ChevronDown
                className={`h-3.5 w-3.5 text-muted-foreground transition-transform shrink-0 ${
                  isExpanded ? "rotate-180" : ""
                }`}
              />
            )}
          </div>
        </td>
        <td className="px-4 py-2.5">
          <code className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded font-mono">
            {item.code}
          </code>
        </td>
        <td className="px-4 py-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs text-foreground/80">
            <span className="inline-block w-2 h-2 rounded-sm shrink-0" style={{ background: secCol }} />
            {item.section}
          </span>
        </td>
        <td className="px-4 py-2.5">
          {item.subSection ? (
            <span
              className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full"
              style={{ background: deptCol + "18", color: deptCol }}
            >
              {item.subSection}
            </span>
          ) : (
            <span className="text-muted-foreground text-xs">—</span>
          )}
        </td>
        <td className="px-4 py-2.5 text-right font-mono text-foreground/80">
          {item.hasBOM ? item.ingredientCount : <span className="text-muted-foreground/50">—</span>}
        </td>
        <td className="px-4 py-2.5 text-right font-mono text-foreground/80">
          {item.yield100 != null ? `${item.yield100.toFixed(1)} kg` : <span className="text-muted-foreground/50">—</span>}
        </td>
        <td className="px-4 py-2.5 text-right font-mono font-semibold">
          {item.hasBOM ? (
            <span className="text-brand">{inr0(item.cost100)}</span>
          ) : (
            <span className="text-muted-foreground/50">—</span>
          )}
        </td>
      </tr>
      {isExpanded && recipe && (
        <tr className="border-t border-border/50">
          <td colSpan={8} className="px-6 py-4 bg-muted/20">
            <div className="grid grid-cols-[1fr_auto_auto_auto] gap-x-6 gap-y-1 text-xs max-w-2xl">
              <div className="font-semibold text-muted-foreground uppercase tracking-wider text-[10px] pb-1">Ingredient</div>
              <div className="font-semibold text-muted-foreground uppercase tracking-wider text-[10px] pb-1 text-right">Qty</div>
              <div className="font-semibold text-muted-foreground uppercase tracking-wider text-[10px] pb-1 text-right">Unit</div>
              <div className="font-semibold text-muted-foreground uppercase tracking-wider text-[10px] pb-1 text-right">Rate</div>
              {recipe.ingredients.map((ig, i) => (
                <InlineIngredient key={i} ig={ig} />
              ))}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function InlineIngredient({ ig }: { ig: { name: string; qty: number; unit: string; rate: number } }) {
  return (
    <>
      <div className="text-foreground py-0.5">{ig.name}</div>
      <div className="text-foreground/80 font-mono text-right py-0.5">{ig.qty}</div>
      <div className="text-foreground/60 text-right py-0.5">{ig.unit}</div>
      <div className="text-foreground/80 font-mono text-right py-0.5">₹{ig.rate}</div>
    </>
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
