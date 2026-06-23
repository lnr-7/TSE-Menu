import { Users, CheckCircle, AlertTriangle, Monitor, UserPlus, Lock, Activity, Settings } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { DashboardPanel, DataTable, StatusTag, ActivityList, QuickAction, Section } from "@/components/dashboard-panel";

export function TechnicalContent() {
  return (
    <div className="space-y-10">
      <Section title="Overview">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 lg:max-w-3xl lg:ml-auto">
          <StatCard icon={Users} value="16" label="Registered Users" />
          <StatCard icon={CheckCircle} value="99.8%" label="System Uptime" />
          <StatCard icon={AlertTriangle} value="0" label="Critical Errors" />
          <StatCard icon={Monitor} value="8" label="Active Departments" />
        </div>
      </Section>

      <Section title="User Accounts">
        <DashboardPanel title="All Users" badge="16 Accounts">
          <DataTable
            headers={["Username", "Name", "Department", "Role", "Status"]}
            rows={[
              [<code key="u1" className="text-xs bg-muted px-1.5 py-0.5 rounded">ravi.kumar</code>, "Ravi Kumar", "Sales", "Manager", <StatusTag key="1" variant="active">Active</StatusTag>],
              [<code key="u2" className="text-xs bg-muted px-1.5 py-0.5 rounded">chef.arjun</code>, "Arjun Mehta", "Kitchen", "Head Chef", <StatusTag key="2" variant="active">Active</StatusTag>],
              [<code key="u3" className="text-xs bg-muted px-1.5 py-0.5 rounded">suresh.reddy</code>, "Suresh Reddy", "Services", "Manager", <StatusTag key="3" variant="active">Active</StatusTag>],
              [<code key="u4" className="text-xs bg-muted px-1.5 py-0.5 rounded">ganesh.pillai</code>, "Ganesh Pillai", "Stores", "Manager", <StatusTag key="4" variant="active">Active</StatusTag>],
              [<code key="u5" className="text-xs bg-muted px-1.5 py-0.5 rounded">vijay.sharma</code>, "Vijay Sharma", "Logistics", "Manager", <StatusTag key="5" variant="active">Active</StatusTag>],
              [<code key="u6" className="text-xs bg-muted px-1.5 py-0.5 rounded">rajesh.gupta</code>, "Rajesh Gupta", "Management", "Director", <StatusTag key="6" variant="active">Active</StatusTag>],
              [<code key="u7" className="text-xs bg-muted px-1.5 py-0.5 rounded">anil.patel</code>, "Anil Patel", "HR", "Manager", <StatusTag key="7" variant="active">Active</StatusTag>],
              [<code key="u8" className="text-xs bg-muted px-1.5 py-0.5 rounded">sanjay.tech</code>, "Sanjay Krishnan", "Tech Admin", "Admin", <StatusTag key="8" variant="active">Active</StatusTag>],
            ]}
          />
        </DashboardPanel>
      </Section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Section title="Quick Actions">
          <div className="grid grid-cols-2 gap-3">
            <QuickAction icon={UserPlus} label="Add User" />
            <QuickAction icon={Lock} label="Reset Password" />
            <QuickAction icon={Activity} label="System Logs" />
            <QuickAction icon={Settings} label="DB Settings" />
          </div>
        </Section>

        <Section title="System Activity">
          <DashboardPanel title="Recent Events">
            <ActivityList
              items={[
                { text: "ravi.kumar logged in from 192.168.1.45", time: "10 min ago" },
                { text: "Database backup completed — 847 MB", time: "4 hours ago" },
                { text: "Migration applied: create_staff_users_table", time: "Today" },
              ]}
            />
          </DashboardPanel>
        </Section>
      </div>
    </div>
  );
}
