import { Badge } from "@/components/ui/badge";

interface PanelProps {
  title: string;
  badge?: { text: string; color: string };
  children: React.ReactNode;
}

export function DashboardPanel({ title, badge, children }: PanelProps) {
  return (
    <div className="bg-card border border-[#F1B53D]/8 rounded-xl p-6">
      <div className="flex items-center justify-between mb-5 pb-3.5 border-b border-[#F1B53D]/8">
        <h3 className="text-sm font-bold tracking-wide">{title}</h3>
        {badge && (
          <Badge
            variant="outline"
            className="text-[10px] tracking-wide"
            style={{
              backgroundColor: `${badge.color}1A`,
              color: badge.color,
              borderColor: `${badge.color}40`,
            }}
          >
            {badge.text}
          </Badge>
        )}
      </div>
      {children}
    </div>
  );
}

interface ActivityItem {
  text: string;
  time: string;
  color: string;
}

export function ActivityList({ items }: { items: ActivityItem[] }) {
  return (
    <ul className="space-y-0">
      {items.map((item, i) => (
        <li
          key={i}
          className="flex items-start gap-3 py-2.5 border-b border-[#F1B53D]/5 last:border-0"
        >
          <div
            className="w-2 h-2 rounded-full mt-1.5 shrink-0"
            style={{ backgroundColor: item.color }}
          />
          <div>
            <p className="text-[13px] leading-relaxed">{item.text}</p>
            <span className="text-[11px] text-muted-foreground">{item.time}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function DataTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: (string | React.ReactNode)[][];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr>
            {headers.map((h) => (
              <th
                key={h}
                className="text-left text-[10px] font-semibold text-muted-foreground uppercase tracking-[1px] px-3 py-2 border-b border-[#F1B53D]/10"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="hover:bg-[#F1B53D]/3 transition-colors">
              {row.map((cell, j) => (
                <td
                  key={j}
                  className="px-3 py-2.5 text-[13px] border-b border-[#F1B53D]/5"
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function StatusTag({
  children,
  variant,
}: {
  children: React.ReactNode;
  variant: "active" | "pending" | "urgent" | "done";
}) {
  const styles = {
    active: "bg-emerald-500/15 text-emerald-400",
    pending: "bg-[#F1B53D]/15 text-[#F1B53D]",
    urgent: "bg-red-500/15 text-red-400",
    done: "bg-sky-500/15 text-sky-400",
  };
  return (
    <span
      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wide ${styles[variant]}`}
    >
      {children}
    </span>
  );
}

export function QuickAction({
  icon: Icon,
  label,
  color,
}: {
  icon: React.ElementType;
  label: string;
  color: string;
}) {
  return (
    <button className="flex flex-col items-center gap-2 p-5 bg-secondary rounded-xl border border-[#F1B53D]/8 hover:border-[color:var(--btn-color)] hover:bg-[#F1B53D]/5 hover:-translate-y-0.5 transition-all cursor-pointer">
      <Icon className="h-6 w-6" style={{ color, ["--btn-color" as string]: color }} />
      <span className="text-[11px] font-semibold uppercase tracking-wide text-foreground">
        {label}
      </span>
    </button>
  );
}
