import { Users, CheckCircle, AlertTriangle, Monitor, UserPlus, Lock, Activity, Settings } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { DashboardPanel, DataTable, StatusTag, ActivityList, QuickAction } from "@/components/dashboard-panel";

export function TechnicalContent() {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <StatCard icon={Users} value="16" label="Registered Users" color="#8E44AD" />
        <StatCard icon={CheckCircle} value="99.8%" label="System Uptime" color="#2ECC71" />
        <StatCard icon={AlertTriangle} value="0" label="Critical Errors" color="#E74C3C" />
        <StatCard icon={Monitor} value="8" label="Active Departments" color="#3498DB" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DashboardPanel title="User Accounts" badge={{ text: "All Users", color: "#8E44AD" }}>
          <DataTable
            headers={["Username", "Name", "Department", "Role", "Status"]}
            rows={[
              [<code key="u1" className="text-xs bg-secondary px-1.5 py-0.5 rounded">ravi.kumar</code>, "Ravi Kumar", "Sales", "Manager", <StatusTag key="1" variant="active">Active</StatusTag>],
              [<code key="u2" className="text-xs bg-secondary px-1.5 py-0.5 rounded">chef.arjun</code>, "Arjun Mehta", "Kitchen", "Head Chef", <StatusTag key="2" variant="active">Active</StatusTag>],
              [<code key="u3" className="text-xs bg-secondary px-1.5 py-0.5 rounded">suresh.reddy</code>, "Suresh Reddy", "Services", "Manager", <StatusTag key="3" variant="active">Active</StatusTag>],
              [<code key="u4" className="text-xs bg-secondary px-1.5 py-0.5 rounded">ganesh.pillai</code>, "Ganesh Pillai", "Stores", "Manager", <StatusTag key="4" variant="active">Active</StatusTag>],
              [<code key="u5" className="text-xs bg-secondary px-1.5 py-0.5 rounded">vijay.sharma</code>, "Vijay Sharma", "Logistics", "Manager", <StatusTag key="5" variant="active">Active</StatusTag>],
              [<code key="u6" className="text-xs bg-secondary px-1.5 py-0.5 rounded">rajesh.gupta</code>, "Rajesh Gupta", "Management", "Director", <StatusTag key="6" variant="active">Active</StatusTag>],
              [<code key="u7" className="text-xs bg-secondary px-1.5 py-0.5 rounded">anil.patel</code>, "Anil Patel", "HR", "Manager", <StatusTag key="7" variant="active">Active</StatusTag>],
              [<code key="u8" className="text-xs bg-secondary px-1.5 py-0.5 rounded">sanjay.tech</code>, "Sanjay Krishnan", "Tech Admin", "Admin", <StatusTag key="8" variant="active">Active</StatusTag>],
            ]}
          />
        </DashboardPanel>

        <div className="space-y-6">
          <DashboardPanel title="Quick Actions">
            <div className="grid grid-cols-2 gap-3">
              <QuickAction icon={UserPlus} label="Add User" color="#8E44AD" />
              <QuickAction icon={Lock} label="Reset Password" color="#2ECC71" />
              <QuickAction icon={Activity} label="System Logs" color="#3498DB" />
              <QuickAction icon={Settings} label="DB Settings" color="#E74C3C" />
            </div>
          </DashboardPanel>

          <DashboardPanel title="System Activity">
            <ActivityList
              items={[
                { text: "ravi.kumar logged in from 192.168.1.45", time: "10 min ago", color: "#8E44AD" },
                { text: "Database backup completed - 847 MB", time: "4 hours ago", color: "#2ECC71" },
                { text: "Migration applied: create_staff_users_table", time: "Today", color: "#3498DB" },
              ]}
            />
          </DashboardPanel>
        </div>
      </div>
    </>
  );
}
