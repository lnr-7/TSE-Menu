"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ChefHat } from "lucide-react";
import { getUser } from "@/lib/auth";
import { RECIPE_MASTER } from "@/data/recipes";
import { SECTIONS, secColor, inr0 } from "@/lib/compute";
import { AppShell, AppHeader } from "@/components/erp/app-shell";
import type { StaffUser } from "@/lib/types";

export default function RecipesPage() {
  const router = useRouter();
  const [user, setUserState] = useState<StaffUser | null>(null);
  const [query, setQuery] = useState("");
  const [filterSec, setFilterSec] = useState<string>("all");

  useEffect(() => {
    const u = getUser();
    if (!u) {
      router.replace("/");
      return;
    }
    setUserState(u);
  }, [router]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return RECIPE_MASTER.filter((r) => {
      if (filterSec !== "all" && r.section !== filterSec) return false;
      if (q && !r.name.toLowerCase().includes(q) && !r.code.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [query, filterSec]);

  if (!user) return null;

  return (
    <AppShell user={user}>
      <AppHeader title="Recipes" subtitle={`${RECIPE_MASTER.length} dishes with full BOM`} />
      <main className="flex-1 px-7 py-7 space-y-5 overflow-x-hidden">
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
          <span className="text-xs text-muted-foreground">{filtered.length} matches</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Chip on={filterSec === "all"} onClick={() => setFilterSec("all")}>
            All <CountTag>{RECIPE_MASTER.length}</CountTag>
          </Chip>
          {SECTIONS.map((s) => (
            <Chip key={s.name} on={filterSec === s.name} onClick={() => setFilterSec(s.name)}>
              <span className="inline-block w-2 h-2 rounded-sm" style={{ background: s.color }} />
              {s.name} <CountTag>{s.count}</CountTag>
            </Chip>
          ))}
        </div>

        <section className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="overflow-x-auto max-h-[640px] overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-muted-foreground text-[10px] uppercase tracking-wider sticky top-0 backdrop-blur-md">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Dish</th>
                  <th className="text-left px-4 py-3 font-medium">Code</th>
                  <th className="text-left px-4 py-3 font-medium">Section</th>
                  <th className="text-right px-4 py-3 font-medium">Ingredients</th>
                  <th className="text-right px-4 py-3 font-medium">Yield (100 pax)</th>
                  <th className="text-right px-4 py-3 font-medium">Cost (100 pax)</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                      <ChefHat className="h-5 w-5 mx-auto mb-2 opacity-40" />
                      No recipes match.
                    </td>
                  </tr>
                ) : (
                  filtered.map((r) => {
                    const cost = r.ingredients.reduce((a, ig) => a + ig.qty * ig.rate, 0);
                    return (
                      <tr key={r.code} className="border-t border-border hover:bg-muted/20 transition-colors">
                        <td className="px-4 py-2.5 font-medium text-foreground">{r.name}</td>
                        <td className="px-4 py-2.5">
                          <code className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded font-mono">
                            {r.code}
                          </code>
                        </td>
                        <td className="px-4 py-2.5">
                          <span className="inline-flex items-center gap-1.5 text-xs text-foreground/80">
                            <span
                              className="inline-block w-2 h-2 rounded-sm"
                              style={{ background: secColor(r.section) }}
                            />
                            {r.section}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-foreground/80">
                          {r.ingredients.length}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono text-foreground/80">
                          {r.totalYield100Pax ? `${r.totalYield100Pax.toFixed(1)} kg` : "—"}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono font-semibold text-brand">
                          {inr0(cost)}
                        </td>
                      </tr>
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
