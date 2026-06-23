import { Package, AlertTriangle, IndianRupee, Truck, Plus, Activity, FileText, Download } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { DashboardPanel, QuickAction, Section } from "@/components/dashboard-panel";

export function StoresContent() {
  return (
    <div className="space-y-10">
      <Section title="Overview">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 lg:max-w-3xl lg:ml-auto">
          <StatCard icon={Package} value="—" label="Items in Stock" />
          <StatCard icon={AlertTriangle} value="—" label="Low Stock Alerts" />
          <StatCard icon={IndianRupee} value="—" label="Stock Value" />
          <StatCard icon={Truck} value="—" label="Deliveries Expected" />
        </div>
      </Section>

      <Section title="Material Requests from Sales">
        <DashboardPanel title="Pending Requests" badge="From Sales">
          <div className="px-6 py-12 text-center text-sm text-muted-foreground">
            No pending requests. Material requirements arrive here when Sales saves a quote.
          </div>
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
            <div className="px-6 py-12 text-center text-sm text-muted-foreground">
              No transactions yet.
            </div>
          </DashboardPanel>
        </Section>
      </div>
    </div>
  );
}
