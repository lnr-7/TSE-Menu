"use client";

import { useState } from "react";
import { Clock, AlertTriangle, Activity, Users, FileText, Trash2, BookOpen, Truck, ChefHat, LayoutDashboard, UtensilsCrossed } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { DashboardPanel, DataTable, StatusTag, ActivityList, QuickAction, Section } from "@/components/dashboard-panel";
import { YieldEstimator } from "@/components/kitchen/yield-estimator";
import { MasterItems } from "@/components/kitchen/master-items";

type Tab = "dashboard" | "yield" | "master";

export function KitchenContent() {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");

  const tabs: { id: Tab; icon: typeof LayoutDashboard; label: string }[] = [
    { id: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { id: "master", icon: UtensilsCrossed, label: "Master Items" },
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard icon={Clock} value="5" label="Events Today" />
              <StatCard icon={AlertTriangle} value="₹1.2L" label="Wastage This Week" />
              <StatCard icon={Activity} value="182" label="Active Recipes" />
              <StatCard icon={Users} value="24" label="Staff On Duty" />
            </div>
          </Section>

          <Section title="Production Schedule">
            <DashboardPanel title="Today's Production" badge="Live">
              <DataTable
                headers={["Event", "Pax", "Items", "Prep Start", "Status"]}
                rows={[
                  ["Sharma Wedding", "1200", "24", "06:00 AM", <StatusTag key="1" variant="active">In Progress</StatusTag>],
                  ["Reddy Reception", "800", "18", "08:00 AM", <StatusTag key="2" variant="pending">Prep Started</StatusTag>],
                  ["Corp Lunch - TCS", "150", "12", "09:00 AM", <StatusTag key="3" variant="pending">Queued</StatusTag>],
                  ["Birthday - Patel", "100", "10", "11:00 AM", <StatusTag key="4" variant="done">Menu Ready</StatusTag>],
                  ["Engagement Party", "400", "16", "12:00 PM", <StatusTag key="5" variant="urgent">Ingredients Pending</StatusTag>],
                ]}
              />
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
                <ActivityList
                  items={[
                    { text: "Low stock: Paneer — only 8kg remaining", time: "30 min ago" },
                    { text: "Sharma Wedding biryani prep started — Station 3", time: "1 hour ago" },
                    { text: "Quality check passed — Dessert batch #24", time: "2 hours ago" },
                  ]}
                />
              </DashboardPanel>
            </Section>
          </div>
        </>
      )}

      {activeTab === "master" && <MasterItems />}

      {activeTab === "yield" && <YieldEstimator />}
    </div>
  );
}
