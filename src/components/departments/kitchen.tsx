"use client";

import { useState } from "react";
import { Clock, AlertTriangle, Activity, Users, FileText, Trash2, BookOpen, Truck, ChefHat, LayoutDashboard } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { DashboardPanel, DataTable, StatusTag, ActivityList, QuickAction } from "@/components/dashboard-panel";
import { YieldEstimator } from "@/components/kitchen/yield-estimator";

export function KitchenContent() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "yield">("dashboard");

  return (
    <>
      {/* Tab Switcher */}
      <div className="flex gap-1 p-1 bg-[#1A1510] border border-[#F1B53D]/15 rounded-xl mb-6 w-fit">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === "dashboard"
              ? "bg-[#EF9700]/15 text-[#EF9700] shadow-sm"
              : "text-muted-foreground hover:text-[#FFF8E7] hover:bg-[#EF9700]/5"
          }`}
        >
          <LayoutDashboard className="h-4 w-4" />
          Dashboard
        </button>
        <button
          onClick={() => setActiveTab("yield")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === "yield"
              ? "bg-[#EF9700]/15 text-[#EF9700] shadow-sm"
              : "text-muted-foreground hover:text-[#FFF8E7] hover:bg-[#EF9700]/5"
          }`}
        >
          <ChefHat className="h-4 w-4" />
          Yield Estimation
        </button>
      </div>

      {activeTab === "dashboard" ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            <StatCard icon={Clock} value="5" label="Events Today" color="#EF9700" />
            <StatCard icon={AlertTriangle} value="₹1.2L" label="Wastage This Week" color="#E74C3C" />
            <StatCard icon={Activity} value="182" label="Active Recipes" color="#2ECC71" />
            <StatCard icon={Users} value="24" label="Kitchen Staff On Duty" color="#F1B53D" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <DashboardPanel title="Today's Production Schedule" badge={{ text: "Live", color: "#EF9700" }}>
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

            <div className="space-y-6">
              <DashboardPanel title="Quick Actions">
                <div className="grid grid-cols-2 gap-3">
                  <QuickAction icon={FileText} label="Production Plan" color="#EF9700" />
                  <QuickAction icon={Trash2} label="Log Wastage" color="#E74C3C" />
                  <QuickAction icon={BookOpen} label="View Recipes" color="#2ECC71" />
                  <QuickAction icon={Truck} label="Request Stock" color="#F1B53D" />
                </div>
              </DashboardPanel>

              <DashboardPanel title="Kitchen Alerts">
                <ActivityList
                  items={[
                    { text: "Low stock: Paneer - only 8kg remaining", time: "30 min ago", color: "#E74C3C" },
                    { text: "Sharma Wedding biryani prep started - Station 3", time: "1 hour ago", color: "#EF9700" },
                    { text: "Quality check passed - Dessert batch #24", time: "2 hours ago", color: "#2ECC71" },
                  ]}
                />
              </DashboardPanel>
            </div>
          </div>
        </>
      ) : (
        <YieldEstimator />
      )}
    </>
  );
}
