import { TrendingUp, Calendar, IndianRupee, Users, FileText, Upload, DollarSign, Download } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { DashboardPanel, DataTable, StatusTag, ActivityList, QuickAction, Section } from "@/components/dashboard-panel";

export function SalesContent() {
  return (
    <div className="space-y-10">
      <Section title="Overview">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 lg:max-w-3xl lg:ml-auto">
          <StatCard icon={Calendar} value="12" label="Upcoming Events" />
          <StatCard icon={Users} value="8,400" label="Total Pax This Week" />
          <StatCard icon={IndianRupee} value="₹18.5L" label="Confirmed Revenue" />
          <StatCard icon={TrendingUp} value="94%" label="Conversion Rate" />
        </div>
      </Section>

      <Section title="Upcoming Events">
        <DashboardPanel title="Event Pipeline" badge="This Week">
          <DataTable
            headers={["Event", "Client", "Date", "Pax", "Value", "Status"]}
            rows={[
              ["Sharma Wedding", "Sharma Family", "24 Jun", "1200", "₹4.8L", <StatusTag key="1" variant="active">Confirmed</StatusTag>],
              ["Corp Lunch - TCS", "TCS Hyderabad", "25 Jun", "150", "₹1.2L", <StatusTag key="2" variant="active">Confirmed</StatusTag>],
              ["Reddy Reception", "Reddy Family", "26 Jun", "800", "₹3.2L", <StatusTag key="3" variant="pending">Menu Pending</StatusTag>],
              ["Birthday - Patel", "Patel Family", "27 Jun", "100", "₹0.6L", <StatusTag key="4" variant="done">Finalized</StatusTag>],
              ["Engagement Party", "Rao Family", "28 Jun", "400", "₹1.8L", <StatusTag key="5" variant="urgent">Deposit Due</StatusTag>],
            ]}
          />
        </DashboardPanel>
      </Section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Section title="Quick Actions">
          <div className="grid grid-cols-2 gap-3">
            <QuickAction icon={FileText} label="New Event" />
            <QuickAction icon={Upload} label="Upload Menu" />
            <QuickAction icon={DollarSign} label="Set Pricing" />
            <QuickAction icon={Download} label="Download Report" />
          </div>
        </Section>

        <Section title="Recent Activity">
          <DashboardPanel title="Activity Log">
            <ActivityList
              items={[
                { text: "Sharma Wedding menu finalized — 24 items confirmed", time: "2 hours ago" },
                { text: "New enquiry: Anniversary dinner for 300 pax on 5 Jul", time: "5 hours ago" },
                { text: "Reddy Reception deposit of ₹1.5L received", time: "Yesterday" },
              ]}
            />
          </DashboardPanel>
        </Section>
      </div>
    </div>
  );
}
