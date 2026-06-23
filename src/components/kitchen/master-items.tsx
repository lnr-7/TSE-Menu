"use client";

import { useState, useEffect, useRef } from "react";
import { Search, ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Input } from "@/components/ui/input";

interface RecipeItem {
  id: number;
  item_name: string;
  menu_code: string;
  menu_category: string | null;
  total_yield_kg: number | null;
  total_cost_100pax: number | null;
}

interface CategoryGroup {
  name: string;
  items: RecipeItem[];
}

export function MasterItems() {
  const [items, setItems] = useState<RecipeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("recipes")
        .select("id, item_name, menu_code, menu_category, total_yield_kg, total_cost_100pax")
        .order("menu_category")
        .order("item_name");
      setItems((data as RecipeItem[]) ?? []);
      setLoading(false);
    })();
  }, []);

  const filtered = items.filter((item) => {
    const matchesSearch =
      !query ||
      item.item_name.toLowerCase().includes(query.toLowerCase()) ||
      item.menu_code.toLowerCase().includes(query.toLowerCase()) ||
      (item.menu_category ?? "").toLowerCase().includes(query.toLowerCase());
    const matchesCategory = !activeCategory || item.menu_category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const categories: CategoryGroup[] = [];
  const catMap = new Map<string, RecipeItem[]>();
  for (const item of filtered) {
    const cat = item.menu_category ?? "Uncategorized";
    if (!catMap.has(cat)) catMap.set(cat, []);
    catMap.get(cat)!.push(item);
  }
  for (const [name, catItems] of catMap) {
    categories.push({ name, items: catItems });
  }
  categories.sort((a, b) => a.name.localeCompare(b.name));

  const allCategories: { name: string; count: number }[] = [];
  const allCatMap = new Map<string, number>();
  for (const item of items) {
    const cat = item.menu_category ?? "Uncategorized";
    allCatMap.set(cat, (allCatMap.get(cat) ?? 0) + 1);
  }
  for (const [name, count] of allCatMap) {
    allCategories.push({ name, count });
  }
  allCategories.sort((a, b) => a.name.localeCompare(b.name));

  function toggleExpand(cat: string) {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  }

  function handleSearch(value: string) {
    setQuery(value);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 text-brand animate-spin" />
        <span className="ml-3 text-muted-foreground">Loading recipes...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="font-heading text-3xl text-foreground italic">Master Items</h2>
        <p className="text-sm text-muted-foreground mt-1">
          {items.length} items <span className="opacity-50">·</span> {allCategories.length} categories <span className="opacity-50">·</span> The Steam Engine standard menu
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search by code, name or category..."
          className="pl-12 h-14 text-base bg-card border-border rounded-xl"
        />
      </div>

      {/* Category Chips */}
      <div className="flex flex-wrap gap-2">
        {allCategories.map((cat) => (
          <button
            key={cat.name}
            onClick={() => setActiveCategory(activeCategory === cat.name ? null : cat.name)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
              activeCategory === cat.name
                ? "bg-brand text-white border-brand"
                : "bg-card text-muted-foreground border-border hover:border-brand/40 hover:text-foreground"
            }`}
          >
            {cat.name} ({cat.count})
          </button>
        ))}
      </div>

      {/* Category Accordion */}
      <div className="space-y-2">
        {categories.map((cat) => (
          <div key={cat.name} className="rounded-xl overflow-hidden border border-border">
            <button
              onClick={() => toggleExpand(cat.name)}
              className="w-full flex items-center justify-between px-5 py-4 bg-muted/60 hover:bg-muted transition-colors cursor-pointer"
            >
              <span className="text-sm font-semibold text-foreground uppercase tracking-wide">
                {cat.name}
              </span>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">{cat.items.length} items</span>
                {expandedCategories.has(cat.name) ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                )}
              </div>
            </button>

            {expandedCategories.has(cat.name) && (
              <div className="bg-card">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left px-5 py-2.5 text-xs text-muted-foreground font-medium">Code</th>
                      <th className="text-left px-5 py-2.5 text-xs text-muted-foreground font-medium">Item Name</th>
                      <th className="text-right px-5 py-2.5 text-xs text-muted-foreground font-medium">Yield (100 pax)</th>
                      <th className="text-right px-5 py-2.5 text-xs text-muted-foreground font-medium">Cost (100 pax)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {cat.items.map((item) => (
                      <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-5 py-2.5">
                          <code className="text-xs bg-brand/10 text-brand px-1.5 py-0.5 rounded">
                            {item.menu_code}
                          </code>
                        </td>
                        <td className="px-5 py-2.5 text-foreground">{item.item_name}</td>
                        <td className="px-5 py-2.5 text-right text-muted-foreground font-mono">
                          {item.total_yield_kg ? `${item.total_yield_kg} kg` : "—"}
                        </td>
                        <td className="px-5 py-2.5 text-right text-foreground font-mono">
                          {item.total_cost_100pax
                            ? `₹${Number(item.total_cost_100pax).toLocaleString("en-IN")}`
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}
      </div>

      {categories.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          No items found for &ldquo;{query}&rdquo;
        </div>
      )}
    </div>
  );
}
