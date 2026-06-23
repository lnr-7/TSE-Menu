"use client";

import { useState } from "react";
import { Clock, AlertTriangle, Activity, Users, FileText, Trash2, BookOpen, Truck, ChefHat, LayoutDashboard } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { DashboardPanel, DataTable, StatusTag, ActivityList, QuickAction, Section } from "@/components/dashboard-panel";
import { YieldEstimator } from "@/components/kitchen/yield-estimator";

export function KitchenContent() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "yield">("dashboard");

  return (
    <div className="space-y-10">
      {/* Tab Switcher */}
      <div className="flex gap-1 p-1 bg-muted border border-border rounded-lg w-fit">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all cursor-pointer ${
            activeTab === "dashboard"
              ? "bg-card text-foreground shadow-sm border border-border"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <LayoutDashboard className="h-4 w-4" />
          Dashboard
        </button>
        <button
          onClick={() => setActiveTab("yield")}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all cursor-pointer ${
            activeTab === "yield"
              ? "bg-card text-foreground shadow-sm border border-border"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <ChefHat className="h-4 w-4" />
          Yield Estimation
        </button>
      </div>

      {activeTab === "dashboard" ? (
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
      ) : (
        <YieldEstimator />
      )}
    </div>
  );
}
