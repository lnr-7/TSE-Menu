import { Users, CheckCircle, XCircle, IndianRupee, UserPlus, Calendar, DollarSign, FileText } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { DashboardPanel, DataTable, StatusTag, ActivityList, QuickAction } from "@/components/dashboard-panel";

export function HrContent() {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <StatCard icon={Users} value="86" label="Total Employees" color="#1ABC9C" />
        <StatCard icon={CheckCircle} value="78" label="Present Today" color="#2ECC71" />
        <StatCard icon={XCircle} value="8" label="On Leave" color="#E74C3C" />
        <StatCard icon={IndianRupee} value="₹12.6L" label="Payroll This Month" color="#F1B53D" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DashboardPanel title="Department Headcount" badge={{ text: "Active Staff", color: "#1ABC9C" }}>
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

        <div className="space-y-6">
          <DashboardPanel title="Quick Actions">
            <div className="grid grid-cols-2 gap-3">
              <QuickAction icon={UserPlus} label="Add Employee" color="#1ABC9C" />
              <QuickAction icon={Calendar} label="Attendance" color="#2ECC71" />
              <QuickAction icon={DollarSign} label="Run Payroll" color="#F1B53D" />
              <QuickAction icon={FileText} label="Leave Requests" color="#E74C3C" />
            </div>
          </DashboardPanel>

          <DashboardPanel title="Pending Requests">
            <ActivityList
              items={[
                { text: "Leave request: Ramesh K (Kitchen) - 25 Jun to 27 Jun", time: "3 hours ago", color: "#E74C3C" },
                { text: "New hire onboarding: 2 waiters joining Services on 1 Jul", time: "Yesterday", color: "#1ABC9C" },
                { text: "Overtime approval: 6 kitchen staff - Sharma Wedding (22 Jun)", time: "Yesterday", color: "#F1B53D" },
              ]}
            />
          </DashboardPanel>
        </div>
      </div>
    </>
  );
}
