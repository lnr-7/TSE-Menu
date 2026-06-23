import { Users, CheckCircle, XCircle, IndianRupee, UserPlus, Calendar, DollarSign, FileText } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { DashboardPanel, DataTable, StatusTag, ActivityList, QuickAction, Section } from "@/components/dashboard-panel";

export function HrContent() {
  return (
    <div className="space-y-10">
      <Section title="Overview">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 lg:max-w-3xl lg:ml-auto">
          <StatCard icon={Users} value="86" label="Total Employees" />
          <StatCard icon={CheckCircle} value="78" label="Present Today" />
          <StatCard icon={XCircle} value="8" label="On Leave" />
          <StatCard icon={IndianRupee} value="₹12.6L" label="Payroll This Month" />
        </div>
      </Section>

      <Section title="Department Headcount">
        <DashboardPanel title="Attendance Summary" badge="Active Staff">
          <DataTable
            headers={["Department", "Staff", "Present", "On Leave", "Attendance"]}
            rows={[
              ["Kitchen Production", "28", "24", "4", <StatusTag key="1" variant="active">86%</StatusTag>],
              ["Services", "22", "20", "2", <StatusTag key="2" variant="active">91%</StatusTag>],
              ["Logistics", "14", "13", "1", <StatusTag key="3" variant="active">93%</StatusTag>],
              ["Stores", "8", "8", "0", <StatusTag key="4" variant="active">100%</StatusTag>],
              ["Sales", "6", "5", "1", <StatusTag key="5" variant="active">83%</StatusTag>],
              ["Management", "4", "4", "0", <StatusTag key="6" variant="active">100%</StatusTag>],
              ["Technical / Admin", "4", "4", "0", <StatusTag key="7" variant="active">100%</StatusTag>],
            ]}
          />
        </DashboardPanel>
      </Section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Section title="Quick Actions">
          <div className="grid grid-cols-2 gap-3">
            <QuickAction icon={UserPlus} label="Add Employee" />
            <QuickAction icon={Calendar} label="Attendance" />
            <QuickAction icon={DollarSign} label="Run Payroll" />
            <QuickAction icon={FileText} label="Leave Requests" />
          </div>
        </Section>

        <Section title="Pending Requests">
          <DashboardPanel title="HR Actions">
            <ActivityList
              items={[
                { text: "Leave request: Ramesh K (Kitchen) — 25 Jun to 27 Jun", time: "3 hours ago" },
                { text: "New hire onboarding: 2 waiters joining Services on 1 Jul", time: "Yesterday" },
                { text: "Overtime approval: 6 kitchen staff — Sharma Wedding (22 Jun)", time: "Yesterday" },
              ]}
            />
          </DashboardPanel>
        </Section>
      </div>
    </div>
  );
}
