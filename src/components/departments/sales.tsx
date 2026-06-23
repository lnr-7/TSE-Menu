import { Users, Layers, IndianRupee, Calendar, FilePlus, Upload, DollarSign, Download } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { DashboardPanel, DataTable, StatusTag, ActivityList, QuickAction } from "@/components/dashboard-panel";

export function SalesContent() {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <StatCard icon={Users} value="12" label="Upcoming Events" color="#F1B53D" />
        <StatCard icon={Layers} value="38" label="Menus Finalized" color="#EF9700" />
        <StatCard icon={IndianRupee} value="₹24.5L" label="Revenue This Month" color="#2ECC71" />
        <StatCard icon={Calendar} value="850" label="Avg Pax / Event" color="#3498DB" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DashboardPanel title="Upcoming Events" badge={{ text: "This Week", color: "#F1B53D" }}>
          <DataTable
            headers={["Event", "Type", "Pax", "Rate", "Status"]}
            rows={[
              ["Sharma Wedding", "Wedding", "1200", "₹1,100", <StatusTag key="1" variant="active">Confirmed</StatusTag>],
              ["Infosys Annual", "Corporate", "600", "₹850", <StatusTag key="2" variant="pending">Menu Pending</StatusTag>],
              ["Reddy Reception", "Reception", "800", "₹950", <StatusTag key="3" variant="active">Confirmed</StatusTag>],
              ["TCS Team Dinner", "Corporate", "150", "₹750", <StatusTag key="4" variant="pending">Quote Sent</StatusTag>],
              ["Gupta Engagement", "Engagement", "400", "₹1,200", <StatusTag key="5" variant="urgent">Urgent</StatusTag>],
            ]}
          />
        </DashboardPanel>

        <div className="space-y-6">
          <DashboardPanel title="Quick Actions">
            <div className="grid grid-cols-2 gap-3">
              <QuickAction icon={FilePlus} label="New Event" color="#F1B53D" />
              <QuickAction icon={Upload} label="Upload Menu" color="#EF9700" />
              <QuickAction icon={DollarSign} label="Set Pricing" color="#2ECC71" />
              <QuickAction icon={Download} label="Download Report" color="#3498DB" />
            </div>
          </DashboardPanel>

          <DashboardPanel title="Recent Activity">
            <ActivityList
              items={[
                { text: "Sharma Wedding menu finalized - 12 items", time: "2 hours ago", color: "#2ECC71" },
                { text: "New inquiry from Patel family - 500 pax wedding", time: "5 hours ago", color: "#F1B53D" },
                { text: "Quote approved for TCS Team Dinner", time: "Yesterday", color: "#3498DB" },
              ]}
            />
          </DashboardPanel>
        </div>
      </div>
    </>
  );
}
