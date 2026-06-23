import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  icon: LucideIcon;
  value: string;
  label: string;
}

export function StatCard({ icon: Icon, value, label }: StatCardProps) {
  return (
    <div className="group bg-card border border-border rounded-lg px-3.5 py-2.5 hover:border-brand/40 transition-all card-lift flex items-center gap-3 min-w-0">
      <div className="w-9 h-9 rounded-md bg-brand/10 ring-1 ring-brand/15 flex items-center justify-center shrink-0">
        <Icon className="h-4 w-4 text-brand" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-base font-bold text-foreground tracking-tight leading-none">{value}</div>
        <div className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wider truncate">{label}</div>
      </div>
    </div>
  );
}
