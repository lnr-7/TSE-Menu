"use client";

import { useState, useEffect, useRef } from "react";
import { Search, ChefHat, Scale, Users, Package, ArrowRight, X, Loader2, ChevronDown, ChevronRight } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { getPortionForCategory } from "@/lib/portion-standards";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Section } from "@/components/dashboard-panel";

interface Ingredient {
  name: string;
  qty: number;
  uom: string;
  rate: number;
  line_cost: number;
}

interface Recipe {
  id: number;
  item_name: string;
  menu_code: string;
  menu_category: string | null;
  total_yield_kg: number;
  total_cost_100pax: number;
  ingredients_json: Ingredient[];
}

export function YieldEstimator() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Recipe[]>([]);
  const [selected, setSelected] = useState<Recipe | null>(null);
  const [pax, setPax] = useState("");
  const [chefEstimate, setChefEstimate] = useState("");
  const [actualYield, setActualYield] = useState("");
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  async function loadRecipeFull(id: number) {
    const { data } = await supabase
      .from("recipes")
      .select("id, item_name, menu_code, menu_category, total_yield_kg, total_cost_100pax, ingredients_json")
      .eq("id", id)
      .single();
    if (data) selectRecipe(data as Recipe);
  }

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSearch(value: string) {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (value.length < 2) {
      setResults([]);
      setShowDropdown(false);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      const { data } = await supabase
        .from("recipes")
        .select("id, item_name, menu_code, menu_category, total_yield_kg, total_cost_100pax, ingredients_json")
        .ilike("item_name", `%${value}%`)
        .limit(10);
      setResults((data as Recipe[]) ?? []);
      setShowDropdown(true);
      setSearching(false);
    }, 300);
  }

  function selectRecipe(recipe: Recipe) {
    setSelected(recipe);
    setQuery(recipe.item_name);
    setShowDropdown(false);
    setPax("");
    setChefEstimate("");
    setActualYield("");
  }

  function clearSelection() {
    setSelected(null);
    setQuery("");
    setPax("");
    setChefEstimate("");
    setActualYield("");
    setResults([]);
  }

  const paxNum = Number(pax) || 0;
  const portion = selected ? getPortionForCategory(selected.menu_category) : null;
  const yieldPer100 = selected?.total_yield_kg ?? 0;

  const systemYieldKg = paxNum > 0 ? (yieldPer100 / 100) * paxNum : 0;
  const systemYieldG = systemYieldKg * 1000;
  const systemPortions = portion && systemYieldG > 0 ? Math.floor(systemYieldG / portion.grams) : 0;

  const chefEstKg = Number(chefEstimate) || 0;
  const chefEstG = chefEstKg * 1000;
  const chefEstPortions = portion && chefEstG > 0 ? Math.floor(chefEstG / portion.grams) : 0;

  const actualKg = Number(actualYield) || 0;
  const actualG = actualKg * 1000;
  const actualPortions = portion && actualG > 0 ? Math.floor(actualG / portion.grams) : 0;
  const actualPaxCoverage = paxNum > 0 && actualPortions > 0 ? (actualPortions / paxNum) * 100 : 0;

  const scaledIngredients =
    selected?.ingredients_json?.map((ing) => ({
      ...ing,
      scaledQty: paxNum > 0 ? (ing.qty / 100) * paxNum : ing.qty,
      scaledCost: paxNum > 0 ? (ing.line_cost / 100) * paxNum : ing.line_cost,
    })) ?? [];

  const scaledTotalCost =
    paxNum > 0
      ? ((selected?.total_cost_100pax ?? 0) / 100) * paxNum
      : (selected?.total_cost_100pax ?? 0);

  return (
    <div className="space-y-8">
      {/* Search */}
      <Section title="Find Recipe">
        <div className="relative" ref={dropdownRef}>
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
              onFocus={() => results.length > 0 && setShowDropdown(true)}
              placeholder="Search by item name... e.g. Biryani, Paneer, Dal"
              className="pl-10 pr-10 h-12 text-base"
            />
            {searching && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground animate-spin" />
            )}
            {selected && !searching && (
              <button onClick={clearSelection} className="absolute right-3 top-1/2 -translate-y-1/2">
                <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </div>

          {showDropdown && results.length > 0 && (
            <div className="absolute z-50 w-full mt-1 bg-card border border-border rounded-lg shadow-lg max-h-64 overflow-y-auto">
              {results.map((r) => (
                <button
                  key={r.id}
                  onClick={() => selectRecipe(r)}
                  className="w-full text-left px-4 py-3 hover:bg-muted border-b border-border last:border-0 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-sm font-medium text-foreground">{r.item_name}</span>
                      <span className="text-xs text-muted-foreground ml-2">{r.menu_code}</span>
                    </div>
                    <span className="text-[10px] font-medium text-brand">
                      {r.menu_category ?? "Uncategorized"}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    Yield: {r.total_yield_kg ? `${r.total_yield_kg}kg` : "N/A"} / 100 pax &middot; ₹{Number(r.total_cost_100pax ?? 0).toLocaleString("en-IN")}
                  </div>
                </button>
              ))}
            </div>
          )}

          {showDropdown && results.length === 0 && query.length >= 2 && !searching && (
            <div className="absolute z-50 w-full mt-1 bg-card border border-border rounded-lg p-4 text-center text-sm text-muted-foreground">
              No recipes found for &ldquo;{query}&rdquo;
            </div>
          )}
        </div>
      </Section>

      {/* Inline Browse by Category */}
      {!selected && (
        <InlineMenuBrowser onSelect={(id) => loadRecipeFull(id)} />
      )}

      {selected && (
        <>
          {/* Recipe Info */}
          <Section title="Selected Recipe">
            <div className="bg-card border border-border rounded-lg p-5">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-foreground">{selected.item_name}</h3>
                  <div className="flex items-center gap-3 mt-1">
                    <code className="text-xs bg-brand/10 text-brand px-2 py-0.5 rounded">
                      {selected.menu_code}
                    </code>
                    <span className="text-xs text-muted-foreground">
                      {selected.menu_category ?? "Uncategorized"}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-muted-foreground">Base Yield (100 pax)</div>
                  <div className="text-lg font-bold text-brand">{selected.total_yield_kg} kg</div>
                </div>
              </div>

              {portion && (
                <div className="flex items-center gap-2 px-3 py-2 bg-muted rounded-lg">
                  <Scale className="h-4 w-4 text-brand" />
                  <span className="text-sm text-foreground">
                    Standard Portion: <strong>{portion.grams}{portion.unit}</strong> per person
                  </span>
                  <span className="text-xs text-muted-foreground ml-auto">
                    ({selected.menu_category})
                  </span>
                </div>
              )}
            </div>
          </Section>

          {/* Calculations */}
          <Section title="Yield Calculation">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="bg-card border border-border rounded-lg p-5">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Users className="h-3.5 w-3.5" /> Target Pax
                </Label>
                <Input
                  type="number"
                  value={pax}
                  onChange={(e) => setPax(e.target.value)}
                  placeholder="e.g. 500"
                  className="text-xl font-bold text-center h-14"
                />
              </div>

              <div className="bg-card border border-border rounded-lg p-5">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Package className="h-3.5 w-3.5" /> System Estimated Yield
                </Label>
                <div className="h-14 flex items-center justify-center rounded-lg bg-muted border border-dashed border-border">
                  {paxNum > 0 ? (
                    <span className="text-xl font-bold text-muted-foreground">
                      {systemYieldKg.toFixed(2)} kg
                    </span>
                  ) : (
                    <span className="text-sm text-muted-foreground">Enter pax first</span>
                  )}
                </div>
                {paxNum > 0 && (
                  <div className="mt-2 text-center text-xs text-muted-foreground">
                    ≈ {systemPortions} portions @ {portion?.grams}{portion?.unit}/person
                  </div>
                )}
              </div>

              <div className="bg-card border border-border rounded-lg p-5">
                <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                  <span className="text-sm">₹</span> Estimated Cost
                </Label>
                <div className="h-14 flex items-center justify-center rounded-lg bg-muted border border-dashed border-border">
                  {paxNum > 0 ? (
                    <span className="text-xl font-bold text-muted-foreground">
                      ₹{scaledTotalCost.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                    </span>
                  ) : (
                    <span className="text-sm text-muted-foreground">—</span>
                  )}
                </div>
                {paxNum > 0 && (
                  <div className="mt-2 text-center text-xs text-muted-foreground">
                    ₹{(scaledTotalCost / paxNum).toFixed(2)} per pax
                  </div>
                )}
              </div>
            </div>
          </Section>

          {/* Chef Inputs */}
          <Section title="Chef Yield Entry">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-card border border-brand/20 rounded-lg p-5">
                <Label className="text-xs uppercase tracking-wider mb-3 flex items-center gap-2 text-brand">
                  <ChefHat className="h-3.5 w-3.5" /> Chef Estimated Yield (Pre-Event)
                </Label>
                <div className="flex gap-2 items-end">
                  <Input
                    type="number"
                    step="0.1"
                    value={chefEstimate}
                    onChange={(e) => setChefEstimate(e.target.value)}
                    placeholder="kg"
                    className="text-lg font-bold h-12"
                  />
                  <span className="text-sm text-muted-foreground pb-3">kg</span>
                </div>
                {chefEstKg > 0 && (
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="text-brand">{chefEstPortions} portions</span>
                    {paxNum > 0 && (
                      <span className={chefEstPortions >= paxNum ? "text-brand" : "text-destructive"}>
                        {((chefEstPortions / paxNum) * 100).toFixed(1)}% of {paxNum} pax
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="bg-card border border-brand/20 rounded-lg p-5">
                <Label className="text-xs uppercase tracking-wider mb-3 flex items-center gap-2 text-brand">
                  <Scale className="h-3.5 w-3.5" /> Actual Yield (Post-Cooking)
                </Label>
                <div className="flex gap-2 items-end">
                  <Input
                    type="number"
                    step="0.1"
                    value={actualYield}
                    onChange={(e) => setActualYield(e.target.value)}
                    placeholder="kg"
                    className="text-lg font-bold h-12"
                  />
                  <span className="text-sm text-muted-foreground pb-3">kg</span>
                </div>
                {actualKg > 0 && (
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="text-brand">{actualPortions} portions</span>
                    {paxNum > 0 && (
                      <span className={actualPortions >= paxNum ? "text-brand" : "text-destructive"}>
                        {actualPaxCoverage.toFixed(1)}% of {paxNum} pax
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </Section>

          {/* Comparison */}
          {paxNum > 0 && (chefEstKg > 0 || actualKg > 0) && (
            <Section title="Yield Comparison">
              <div className="bg-card border border-border rounded-lg p-5">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-2 text-muted-foreground font-medium">Metric</th>
                        <th className="text-center py-2 text-muted-foreground">System Est.</th>
                        {chefEstKg > 0 && <th className="text-center py-2 text-brand">Chef Est.</th>}
                        {actualKg > 0 && <th className="text-center py-2 text-brand">Actual</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      <tr>
                        <td className="py-2.5 text-muted-foreground">Total Yield</td>
                        <td className="py-2.5 text-center text-muted-foreground">{systemYieldKg.toFixed(2)} kg</td>
                        {chefEstKg > 0 && <td className="py-2.5 text-center text-foreground">{chefEstKg.toFixed(2)} kg</td>}
                        {actualKg > 0 && <td className="py-2.5 text-center font-semibold text-foreground">{actualKg.toFixed(2)} kg</td>}
                      </tr>
                      <tr>
                        <td className="py-2.5 text-muted-foreground">No. of Portions</td>
                        <td className="py-2.5 text-center text-muted-foreground">{systemPortions}</td>
                        {chefEstKg > 0 && <td className="py-2.5 text-center text-foreground">{chefEstPortions}</td>}
                        {actualKg > 0 && <td className="py-2.5 text-center font-semibold text-foreground">{actualPortions}</td>}
                      </tr>
                      <tr>
                        <td className="py-2.5 text-muted-foreground">Pax Coverage</td>
                        <td className="py-2.5 text-center text-muted-foreground">
                          {((systemPortions / paxNum) * 100).toFixed(1)}%
                        </td>
                        {chefEstKg > 0 && (
                          <td className="py-2.5 text-center">
                            <span className={chefEstPortions >= paxNum ? "text-brand" : "text-destructive"}>
                              {((chefEstPortions / paxNum) * 100).toFixed(1)}%
                            </span>
                          </td>
                        )}
                        {actualKg > 0 && (
                          <td className="py-2.5 text-center">
                            <span className={actualPortions >= paxNum ? "text-brand" : "text-destructive"}>
                              {actualPaxCoverage.toFixed(1)}%
                            </span>
                          </td>
                        )}
                      </tr>
                      <tr>
                        <td className="py-2.5 text-muted-foreground">Portion Size</td>
                        <td
                          className="py-2.5 text-center text-muted-foreground"
                          colSpan={1 + (chefEstKg > 0 ? 1 : 0) + (actualKg > 0 ? 1 : 0)}
                        >
                          {portion?.grams}{portion?.unit} / person
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                {actualKg > 0 && (
                  <div
                    className={`mt-4 px-4 py-3 rounded-lg text-sm font-medium ${
                      actualPortions >= paxNum
                        ? "bg-brand/10 text-brand border border-brand/20"
                        : "bg-destructive/10 text-destructive border border-destructive/20"
                    }`}
                  >
                    {actualPortions >= paxNum
                      ? `Sufficient — ${actualPortions - paxNum} extra portions (buffer: ${((actualPortions / paxNum - 1) * 100).toFixed(1)}%)`
                      : `Shortfall — ${paxNum - actualPortions} portions short (deficit: ${((1 - actualPortions / paxNum) * 100).toFixed(1)}%)`}
                  </div>
                )}
              </div>
            </Section>
          )}

          {/* Ingredients */}
          {scaledIngredients.length > 0 && (
            <Section title="Ingredients">
              <div className="bg-card border border-border rounded-lg p-5">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-medium text-foreground">Ingredient Breakdown</span>
                  {paxNum > 0 && (
                    <span className="text-[10px] font-medium text-brand uppercase tracking-wider">
                      Scaled for {paxNum} pax
                    </span>
                  )}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-2 text-muted-foreground font-medium">#</th>
                        <th className="text-left py-2 text-muted-foreground font-medium">Ingredient</th>
                        <th className="text-right py-2 text-muted-foreground font-medium">
                          {paxNum > 0 ? "Qty (Scaled)" : "Qty (100 pax)"}
                        </th>
                        <th className="text-center py-2 text-muted-foreground font-medium">UOM</th>
                        <th className="text-right py-2 text-muted-foreground font-medium">Rate</th>
                        <th className="text-right py-2 text-muted-foreground font-medium">Cost</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {scaledIngredients.map((ing, i) => (
                        <tr key={i} className="hover:bg-muted/50 transition-colors">
                          <td className="py-2 text-muted-foreground">{i + 1}</td>
                          <td className="py-2 text-foreground">{ing.name}</td>
                          <td className="py-2 text-right font-mono text-brand">
                            {ing.scaledQty.toFixed(2)}
                          </td>
                          <td className="py-2 text-center text-muted-foreground">{ing.uom}</td>
                          <td className="py-2 text-right text-muted-foreground">₹{ing.rate}</td>
                          <td className="py-2 text-right font-mono text-foreground">
                            ₹{ing.scaledCost.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="border-t border-border">
                        <td colSpan={5} className="py-2.5 text-right font-semibold text-foreground">
                          Total
                        </td>
                        <td className="py-2.5 text-right font-semibold font-mono text-brand">
                          ₹{scaledTotalCost.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </Section>
          )}
        </>
      )}

      {/* Empty State */}
      {!selected && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 rounded-full bg-brand/10 flex items-center justify-center mb-4">
            <ChefHat className="h-7 w-7 text-brand" />
          </div>
          <h3 className="text-base font-medium text-foreground mb-2">Yield Estimation</h3>
          <p className="text-sm text-muted-foreground max-w-md">
            Search for a recipe item above to view ingredients, estimate yield for your target pax,
            and record actual cooking yield.
          </p>
          <div className="flex items-center gap-2 mt-5 text-xs text-muted-foreground">
            <span>Search Item</span>
            <ArrowRight className="h-3 w-3" />
            <span>Set Pax</span>
            <ArrowRight className="h-3 w-3" />
            <span>View Estimate</span>
            <ArrowRight className="h-3 w-3" />
            <span>Enter Actual</span>
          </div>
        </div>
      )}
    </div>
  );
}

interface BrowseItem {
  id: number;
  item_name: string;
  menu_code: string;
  menu_category: string | null;
  total_yield_kg: number | null;
  total_cost_100pax: number | null;
}

function InlineMenuBrowser({ onSelect }: { onSelect: (id: number) => void }) {
  const [items, setItems] = useState<BrowseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("recipes")
        .select("id, item_name, menu_code, menu_category, total_yield_kg, total_cost_100pax")
        .order("menu_category")
        .order("item_name");
      setItems((data as BrowseItem[]) ?? []);
      setLoading(false);
    })();
  }, []);

  const grouped = new Map<string, BrowseItem[]>();
  for (const item of items) {
    const cat = item.menu_category ?? "Uncategorized";
    if (!grouped.has(cat)) grouped.set(cat, []);
    grouped.get(cat)!.push(item);
  }
  const categories = Array.from(grouped.entries()).sort((a, b) => a[0].localeCompare(b[0]));

  function toggle(cat: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  }

  return (
    <Section title="Or Browse by Category">
      {loading ? (
        <div className="flex items-center justify-center py-12 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin mr-2" />
          Loading menu...
        </div>
      ) : (
        <div className="space-y-2">
          {categories.map(([catName, catItems]) => {
            const isOpen = expanded.has(catName);
            return (
              <div key={catName} className="rounded-xl overflow-hidden border border-border bg-card card-lift">
                <button
                  onClick={() => toggle(catName)}
                  className="w-full flex items-center justify-between px-5 py-4 bg-muted/40 hover:bg-muted transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    {isOpen ? (
                      <ChevronDown className="h-4 w-4 text-brand shrink-0" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                    )}
                    <span className="text-sm font-semibold text-foreground uppercase tracking-wider">
                      {catName}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-brand bg-brand/10 px-2.5 py-1 rounded-full">
                    {catItems.length} items
                  </span>
                </button>

                {isOpen && (
                  <div className="divide-y divide-border">
                    {catItems.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => onSelect(item.id)}
                        className="w-full text-left px-5 py-3 hover:bg-brand/5 transition-colors cursor-pointer group flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <code className="text-[10px] bg-brand/10 text-brand px-1.5 py-0.5 rounded shrink-0 font-mono">
                            {item.menu_code}
                          </code>
                          <span className="text-sm text-foreground truncate group-hover:text-brand transition-colors">
                            {item.item_name}
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground font-mono shrink-0">
                          {item.total_yield_kg ? `${item.total_yield_kg} kg` : "—"}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Section>
  );
}
