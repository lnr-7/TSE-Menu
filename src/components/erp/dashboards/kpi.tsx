import type { LucideIcon } from "lucide-react";

export function Kpi({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  tone?: "brand" | "green" | "red" | "amber" | "default";
}) {
  const toneColor =
    tone === "brand"
      ? "text-brand bg-brand/10"
      : tone === "green"
        ? "text-emerald-600 bg-emerald-500/10 dark:text-emerald-400"
        : tone === "red"
          ? "text-destructive bg-destructive/10"
          : tone === "amber"
            ? "text-amber-600 bg-amber-500/10 dark:text-amber-400"
            : "text-muted-foreground bg-muted";
  return (
    <div className="bg-card border border-border rounded-xl card-lift p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
            {label}
          </div>
          <div className="text-2xl font-bold font-mono mt-1.5 text-foreground">{value}</div>
          <div className="text-[11px] text-muted-foreground mt-0.5 truncate">{hint}</div>
        </div>
        <div className={`w-9 h-9 rounded-lg grid place-items-center flex-shrink-0 ${toneColor}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}
