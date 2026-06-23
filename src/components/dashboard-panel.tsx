export function DashboardPanel({
  title,
  badge,
  children,
}: {
  title: string;
  badge?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-card border border-border rounded-lg">
      <div className="px-5 py-4 border-b border-border flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        {badge && (
          <span className="text-[10px] font-medium text-brand uppercase tracking-wider">
            {badge}
          </span>
        )}
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

export function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4">
      <h3 className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
        {title}
      </h3>
      {children}
    </section>
  );
}

export function ActivityList({
  items,
}: {
  items: { text: string; time: string }[];
}) {
  return (
    <ul className="space-y-0">
      {items.map((item, i) => (
        <li
          key={i}
          className="flex items-start gap-3 py-3 border-b border-border last:border-0"
        >
          <div className="w-1.5 h-1.5 rounded-full bg-brand mt-2 shrink-0" />
          <div className="min-w-0">
            <p className="text-sm leading-relaxed text-foreground">{item.text}</p>
            <span className="text-xs text-muted-foreground">{item.time}</span>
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
                className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-3 py-2.5 border-b border-border"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="hover:bg-muted/50 transition-colors">
              {row.map((cell, j) => (
                <td
                  key={j}
                  className="px-3 py-2.5 text-sm border-b border-border"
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
    active: "bg-brand/10 text-brand",
    pending: "bg-muted text-muted-foreground",
    urgent: "bg-destructive/10 text-destructive",
    done: "bg-muted text-foreground/60",
  };
  return (
    <span
      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-medium tracking-wide ${styles[variant]}`}
    >
      {children}
    </span>
  );
}

export function QuickAction({
  icon: Icon,
  label,
}: {
  icon: React.ElementType;
  label: string;
}) {
  return (
    <button className="flex flex-col items-center gap-2.5 p-4 rounded-lg border border-border hover:border-brand/30 hover:bg-brand/5 transition-all cursor-pointer">
      <Icon className="h-5 w-5 text-brand" />
      <span className="text-xs font-medium text-foreground">{label}</span>
    </button>
  );
}
