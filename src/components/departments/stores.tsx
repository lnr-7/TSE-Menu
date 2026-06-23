import { Package, AlertTriangle, IndianRupee, Truck, Plus, Activity, FileText, Download } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { DashboardPanel, DataTable, StatusTag, ActivityList, QuickAction, Section } from "@/components/dashboard-panel";

export function StoresContent() {
  return (
    <div className="space-y-10">
      <Section title="Overview">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 lg:max-w-3xl lg:ml-auto">
          <StatCard icon={Package} value="271" label="Items in Stock" />
          <StatCard icon={AlertTriangle} value="14" label="Low Stock Alerts" />
          <StatCard icon={IndianRupee} value="₹8.4L" label="Stock Value" />
          <StatCard icon={Truck} value="7" label="Deliveries Expected" />
        </div>
      </Section>

      <Section title="Low Stock Items">
        <DashboardPanel title="Action Required" badge="14 Items">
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
      </Section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Section title="Quick Actions">
          <div className="grid grid-cols-2 gap-3">
            <QuickAction icon={Plus} label="New Purchase" />
            <QuickAction icon={Activity} label="Stock Audit" />
            <QuickAction icon={FileText} label="Issue Stock" />
            <QuickAction icon={Download} label="Export Report" />
          </div>
        </Section>

        <Section title="Recent Transactions">
          <DashboardPanel title="Transaction Log">
            <ActivityList
              items={[
                { text: "Issued: 20kg Chicken to Kitchen — Sharma Wedding", time: "1 hour ago" },
                { text: "Received: 50kg Tomatoes from Metro Wholesale", time: "3 hours ago" },
                { text: "PO raised: Paneer 50kg, Chicken 80kg — Spar Hypermarket", time: "4 hours ago" },
              ]}
            />
          </DashboardPanel>
        </Section>
      </div>
    </div>
  );
}
