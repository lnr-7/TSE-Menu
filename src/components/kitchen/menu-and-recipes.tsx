"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Loader2, Plus, Trash2, Star } from "lucide-react";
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

interface MenuItem {
  menu_item_id: number;
  menu_item_code: string;
  menu_item_name: string;
  menu_item_category: string | null;
  created_at: string;
}

interface MenuItemAlias {
  menu_item_alias_id: number;
  menu_item_id: number;
  menu_item_code: string;
  menu_item_alias_name: string;
  is_primary: boolean;
  menu_item_alias_sort_order: number;
  created_at: string;
}

export function MenuAndRecipes() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [aliases, setAliases] = useState<MenuItemAlias[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const [newAliasName, setNewAliasName] = useState("");
  const [newAliasSaving, setNewAliasSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const [recipesData, itemsData, aliasesData] = await Promise.all([
        supabase
          .from("recipes")
          .select("recipe_id, recipe_name, menu_item_code, recipe_category, recipe_yield_kg, recipe_cost_100pax")
          .order("recipe_category")
          .order("recipe_name"),
        supabase
          .from("menu_items")
          .select("menu_item_id, menu_item_code, menu_item_name, menu_item_category, created_at")
          .order("menu_item_category")
          .order("menu_item_code"),
        supabase
          .from("menu_item_aliases")
          .select("*")
          .order("menu_item_alias_sort_order"),
      ]);

      setRecipes((recipesData.data ?? []) as Recipe[]);
      setMenuItems((itemsData.data ?? []) as MenuItem[]);
      setAliases((aliasesData.data ?? []) as MenuItemAlias[]);
      setLoading(false);
    })();
  }, []);

  const grouped = useMemo(() => {
    const m = new Map<string, Recipe[]>();
    for (const r of recipes) {
      const k = r.recipe_category ?? "Uncategorized";
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(r);
    }
    return Array.from(m.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [recipes]);

  const filtered = useMemo(() => {
    const s = q.toLowerCase().trim();
    return recipes.filter((r) => {
      if (activeCat && (r.recipe_category ?? "Uncategorized") !== activeCat) return false;
      if (!s) return true;
      return r.recipe_name?.toLowerCase().includes(s) || r.menu_item_code?.toLowerCase().includes(s);
    });
  }, [recipes, q, activeCat]);

  const selectedItem = selectedItemId
    ? menuItems.find((m) => m.menu_item_id === selectedItemId)
    : null;

  const selectedAliases = selectedItem
    ? aliases.filter((a) => a.menu_item_id === selectedItem.menu_item_id)
    : [];

  async function addAlias() {
    if (!selectedItem || !newAliasName.trim()) return;
    setNewAliasSaving(true);
    const { error } = await supabase.from("menu_item_aliases").insert({
      menu_item_id: selectedItem.menu_item_id,
      menu_item_code: selectedItem.menu_item_code,
      menu_item_alias_name: newAliasName.trim(),
      is_primary: false,
      menu_item_alias_sort_order: selectedAliases.length + 1,
    });
    if (!error) {
      const { data } = await supabase
        .from("menu_item_aliases")
        .select("*")
        .eq("menu_item_id", selectedItem.menu_item_id)
        .order("menu_item_alias_sort_order");
      setAliases((prev) => [
        ...prev.filter((a) => a.menu_item_id !== selectedItem.menu_item_id),
        ...(data ?? []),
      ]);
      setNewAliasName("");
    }
    setNewAliasSaving(false);
  }

  async function deleteAlias(aliasId: number) {
    await supabase.from("menu_item_aliases").delete().eq("menu_item_alias_id", aliasId);
    setAliases((prev) => prev.filter((a) => a.menu_item_alias_id !== aliasId));
  }

  async function setPrimary(aliasId: number) {
    const alias = aliases.find((a) => a.menu_item_alias_id === aliasId);
    if (!alias) return;
    await supabase
      .from("menu_item_aliases")
      .update({ is_primary: true })
      .eq("menu_item_alias_id", aliasId);
    await supabase
      .from("menu_item_aliases")
      .update({ is_primary: false })
      .eq("menu_item_id", alias.menu_item_id)
      .neq("menu_item_alias_id", aliasId);
    setAliases((prev) =>
      prev.map((a) =>
        a.menu_item_id === alias.menu_item_id
          ? { ...a, is_primary: a.menu_item_alias_id === aliasId }
          : a
      )
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-heading font-bold text-4xl text-foreground leading-tight">Menu & Recipes</h1>
          <p className="text-sm text-muted-foreground mt-1.5">
            {loading ? "Loading…" : `${recipes.length.toLocaleString("en-IN")} recipes across ${grouped.length} categories`}
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recipes Browser */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground">Recipes</h2>
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by recipe name or menu code…"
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
                  {cat} <span className={`ml-1 font-normal ${on ? "text-white/80" : "text-muted-foreground"}`}>({list.length})</span>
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
                    <th className="text-left px-4 py-3 font-medium">Recipe</th>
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
                      <td className="px-4 py-2.5 text-right font-mono text-foreground/80">
                        {r.recipe_yield_kg ? `${r.recipe_yield_kg} kg` : "—"}
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono text-foreground/80">
                        {r.recipe_cost_100pax ? `₹${Math.round(Number(r.recipe_cost_100pax)).toLocaleString("en-IN")}` : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Menu Items + Variants Manager */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-foreground">Menu Items & Variants</h2>
          <div className="bg-card border border-border rounded-xl card-lift overflow-hidden max-h-[600px] overflow-y-auto">
            {loading ? (
              <div className="py-8 text-center text-muted-foreground flex items-center justify-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" /> Loading menu items…
              </div>
            ) : (
              <div className="space-y-1 p-3">
                {menuItems.map((item) => (
                  <div
                    key={item.menu_item_id}
                    onClick={() =>
                      setSelectedItemId(selectedItemId === item.menu_item_id ? null : item.menu_item_id)
                    }
                    className={`p-3 rounded-md border cursor-pointer transition-colors ${
                      selectedItemId === item.menu_item_id
                        ? "bg-brand/10 border-brand text-foreground"
                        : "bg-transparent border-border hover:border-brand/40 text-foreground/80"
                    }`}
                  >
                    <div className="font-medium text-sm">{item.menu_item_name}</div>
                    <div className="text-xs text-muted-foreground">{item.menu_item_code}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Variants Editor */}
          {selectedItem && (
            <div className="bg-card border border-border rounded-xl p-4 space-y-3">
              <div>
                <h3 className="font-semibold text-foreground mb-2">Variants for {selectedItem.menu_item_code}</h3>
                <div className="space-y-2">
                  {selectedAliases.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No variants yet.</p>
                  ) : (
                    selectedAliases.map((alias) => (
                      <div key={alias.menu_item_alias_id} className="flex items-center justify-between gap-2 p-2 bg-muted/40 rounded text-sm">
                        <div className="flex items-center gap-2 flex-1">
                          {alias.is_primary && <Star className="h-3.5 w-3.5 text-brand fill-brand" />}
                          <span className={alias.is_primary ? "font-semibold" : ""}>{alias.menu_item_alias_name}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {!alias.is_primary && (
                            <button
                              onClick={() => setPrimary(alias.menu_item_alias_id)}
                              className="p-1 hover:bg-muted rounded text-muted-foreground hover:text-brand transition-colors"
                              title="Set as primary"
                            >
                              <Star className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => deleteAlias(alias.menu_item_alias_id)}
                            className="p-1 hover:bg-destructive/10 rounded text-muted-foreground hover:text-destructive transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-muted-foreground">Add new variant</label>
                <div className="flex gap-2">
                  <Input
                    value={newAliasName}
                    onChange={(e) => setNewAliasName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") addAlias();
                    }}
                    placeholder="e.g. Cucumber Raitha"
                    className="h-9 text-sm"
                  />
                  <button
                    onClick={addAlias}
                    disabled={newAliasSaving || !newAliasName.trim()}
                    className="px-3 py-2 rounded-md bg-brand text-white hover:bg-brand-dark text-xs font-semibold disabled:opacity-50 transition-colors flex items-center gap-1"
                  >
                    {newAliasSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                    Add
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
