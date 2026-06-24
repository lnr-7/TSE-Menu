import type { LucideIcon } from "lucide-react";
import SpotlightCard from "@/components/ui/effects/spotlight-card";

export function Kpi({
  label,
  value,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  tone?: "brand" | "green" | "red" | "amber" | "default";
}) {
  const toneColor =
    tone === "brand"
      ? "text-brand"
      : tone === "green"
        ? "text-emerald-600 dark:text-emerald-400"
        : tone === "red"
          ? "text-destructive"
          : tone === "amber"
            ? "text-amber-600 dark:text-amber-400"
            : "text-foreground";

  const spotlight =
    tone === "brand"
      ? "rgba(239, 151, 0, 0.22)"
      : tone === "green"
        ? "rgba(16, 185, 129, 0.18)"
        : tone === "red"
          ? "rgba(239, 68, 68, 0.18)"
          : tone === "amber"
            ? "rgba(245, 158, 11, 0.18)"
            : "rgba(239, 151, 0, 0.14)";

  return (
    <SpotlightCard
      spotlightColor={spotlight}
      className="bg-card border border-border rounded-xl p-4 hover:border-foreground/20 transition-colors"
    >
      <div className="flex items-center justify-between gap-3 mb-2">
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
          {label}
        </div>
        <Icon className={`h-3.5 w-3.5 ${toneColor} opacity-60`} />
      </div>
      <div className={`text-2xl font-bold font-mono leading-none ${toneColor}`}>{value}</div>
    </SpotlightCard>
  );
}
