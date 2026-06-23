import { Truck, CheckCircle, Package, AlertTriangle, Navigation, Box, MapPin, FileWarning } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { DashboardPanel, DataTable, StatusTag, ActivityList, QuickAction } from "@/components/dashboard-panel";

export function LogisticsContent() {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <StatCard icon={Truck} value="6" label="Vehicles Dispatched" color="#3498DB" />
        <StatCard icon={CheckCircle} value="3" label="Setups Completed" color="#2ECC71" />
        <StatCard icon={Package} value="142" label="Equipment Units Out" color="#EF9700" />
        <StatCard icon={AlertTriangle} value="2" label="Delays Reported" color="#E74C3C" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DashboardPanel title="Vehicle Dispatch Tracker" badge={{ text: "Real-time", color: "#3498DB" }}>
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

        <div className="space-y-6">
          <DashboardPanel title="Quick Actions">
            <div className="grid grid-cols-2 gap-3">
              <QuickAction icon={Navigation} label="Dispatch Vehicle" color="#3498DB" />
              <QuickAction icon={Box} label="Equipment Check" color="#27AE60" />
              <QuickAction icon={MapPin} label="Track Vehicle" color="#EF9700" />
              <QuickAction icon={FileWarning} label="Damage Report" color="#E74C3C" />
            </div>
          </DashboardPanel>

          <DashboardPanel title="Dispatch Log">
            <ActivityList
              items={[
                { text: "TSE-05 delayed 40min - traffic on ORR near Gachibowli", time: "20 min ago", color: "#E74C3C" },
                { text: "TSE-03 setup complete at Momentous - returning to base", time: "1 hour ago", color: "#2ECC71" },
                { text: "Equipment inventory check done - 12 chafing dishes serviced", time: "3 hours ago", color: "#3498DB" },
              ]}
            />
          </DashboardPanel>
        </div>
      </div>
    </>
  );
}
