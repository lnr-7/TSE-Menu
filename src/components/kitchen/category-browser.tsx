"use client";

import { useState, useEffect } from "react";
import { ChevronDown, ChevronRight, Search, X, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Input } from "@/components/ui/input";

export interface BrowseRecipe {
  id: number;
  item_name: string;
  menu_code: string;
  menu_category: string | null;
  total_yield_kg: number | null;
  total_cost_100pax: number | null;
}

interface Props {
  onSelect: (recipe: BrowseRecipe) => void;
  onClose: () => void;
}

export function CategoryBrowser({ onSelect, onClose }: Props) {
  const [items, setItems] = useState<BrowseRecipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("recipes")
        .select("id, item_name, menu_code, menu_category, total_yield_kg, total_cost_100pax")
        .order("menu_category")
        .order("item_name");
      setItems((data as BrowseRecipe[]) ?? []);
      setLoading(false);
    })();
  }, []);

  const filtered = query
    ? items.filter(
        (i) =>
          i.item_name.toLowerCase().includes(query.toLowerCase()) ||
          i.menu_code.toLowerCase().includes(query.toLowerCase()) ||
          (i.menu_category ?? "").toLowerCase().includes(query.toLowerCase())
      )
    : items;

  const grouped = new Map<string, BrowseRecipe[]>();
  for (const item of filtered) {
    const cat = item.menu_category ?? "Uncategorized";
    if (!grouped.has(cat)) grouped.set(cat, []);
    grouped.get(cat)!.push(item);
  }
  const categories = Array.from(grouped.entries()).sort((a, b) => a[0].localeCompare(b[0]));

  // Auto-expand all when searching
  useEffect(() => {
    if (query) setExpanded(new Set(categories.map(([name]) => name)));
  }, [query, categories.length]); // eslint-disable-line react-hooks/exhaustive-deps

  function toggle(cat: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-16 pb-8 px-4">
      <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col card-lift">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div>
            <h3 className="font-heading text-xl italic text-foreground">Browse Menu</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              {items.length} items &middot; click to load into estimator
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search */}
        <div className="px-5 pt-4 pb-3 border-b border-border">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search categories or items..."
              className="pl-10 h-10"
              autoFocus
            />
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3">
          {loading ? (
            <div className="flex items-center justify-center py-16 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
              Loading menu...
            </div>
          ) : categories.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-sm">
              No items match &ldquo;{query}&rdquo;
            </div>
          ) : (
            <div className="space-y-1.5">
              {categories.map(([catName, catItems]) => {
                const isOpen = expanded.has(catName);
                return (
                  <div key={catName} className="rounded-lg border border-border overflow-hidden">
                    <button
                      onClick={() => toggle(catName)}
                      className="w-full flex items-center justify-between px-4 py-3 bg-muted/40 hover:bg-muted transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        {isOpen ? (
                          <ChevronDown className="h-4 w-4 text-brand shrink-0" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                        )}
                        <span className="text-sm font-semibold text-foreground uppercase tracking-wider">
                          {catName}
                        </span>
                      </div>
                      <span className="text-[10px] font-medium text-brand bg-brand/10 px-2 py-0.5 rounded-full">
                        {catItems.length}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="divide-y divide-border">
                        {catItems.map((item) => (
                          <button
                            key={item.id}
                            onClick={() => onSelect(item)}
                            className="w-full text-left px-4 py-2.5 hover:bg-brand/5 transition-colors cursor-pointer group"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                  <code className="text-[10px] bg-brand/10 text-brand px-1.5 py-0.5 rounded shrink-0 font-mono">
                                    {item.menu_code}
                                  </code>
                                  <span className="text-sm text-foreground truncate group-hover:text-brand transition-colors">
                                    {item.item_name}
                                  </span>
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <div className="text-xs text-muted-foreground font-mono">
                                  {item.total_yield_kg ? `${item.total_yield_kg}kg` : "—"}
                                </div>
                              </div>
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
        </div>
      </div>
    </div>
  );
}
