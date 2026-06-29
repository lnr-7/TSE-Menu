"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Input } from "@/components/ui/input";

interface Recipe {
  recipe_id: number;
  recipe_name: string;
  menu_item_code: string;
  recipe_category: string | null;
  recipe_yield_kg: number | null;
  recipe_cost_100pax: number | null;
}

export function KitchenRecipes() {
  const [rows, setRows] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [activeCat, setActiveCat] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("recipes")
        .select("recipe_id, recipe_name, menu_item_code, recipe_category, recipe_yield_kg, recipe_cost_100pax")
        .order("recipe_category")
        .order("recipe_name");
      setRows((data ?? []) as Recipe[]);
      setLoading(false);
    })();
  }, []);

  const grouped = useMemo(() => {
    const m = new Map<string, Recipe[]>();
    for (const r of rows) {
      const k = r.recipe_category ?? "Uncategorized";
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(r);
    }
    return Array.from(m.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [rows]);

  const filtered = useMemo(() => {
    const s = q.toLowerCase().trim();
    return rows.filter((r) => {
      if (activeCat && (r.recipe_category ?? "Uncategorized") !== activeCat) return false;
      if (!s) return true;
      return (
        r.recipe_name?.toLowerCase().includes(s) ||
        r.menu_item_code?.toLowerCase().includes(s)
      );
    });
  }, [rows, q, activeCat]);

  return (
    <div className="space-y-6">
      <header className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-heading font-bold text-4xl text-foreground leading-tight">Recipes</h1>
          <p className="text-sm text-muted-foreground mt-1.5">
            {loading ? "Loading…" : `${rows.length.toLocaleString("en-IN")} recipes across ${grouped.length} categories`}
          </p>
        </div>
      </header>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by item name or menu code…"
          className="pl-10 h-11"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {grouped.map(([cat, list]) => {
          const on = activeCat === cat;
          return (
            <button
              key={cat}
              onClick={() => setActiveCat(on ? null : cat)}
              className={`text-[11px] font-semibold uppercase tracking-wider px-3 py-1.5 rounded-full border transition-colors cursor-pointer ${
                on
                  ? "bg-brand text-white border-brand shadow-md shadow-brand/20"
                  : "bg-card text-foreground/80 border-border hover:border-brand/40 hover:text-foreground"
              }`}
            >
              {cat}{" "}
              <span className={`ml-1 font-normal ${on ? "text-white/80" : "text-muted-foreground"}`}>
                ({list.length})
              </span>
            </button>
          );
        })}
      </div>

      <div className="bg-card border border-border rounded-xl card-lift overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-muted-foreground flex items-center justify-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin" /> Loading recipes…
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-sm text-muted-foreground">No recipes match.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-muted-foreground text-[10px] uppercase tracking-wider">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Code</th>
                <th className="text-left px-4 py-3 font-medium">Item</th>
                <th className="text-left px-4 py-3 font-medium">Category</th>
                <th className="text-right px-4 py-3 font-medium">Yield / 100 pax</th>
                <th className="text-right px-4 py-3 font-medium">Cost / 100 pax</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.recipe_id} className="border-t border-border hover:bg-brand/5 transition-colors">
                  <td className="px-4 py-2.5">
                    <code className="text-[10px] bg-brand/10 text-brand px-1.5 py-0.5 rounded font-mono">
                      {r.menu_item_code}
                    </code>
                  </td>
                  <td className="px-4 py-2.5 font-medium text-foreground">{r.recipe_name}</td>
                  <td className="px-4 py-2.5 text-foreground/70">{r.recipe_category ?? "—"}</td>
                  <td className="px-4 py-2.5 text-right font-mono text-foreground/80">
                    {r.recipe_yield_kg ? `${r.recipe_yield_kg} kg` : "—"}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-foreground/80">
                    {r.recipe_cost_100pax
                      ? `₹${Math.round(Number(r.recipe_cost_100pax)).toLocaleString("en-IN")}`
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
