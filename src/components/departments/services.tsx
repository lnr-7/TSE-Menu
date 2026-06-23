import { Users, CheckCircle, Clock, Star, UserPlus, Calendar, FileText, Award } from "lucide-react";
import { StatCard } from "@/components/stat-card";
import { DashboardPanel, DataTable, StatusTag, ActivityList, QuickAction, Section } from "@/components/dashboard-panel";

export function ServicesContent() {
  return (
    <div className="space-y-10">
      <Section title="Overview">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 lg:max-w-3xl lg:ml-auto">
          <StatCard icon={Users} value="42" label="Staff Deployed Today" />
          <StatCard icon={CheckCircle} value="3" label="Events Serviced" />
          <StatCard icon={Clock} value="2" label="Upcoming Today" />
          <StatCard icon={Star} value="4.6" label="Avg. Satisfaction" />
        </div>
      </Section>

      <Section title="Staff Deployment">
        <DashboardPanel title="Today's Assignments" badge="Live">
          <DataTable
            headers={["Event", "Venue", "Staff Count", "Captain", "Status"]}
            rows={[
              ["Sharma Wedding", "Auspacious Hall", "18", "Ramesh K", <StatusTag key="1" variant="active">On Site</StatusTag>],
              ["Reddy Reception", "KGR Convention", "12", "Sunil M", <StatusTag key="2" variant="pending">En Route</StatusTag>],
              ["Corp Lunch - TCS", "TCS Campus", "6", "Priya S", <StatusTag key="3" variant="pending">Standby</StatusTag>],
              ["Birthday - Patel", "Momentous", "4", "Ravi D", <StatusTag key="4" variant="done">Completed</StatusTag>],
            ]}
          />
        </DashboardPanel>
      </Section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Section title="Quick Actions">
          <div className="grid grid-cols-2 gap-3">
            <QuickAction icon={UserPlus} label="Assign Staff" />
            <QuickAction icon={Calendar} label="View Schedule" />
            <QuickAction icon={FileText} label="Event Briefing" />
            <QuickAction icon={Award} label="Feedback Forms" />
          </div>
        </Section>

        <Section title="Recent Activity">
          <DashboardPanel title="Service Log">
            <ActivityList
              items={[
                { text: "Birthday - Patel event completed — 4.8 rating", time: "1 hour ago" },
                { text: "18 staff dispatched to Auspacious Hall for Sharma Wedding", time: "3 hours ago" },
                { text: "Uniform check completed for all deployed staff", time: "5 hours ago" },
              ]}
            />
          </DashboardPanel>
        </Section>
      </div>
    </div>
  );
}
