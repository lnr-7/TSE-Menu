import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  icon: LucideIcon;
  value: string;
  label: string;
}

export function StatCard({ icon: Icon, value, label }: StatCardProps) {
  return (
    <div className="group bg-card border border-border rounded-xl p-5 hover:border-brand/40 hover:-translate-y-0.5 transition-all card-lift">
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-lg bg-brand/10 ring-1 ring-brand/15 flex items-center justify-center">
          <Icon className="h-5 w-5 text-brand" />
        </div>
      </div>
      <div className="text-2xl font-bold text-foreground tracking-tight">{value}</div>
      <div className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">{label}</div>
    </div>
  );
}
