import { IndianRupee, TrendingUp, AlertTriangle, Users, BarChart3, CheckCircle, DollarSign, Settings } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { DashboardPanel, DataTable, StatusTag, ActivityList, QuickAction } from "@/components/dashboard-panel";

export function ManagementContent() {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <StatCard icon={IndianRupee} value="₹42.8L" label="Revenue - June" color="#D4A017" />
        <StatCard icon={TrendingUp} value="64" label="Events This Month" color="#2ECC71" />
        <StatCard icon={AlertTriangle} value="₹9.05L" label="Total Wastage Cost" color="#E74C3C" />
        <StatCard icon={Users} value="86" label="Total Staff" color="#9B59B6" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DashboardPanel title="Department Performance" badge={{ text: "June 2026", color: "#D4A017" }}>
          <DataTable
            headers={["Department", "Events", "Revenue", "Efficiency", "Status"]}
            rows={[
              ["Sales", "64", "₹42.8L", "94%", <StatusTag key="1" variant="active">On Track</StatusTag>],
              ["Kitchen Production", "64", "-", "88%", <StatusTag key="2" variant="pending">Needs Review</StatusTag>],
              ["Services", "64", "-", "96%", <StatusTag key="3" variant="active">Excellent</StatusTag>],
              ["Stores", "-", "₹8.4L stock", "82%", <StatusTag key="4" variant="pending">14 low stock</StatusTag>],
              ["Logistics", "128 trips", "-", "91%", <StatusTag key="5" variant="active">Good</StatusTag>],
              ["HR", "-", "₹12.6L payroll", "-", <StatusTag key="6" variant="active">On Track</StatusTag>],
            ]}
          />
        </DashboardPanel>

        <div className="space-y-6">
          <DashboardPanel title="Quick Actions">
            <div className="grid grid-cols-2 gap-3">
              <QuickAction icon={BarChart3} label="View Reports" color="#D4A017" />
              <QuickAction icon={CheckCircle} label="Approve Events" color="#2ECC71" />
              <QuickAction icon={DollarSign} label="P&L Statement" color="#E74C3C" />
              <QuickAction icon={Settings} label="Settings" color="#9B59B6" />
            </div>
          </DashboardPanel>

          <DashboardPanel title="Pending Approvals">
            <ActivityList
              items={[
                { text: "Purchase order ₹2.4L - Bulk groceries for July events", time: "2 hours ago", color: "#D4A017" },
                { text: "3 new hire requests from Services department", time: "Yesterday", color: "#9B59B6" },
                { text: "Equipment repair budget ₹45,000 - 8 chafing dishes", time: "Yesterday", color: "#E74C3C" },
              ]}
            />
          </DashboardPanel>
        </div>
      </div>
    </>
  );
}
