import { IndianRupee, TrendingUp, AlertTriangle, Users, BarChart3, CheckCircle, DollarSign, Settings } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { DashboardPanel, DataTable, StatusTag, ActivityList, QuickAction, Section } from "@/components/dashboard-panel";

export function ManagementContent() {
  return (
    <div className="space-y-10">
      <Section title="Overview">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 lg:max-w-3xl lg:ml-auto">
          <StatCard icon={IndianRupee} value="₹42.8L" label="Revenue — June" />
          <StatCard icon={TrendingUp} value="64" label="Events This Month" />
          <StatCard icon={AlertTriangle} value="₹9.05L" label="Total Wastage Cost" />
          <StatCard icon={Users} value="86" label="Total Staff" />
        </div>
      </Section>

      <Section title="Department Performance">
        <DashboardPanel title="Monthly Report" badge="June 2026">
          <DataTable
            headers={["Department", "Events", "Revenue", "Efficiency", "Status"]}
            rows={[
              ["Sales", "64", "₹42.8L", "94%", <StatusTag key="1" variant="active">On Track</StatusTag>],
              ["Kitchen Production", "64", "—", "88%", <StatusTag key="2" variant="pending">Needs Review</StatusTag>],
              ["Services", "64", "—", "96%", <StatusTag key="3" variant="active">Excellent</StatusTag>],
              ["Stores", "—", "₹8.4L stock", "82%", <StatusTag key="4" variant="pending">14 low stock</StatusTag>],
              ["Logistics", "128 trips", "—", "91%", <StatusTag key="5" variant="active">Good</StatusTag>],
              ["HR", "—", "₹12.6L payroll", "—", <StatusTag key="6" variant="active">On Track</StatusTag>],
            ]}
          />
        </DashboardPanel>
      </Section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Section title="Quick Actions">
          <div className="grid grid-cols-2 gap-3">
            <QuickAction icon={BarChart3} label="View Reports" />
            <QuickAction icon={CheckCircle} label="Approve Events" />
            <QuickAction icon={DollarSign} label="P&L Statement" />
            <QuickAction icon={Settings} label="Settings" />
          </div>
        </Section>

        <Section title="Pending Approvals">
          <DashboardPanel title="Requires Attention">
            <ActivityList
              items={[
                { text: "Purchase order ₹2.4L — Bulk groceries for July events", time: "2 hours ago" },
                { text: "3 new hire requests from Services department", time: "Yesterday" },
                { text: "Equipment repair budget ₹45,000 — 8 chafing dishes", time: "Yesterday" },
              ]}
            />
          </DashboardPanel>
        </Section>
      </div>
    </div>
  );
}
