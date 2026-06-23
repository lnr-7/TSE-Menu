import { Users, CheckCircle, Calendar, Star, UserPlus, ThumbsUp, MessageSquare, ClipboardList } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { DashboardPanel, DataTable, StatusTag, ActivityList, QuickAction } from "@/components/dashboard-panel";

export function ServicesContent() {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <StatCard icon={Users} value="48" label="Service Staff Today" color="#A76D12" />
        <StatCard icon={CheckCircle} value="96%" label="Guest Satisfaction" color="#2ECC71" />
        <StatCard icon={Calendar} value="3" label="Events Being Served" color="#F1B53D" />
        <StatCard icon={Star} value="4.8" label="Avg Rating / 5" color="#9B59B6" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DashboardPanel title="Staff Deployment - Today" badge={{ text: "Live", color: "#A76D12" }}>
          <DataTable
            headers={["Venue", "Event", "Captains", "Waiters", "Status"]}
            rows={[
              ["Auspacious Hall", "Sharma Wedding", "3", "18", <StatusTag key="1" variant="active">Deployed</StatusTag>],
              ["KGR Convention", "Reddy Reception", "2", "12", <StatusTag key="2" variant="active">Deployed</StatusTag>],
              ["Momentous", "Corp Lunch", "1", "6", <StatusTag key="3" variant="pending">Enroute</StatusTag>],
              ["Client Venue", "Birthday Party", "1", "4", <StatusTag key="4" variant="done">Standby</StatusTag>],
            ]}
          />
        </DashboardPanel>

        <div className="space-y-6">
          <DashboardPanel title="Quick Actions">
            <div className="grid grid-cols-2 gap-3">
              <QuickAction icon={UserPlus} label="Assign Staff" color="#A76D12" />
              <QuickAction icon={ThumbsUp} label="Log Feedback" color="#2ECC71" />
              <QuickAction icon={MessageSquare} label="Guest Issues" color="#F1B53D" />
              <QuickAction icon={ClipboardList} label="Checklist" color="#9B59B6" />
            </div>
          </DashboardPanel>

          <DashboardPanel title="Live Updates">
            <ActivityList
              items={[
                { text: "Sharma Wedding - buffet service started, all stations manned", time: "15 min ago", color: "#2ECC71" },
                { text: "Captain Raju reporting extra 50 pax at KGR - needs 2 more waiters", time: "45 min ago", color: "#A76D12" },
                { text: 'Guest feedback: "Excellent presentation" - Reddy Reception', time: "1 hour ago", color: "#9B59B6" },
              ]}
            />
          </DashboardPanel>
        </div>
      </div>
    </>
  );
}
