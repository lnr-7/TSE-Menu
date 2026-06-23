"use client";

import { useEffect, useState } from "react";
import { Clock, AlertTriangle, Activity, Users, ChefHat, LayoutDashboard } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { DashboardPanel, Section } from "@/components/dashboard-panel";
import { YieldEstimator } from "@/components/kitchen/yield-estimator";
import { KitchenWastageEntry } from "@/components/kitchen/wastage-entry";
import { KitchenRecipes } from "@/components/kitchen/recipes";
import { KitchenRequestStock } from "@/components/kitchen/request-stock";
import { supabase } from "@/lib/supabase";

type View = "dashboard" | "wastage" | "recipes" | "request-stock";

function viewFromHash(): View {
  if (typeof window === "undefined") return "dashboard";
  const h = window.location.hash.replace("#", "");
  if (h === "wastage") return "wastage";
  if (h === "recipes") return "recipes";
  if (h === "request-stock") return "request-stock";
  return "dashboard";
}

export function KitchenContent() {
  const [view, setView] = useState<View>("dashboard");

  useEffect(() => {
    setView(viewFromHash());
    function onHash() {
      setView(viewFromHash());
    }
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  if (view === "wastage") return <KitchenWastageEntry />;
  if (view === "recipes") return <KitchenRecipes />;
  if (view === "request-stock") return <KitchenRequestStock />;
  return <KitchenDashboard />;
}

type Tab = "overview" | "yield";

function KitchenDashboard() {
  const [tab, setTab] = useState<Tab>("overview");
  const [recipeCount, setRecipeCount] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      const { count } = await supabase.from("recipes").select("*", { count: "exact", head: true });
      setRecipeCount(count ?? 0);
    })();
  }, []);

  const tabs: { id: Tab; icon: typeof LayoutDashboard; label: string }[] = [
    { id: "overview", icon: LayoutDashboard, label: "Dashboard" },
    { id: "yield", icon: ChefHat, label: "Yield Estimation" },
  ];

  return (
    <div className="space-y-10">
      <div className="inline-flex gap-1 p-1.5 bg-muted/60 border border-border rounded-xl">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                active
                  ? "bg-card text-foreground shadow-md ring-1 ring-brand/20"
                  : "text-muted-foreground hover:text-foreground hover:bg-card/50"
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? "text-brand" : ""}`} />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "overview" && (
        <>
          <Section title="Overview">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              <StatCard icon={Clock} value="—" label="Events Today" />
              <StatCard icon={AlertTriangle} value="—" label="Wastage This Week" />
              <StatCard
                icon={Activity}
                value={recipeCount === null ? "…" : recipeCount.toLocaleString("en-IN")}
                label="Active Recipes"
              />
              <StatCard icon={Users} value="—" label="Staff On Duty" />
            </div>
          </Section>

          <Section title="Production Schedule">
            <DashboardPanel title="Today's Production" badge="Live">
              <div className="px-6 py-12 text-center text-sm text-muted-foreground">
                No events scheduled.
              </div>
            </DashboardPanel>
          </Section>

          <Section title="Alerts">
            <DashboardPanel title="Kitchen Alerts">
              <div className="px-6 py-12 text-center text-sm text-muted-foreground">
                No alerts.
              </div>
            </DashboardPanel>
          </Section>
        </>
      )}

      {tab === "yield" && <YieldEstimator />}
    </div>
  );
}
