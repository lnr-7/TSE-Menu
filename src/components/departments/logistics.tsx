import { Truck, CheckCircle, Package, AlertTriangle, Navigation, Box, MapPin, FileWarning } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { DashboardPanel, DataTable, StatusTag, ActivityList, QuickAction, Section } from "@/components/dashboard-panel";

export function LogisticsContent() {
  return (
    <div className="space-y-10">
      <Section title="Overview">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 lg:max-w-3xl lg:ml-auto">
          <StatCard icon={Truck} value="6" label="Vehicles Dispatched" />
          <StatCard icon={CheckCircle} value="3" label="Setups Completed" />
          <StatCard icon={Package} value="142" label="Equipment Units Out" />
          <StatCard icon={AlertTriangle} value="2" label="Delays Reported" />
        </div>
      </Section>

      <Section title="Vehicle Tracking">
        <DashboardPanel title="Dispatch Tracker" badge="Real-time">
          <DataTable
            headers={["Vehicle", "Driver", "Destination", "Status"]}
            rows={[
              ["TSE-01 (Tata Ace)", "Ramu", "Auspacious Hall", <StatusTag key="1" variant="active">Delivered</StatusTag>],
              ["TSE-02 (Bolero)", "Srinivas", "KGR Convention", <StatusTag key="2" variant="pending">In Transit</StatusTag>],
              ["TSE-03 (Tata Ace)", "Prakash", "Momentous", <StatusTag key="3" variant="active">Delivered</StatusTag>],
              ["TSE-04 (Eicher)", "Venkat", "Gachibowli", <StatusTag key="4" variant="pending">Loading</StatusTag>],
              ["TSE-05 (Bolero)", "Kishore", "Auspacious Hall", <StatusTag key="5" variant="urgent">Delayed</StatusTag>],
            ]}
          />
        </DashboardPanel>
      </Section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Section title="Quick Actions">
          <div className="grid grid-cols-2 gap-3">
            <QuickAction icon={Navigation} label="Dispatch Vehicle" />
            <QuickAction icon={Box} label="Equipment Check" />
            <QuickAction icon={MapPin} label="Track Vehicle" />
            <QuickAction icon={FileWarning} label="Damage Report" />
          </div>
        </Section>

        <Section title="Dispatch Log">
          <DashboardPanel title="Recent Updates">
            <ActivityList
              items={[
                { text: "TSE-05 delayed 40min — traffic on ORR near Gachibowli", time: "20 min ago" },
                { text: "TSE-03 setup complete at Momentous — returning to base", time: "1 hour ago" },
                { text: "Equipment inventory check done — 12 chafing dishes serviced", time: "3 hours ago" },
              ]}
            />
          </DashboardPanel>
        </Section>
      </div>
    </div>
  );
}
