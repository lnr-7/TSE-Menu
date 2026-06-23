"use client";

import { useState } from "react";
import { Clock, AlertTriangle, Activity, Users, FileText, Trash2, BookOpen, Truck, ChefHat, LayoutDashboard } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { DashboardPanel, QuickAction, Section } from "@/components/dashboard-panel";
import { YieldEstimator } from "@/components/kitchen/yield-estimator";

type Tab = "dashboard" | "yield";

export function KitchenContent() {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");

  const tabs: { id: Tab; icon: typeof LayoutDashboard; label: string }[] = [
    { id: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { id: "yield", icon: ChefHat, label: "Yield Estimation" },
  ];

  return (
    <div className="space-y-10">
      {/* Tab Switcher */}
      <div className="inline-flex gap-1 p-1.5 bg-muted/60 border border-border rounded-xl">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                active
                  ? "bg-card text-foreground shadow-md ring-1 ring-brand/20"
                  : "text-muted-foreground hover:text-foreground hover:bg-card/50"
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? "text-brand" : ""}`} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "dashboard" && (
        <>
          <Section title="Overview">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 lg:max-w-3xl lg:ml-auto">
              <StatCard icon={Clock} value="—" label="Events Today" />
              <StatCard icon={AlertTriangle} value="—" label="Wastage This Week" />
              <StatCard icon={Activity} value="—" label="Active Recipes" />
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

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Section title="Quick Actions">
              <div className="grid grid-cols-2 gap-3">
                <QuickAction icon={FileText} label="Production Plan" />
                <QuickAction icon={Trash2} label="Log Wastage" />
                <QuickAction icon={BookOpen} label="View Recipes" />
                <QuickAction icon={Truck} label="Request Stock" />
              </div>
            </Section>

            <Section title="Alerts">
              <DashboardPanel title="Kitchen Alerts">
                <div className="px-6 py-12 text-center text-sm text-muted-foreground">
                  No alerts.
                </div>
              </DashboardPanel>
            </Section>
          </div>
        </>
      )}

      {activeTab === "yield" && <YieldEstimator />}
    </div>
  );
}
