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

  const toneBg =
    tone === "brand"
      ? "bg-brand/8"
      : tone === "green"
        ? "bg-emerald-500/8"
        : tone === "red"
          ? "bg-red-500/8"
          : tone === "amber"
            ? "bg-amber-500/8"
            : "bg-foreground/5";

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
      className="bg-card border border-border rounded-xl p-4 hover:border-foreground/20 transition-all duration-300 card-lift group"
    >
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-semibold">
          {label}
        </div>
        <div className={`w-7 h-7 rounded-lg ${toneBg} grid place-items-center group-hover:scale-110 transition-transform duration-300`}>
          <Icon className={`h-3.5 w-3.5 ${toneColor}`} />
        </div>
      </div>
      <div className={`text-2xl font-bold font-mono leading-none tracking-tight ${toneColor}`}>{value}</div>
    </SpotlightCard>
  );
}
