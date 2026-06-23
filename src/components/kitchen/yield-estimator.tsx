"use client";

import { useState, useEffect, useRef } from "react";
import { Search, ChefHat, Scale, Users, Package, ArrowRight, X, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { getPortionForCategory } from "@/lib/portion-standards";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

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

  // System estimated yield = (total_yield_kg / 100) * pax
  const systemYieldKg = paxNum > 0 ? (yieldPer100 / 100) * paxNum : 0;
  const systemYieldG = systemYieldKg * 1000;

  // System estimated portions = systemYieldG / portion grams
  const systemPortions = portion && systemYieldG > 0 ? Math.floor(systemYieldG / portion.grams) : 0;

  // Chef pre-event estimate
  const chefEstKg = Number(chefEstimate) || 0;
  const chefEstG = chefEstKg * 1000;
  const chefEstPortions = portion && chefEstG > 0 ? Math.floor(chefEstG / portion.grams) : 0;

  // Actual yield (post-cooking)
  const actualKg = Number(actualYield) || 0;
  const actualG = actualKg * 1000;
  const actualPortions = portion && actualG > 0 ? Math.floor(actualG / portion.grams) : 0;
  const actualPaxCoverage = paxNum > 0 && actualPortions > 0 ? ((actualPortions / paxNum) * 100) : 0;

  // Scaled ingredients for pax
  const scaledIngredients = selected?.ingredients_json?.map((ing) => ({
    ...ing,
    scaledQty: paxNum > 0 ? (ing.qty / 100) * paxNum : ing.qty,
    scaledCost: paxNum > 0 ? (ing.line_cost / 100) * paxNum : ing.line_cost,
  })) ?? [];

  const scaledTotalCost = paxNum > 0
    ? (selected?.total_cost_100pax ?? 0) / 100 * paxNum
    : selected?.total_cost_100pax ?? 0;

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="relative" ref={dropdownRef}>
        <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-2 block">
          Search Recipe Item
        </Label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            onFocus={() => results.length > 0 && setShowDropdown(true)}
            placeholder="Type item name... e.g. Biryani, Paneer, Dal"
            className="pl-10 pr-10 bg-[#1A1510] border-[#F1B53D]/20 focus:border-[#EF9700] h-11"
          />
          {searching && (
            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground animate-spin" />
          )}
          {selected && !searching && (
            <button onClick={clearSelection} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="h-4 w-4 text-muted-foreground hover:text-white" />
            </button>
          )}
        </div>

        {showDropdown && results.length > 0 && (
          <div className="absolute z-50 w-full mt-1 bg-[#1A1510] border border-[#F1B53D]/20 rounded-lg shadow-xl max-h-64 overflow-y-auto">
            {results.map((r) => (
              <button
                key={r.id}
                onClick={() => selectRecipe(r)}
                className="w-full text-left px-4 py-3 hover:bg-[#EF9700]/10 border-b border-[#F1B53D]/8 last:border-0 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-sm font-medium text-[#FFF8E7]">{r.item_name}</span>
                    <span className="text-xs text-muted-foreground ml-2">{r.menu_code}</span>
                  </div>
                  <Badge variant="outline" className="text-[10px] border-[#EF9700]/30 text-[#EF9700]">
                    {r.menu_category ?? "Uncategorized"}
                  </Badge>
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  Yield: {r.total_yield_kg ? `${r.total_yield_kg}kg` : "N/A"} / 100 pax &middot; ₹{Number(r.total_cost_100pax ?? 0).toLocaleString("en-IN")}
                </div>
              </button>
            ))}
          </div>
        )}

        {showDropdown && results.length === 0 && query.length >= 2 && !searching && (
          <div className="absolute z-50 w-full mt-1 bg-[#1A1510] border border-[#F1B53D]/20 rounded-lg p-4 text-center text-sm text-muted-foreground">
            No recipes found for &ldquo;{query}&rdquo;
          </div>
        )}
      </div>

      {/* Selected Recipe Card */}
      {selected && (
        <div className="space-y-6">
          {/* Recipe Info Header */}
          <div className="bg-[#1A1510] border border-[#F1B53D]/15 rounded-xl p-5">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-[#FFF8E7]">{selected.item_name}</h3>
                <div className="flex items-center gap-3 mt-1">
                  <code className="text-xs bg-[#EF9700]/15 text-[#EF9700] px-2 py-0.5 rounded">
                    {selected.menu_code}
                  </code>
                  <Badge variant="outline" className="border-[#F1B53D]/20 text-[#9A8B6E] text-[10px]">
                    {selected.menu_category ?? "Uncategorized"}
                  </Badge>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-muted-foreground">Base Yield (100 pax)</div>
                <div className="text-lg font-bold text-[#EF9700]">{selected.total_yield_kg} kg</div>
              </div>
            </div>

            {/* Portion Size Info */}
            {portion && (
              <div className="flex items-center gap-2 px-3 py-2 bg-[#EF9700]/8 rounded-lg">
                <Scale className="h-4 w-4 text-[#EF9700]" />
                <span className="text-sm text-[#FFF8E7]">
                  Standard Portion: <strong>{portion.grams}{portion.unit}</strong> per person
                </span>
                <span className="text-xs text-muted-foreground ml-auto">
                  ({selected.menu_category})
                </span>
              </div>
            )}
          </div>

          {/* Pax Input + Yield Calculations */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Target Pax */}
            <div className="bg-[#1A1510] border border-[#F1B53D]/15 rounded-xl p-5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                <Users className="h-3.5 w-3.5" /> Target Pax
              </Label>
              <Input
                type="number"
                value={pax}
                onChange={(e) => setPax(e.target.value)}
                placeholder="e.g. 500"
                className="bg-[#0F0D08] border-[#F1B53D]/20 focus:border-[#EF9700] text-xl font-bold text-center h-14"
              />
            </div>

            {/* System Estimated Yield - Grey */}
            <div className="bg-[#1A1510] border border-[#F1B53D]/15 rounded-xl p-5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                <Package className="h-3.5 w-3.5" /> System Estimated Yield
              </Label>
              <div className="h-14 flex items-center justify-center rounded-lg bg-[#0F0D08] border border-dashed border-[#555]/40">
                {paxNum > 0 ? (
                  <span className="text-xl font-bold text-[#888]">
                    {systemYieldKg.toFixed(2)} kg
                  </span>
                ) : (
                  <span className="text-sm text-[#555]">Enter pax first</span>
                )}
              </div>
              {paxNum > 0 && (
                <div className="mt-2 text-center text-xs text-[#666]">
                  ≈ {systemPortions} portions @ {portion?.grams}{portion?.unit}/person
                </div>
              )}
            </div>

            {/* Cost Estimate */}
            <div className="bg-[#1A1510] border border-[#F1B53D]/15 rounded-xl p-5">
              <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                <span className="text-sm">₹</span> Estimated Cost
              </Label>
              <div className="h-14 flex items-center justify-center rounded-lg bg-[#0F0D08] border border-dashed border-[#555]/40">
                {paxNum > 0 ? (
                  <span className="text-xl font-bold text-[#888]">
                    ₹{scaledTotalCost.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                  </span>
                ) : (
                  <span className="text-sm text-[#555]">—</span>
                )}
              </div>
              {paxNum > 0 && (
                <div className="mt-2 text-center text-xs text-[#666]">
                  ₹{(scaledTotalCost / paxNum).toFixed(2)} per pax
                </div>
              )}
            </div>
          </div>

          {/* Chef Yield Inputs */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Chef Pre-Event Estimate */}
            <div className="bg-[#1A1510] border border-[#2ECC71]/25 rounded-xl p-5">
              <Label className="text-xs uppercase tracking-wider mb-3 flex items-center gap-2 text-[#2ECC71]">
                <ChefHat className="h-3.5 w-3.5" /> Chef Estimated Yield (Pre-Event)
              </Label>
              <div className="flex gap-2 items-end">
                <Input
                  type="number"
                  step="0.1"
                  value={chefEstimate}
                  onChange={(e) => setChefEstimate(e.target.value)}
                  placeholder="kg"
                  className="bg-[#0F0D08] border-[#2ECC71]/30 focus:border-[#2ECC71] text-lg font-bold h-12"
                />
                <span className="text-sm text-muted-foreground pb-3">kg</span>
              </div>
              {chefEstKg > 0 && (
                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-[#2ECC71]">
                    {chefEstPortions} portions
                  </span>
                  {paxNum > 0 && (
                    <span className={chefEstPortions >= paxNum ? "text-[#2ECC71]" : "text-[#E74C3C]"}>
                      {((chefEstPortions / paxNum) * 100).toFixed(1)}% of {paxNum} pax
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Actual Yield Post-Cooking */}
            <div className="bg-[#1A1510] border border-[#F1B53D]/25 rounded-xl p-5">
              <Label className="text-xs uppercase tracking-wider mb-3 flex items-center gap-2 text-[#F1B53D]">
                <Scale className="h-3.5 w-3.5" /> Actual Yield (Post-Cooking)
              </Label>
              <div className="flex gap-2 items-end">
                <Input
                  type="number"
                  step="0.1"
                  value={actualYield}
                  onChange={(e) => setActualYield(e.target.value)}
                  placeholder="kg"
                  className="bg-[#0F0D08] border-[#F1B53D]/30 focus:border-[#F1B53D] text-lg font-bold h-12"
                />
                <span className="text-sm text-muted-foreground pb-3">kg</span>
              </div>
              {actualKg > 0 && (
                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-[#F1B53D]">
                    {actualPortions} portions
                  </span>
                  {paxNum > 0 && (
                    <span className={actualPortions >= paxNum ? "text-[#2ECC71]" : "text-[#E74C3C]"}>
                      {actualPaxCoverage.toFixed(1)}% of {paxNum} pax
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Yield Comparison Summary */}
          {paxNum > 0 && (chefEstKg > 0 || actualKg > 0) && (
            <div className="bg-[#1A1510] border border-[#F1B53D]/15 rounded-xl p-5">
              <h4 className="text-sm font-bold text-[#FFF8E7] uppercase tracking-wider mb-4">
                Yield Comparison
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#F1B53D]/10">
                      <th className="text-left py-2 text-muted-foreground font-medium">Metric</th>
                      <th className="text-center py-2 text-[#888]">System Est.</th>
                      {chefEstKg > 0 && <th className="text-center py-2 text-[#2ECC71]">Chef Est.</th>}
                      {actualKg > 0 && <th className="text-center py-2 text-[#F1B53D]">Actual</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1B53D]/8">
                    <tr>
                      <td className="py-2.5 text-muted-foreground">Total Yield</td>
                      <td className="py-2.5 text-center text-[#888]">{systemYieldKg.toFixed(2)} kg</td>
                      {chefEstKg > 0 && <td className="py-2.5 text-center text-[#2ECC71]">{chefEstKg.toFixed(2)} kg</td>}
                      {actualKg > 0 && <td className="py-2.5 text-center text-[#F1B53D]">{actualKg.toFixed(2)} kg</td>}
                    </tr>
                    <tr>
                      <td className="py-2.5 text-muted-foreground">No. of Portions</td>
                      <td className="py-2.5 text-center text-[#888]">{systemPortions}</td>
                      {chefEstKg > 0 && <td className="py-2.5 text-center text-[#2ECC71]">{chefEstPortions}</td>}
                      {actualKg > 0 && <td className="py-2.5 text-center text-[#F1B53D]">{actualPortions}</td>}
                    </tr>
                    <tr>
                      <td className="py-2.5 text-muted-foreground">Pax Coverage</td>
                      <td className="py-2.5 text-center text-[#888]">
                        {((systemPortions / paxNum) * 100).toFixed(1)}%
                      </td>
                      {chefEstKg > 0 && (
                        <td className="py-2.5 text-center">
                          <span className={chefEstPortions >= paxNum ? "text-[#2ECC71]" : "text-[#E74C3C]"}>
                            {((chefEstPortions / paxNum) * 100).toFixed(1)}%
                          </span>
                        </td>
                      )}
                      {actualKg > 0 && (
                        <td className="py-2.5 text-center">
                          <span className={actualPortions >= paxNum ? "text-[#2ECC71]" : "text-[#E74C3C]"}>
                            {actualPaxCoverage.toFixed(1)}%
                          </span>
                        </td>
                      )}
                    </tr>
                    <tr>
                      <td className="py-2.5 text-muted-foreground">Portion Size</td>
                      <td className="py-2.5 text-center text-[#888]" colSpan={1 + (chefEstKg > 0 ? 1 : 0) + (actualKg > 0 ? 1 : 0)}>
                        {portion?.grams}{portion?.unit} / person
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              {actualKg > 0 && (
                <div className={`mt-4 px-4 py-3 rounded-lg text-sm font-medium ${
                  actualPortions >= paxNum
                    ? "bg-[#2ECC71]/10 text-[#2ECC71] border border-[#2ECC71]/20"
                    : "bg-[#E74C3C]/10 text-[#E74C3C] border border-[#E74C3C]/20"
                }`}>
                  {actualPortions >= paxNum
                    ? `✓ Sufficient — ${actualPortions - paxNum} extra portions available (buffer: ${((actualPortions / paxNum - 1) * 100).toFixed(1)}%)`
                    : `⚠ Shortfall — ${paxNum - actualPortions} portions short (deficit: ${((1 - actualPortions / paxNum) * 100).toFixed(1)}%)`
                  }
                </div>
              )}
            </div>
          )}

          {/* Scaled Ingredients Table */}
          {scaledIngredients.length > 0 && (
            <div className="bg-[#1A1510] border border-[#F1B53D]/15 rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-sm font-bold text-[#FFF8E7] uppercase tracking-wider">
                  Ingredients
                </h4>
                {paxNum > 0 && (
                  <Badge variant="outline" className="border-[#EF9700]/30 text-[#EF9700] text-[10px]">
                    Scaled for {paxNum} pax
                  </Badge>
                )}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#F1B53D]/10">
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
                  <tbody className="divide-y divide-[#F1B53D]/8">
                    {scaledIngredients.map((ing, i) => (
                      <tr key={i} className="hover:bg-[#EF9700]/5 transition-colors">
                        <td className="py-2 text-muted-foreground">{i + 1}</td>
                        <td className="py-2 text-[#FFF8E7]">{ing.name}</td>
                        <td className="py-2 text-right font-mono text-[#EF9700]">
                          {ing.scaledQty.toFixed(2)}
                        </td>
                        <td className="py-2 text-center text-muted-foreground">{ing.uom}</td>
                        <td className="py-2 text-right text-muted-foreground">₹{ing.rate}</td>
                        <td className="py-2 text-right font-mono text-[#FFF8E7]">
                          ₹{ing.scaledCost.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-[#F1B53D]/20">
                      <td colSpan={5} className="py-2.5 text-right font-bold text-[#FFF8E7]">Total</td>
                      <td className="py-2.5 text-right font-bold font-mono text-[#EF9700]">
                        ₹{scaledTotalCost.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!selected && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-[#EF9700]/10 flex items-center justify-center mb-4">
            <ChefHat className="h-8 w-8 text-[#EF9700]" />
          </div>
          <h3 className="text-lg font-medium text-[#FFF8E7] mb-2">Yield Estimation</h3>
          <p className="text-sm text-muted-foreground max-w-md">
            Search for a recipe item above to view ingredients, estimate yield for your target pax,
            and record actual cooking yield.
          </p>
          <div className="flex items-center gap-2 mt-4 text-xs text-muted-foreground">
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
