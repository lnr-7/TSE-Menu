import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  icon: LucideIcon;
  value: string;
  label: string;
  color: string;
}

export function StatCard({ icon: Icon, value, label, color }: StatCardProps) {
  return (
    <div className="bg-card border border-[#F1B53D]/8 rounded-xl p-6 relative overflow-hidden hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(0,0,0,0.3)] transition-all">
      <div
        className="absolute top-0 left-0 right-0 h-[3px] rounded-t-xl"
        style={{ background: `linear-gradient(90deg, ${color}, ${color}88)` }}
      />
      <div
        className="w-[42px] h-[42px] rounded-[10px] flex items-center justify-center mb-3.5"
        style={{ backgroundColor: `${color}1A` }}
      >
        <Icon className="h-[22px] w-[22px]" style={{ color }} />
      </div>
      <div className="text-[28px] font-extrabold mb-1" style={{ color }}>
        {value}
      </div>
      <div className="text-[11px] text-muted-foreground uppercase tracking-[1.5px]">
        {label}
      </div>
    </div>
  );
}
