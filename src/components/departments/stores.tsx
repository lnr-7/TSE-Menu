import { Package, AlertTriangle, IndianRupee, Truck, Plus, Activity, FileText, Download } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { DashboardPanel, DataTable, StatusTag, ActivityList, QuickAction } from "@/components/dashboard-panel";

export function StoresContent() {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <StatCard icon={Package} value="271" label="Items in Stock" color="#27AE60" />
        <StatCard icon={AlertTriangle} value="14" label="Low Stock Alerts" color="#E74C3C" />
        <StatCard icon={IndianRupee} value="₹8.4L" label="Stock Value" color="#F1B53D" />
        <StatCard icon={Truck} value="7" label="Deliveries Expected" color="#3498DB" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DashboardPanel title="Low Stock Items" badge={{ text: "Action Required", color: "#E74C3C" }}>
          <DataTable
            headers={["Item", "Category", "In Stock", "Min Level", "Status"]}
            rows={[
              ["Paneer", "Dairy", "8 kg", "25 kg", <StatusTag key="1" variant="urgent">Critical</StatusTag>],
              ["Basmati Rice", "Grains", "45 kg", "100 kg", <StatusTag key="2" variant="urgent">Low</StatusTag>],
              ["Cooking Oil", "Oils", "12 L", "30 L", <StatusTag key="3" variant="urgent">Low</StatusTag>],
              ["Chicken", "Meat", "15 kg", "50 kg", <StatusTag key="4" variant="urgent">Critical</StatusTag>],
              ["Onions", "Vegetables", "30 kg", "60 kg", <StatusTag key="5" variant="pending">Warning</StatusTag>],
              ["Ghee", "Dairy", "5 L", "15 L", <StatusTag key="6" variant="urgent">Critical</StatusTag>],
            ]}
          />
        </DashboardPanel>

        <div className="space-y-6">
          <DashboardPanel title="Quick Actions">
            <div className="grid grid-cols-2 gap-3">
              <QuickAction icon={Plus} label="New Purchase" color="#27AE60" />
              <QuickAction icon={Activity} label="Stock Audit" color="#E74C3C" />
              <QuickAction icon={FileText} label="Issue Stock" color="#F1B53D" />
              <QuickAction icon={Download} label="Export Report" color="#3498DB" />
            </div>
          </DashboardPanel>

          <DashboardPanel title="Recent Transactions">
            <ActivityList
              items={[
                { text: "Issued: 20kg Chicken to Kitchen - Sharma Wedding", time: "1 hour ago", color: "#E74C3C" },
                { text: "Received: 50kg Tomatoes from Metro Wholesale", time: "3 hours ago", color: "#27AE60" },
                { text: "PO raised: Paneer 50kg, Chicken 80kg - Spar Hypermarket", time: "4 hours ago", color: "#F1B53D" },
              ]}
            />
          </DashboardPanel>
        </div>
      </div>
    </>
  );
}
