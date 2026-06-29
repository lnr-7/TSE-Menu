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
    <div className="bg-card border border-border rounded-xl card-lift overflow-hidden animate-fade-in-up">
      <div className="px-5 py-3.5 border-b border-border flex items-center justify-between bg-muted/20">
        <h3 className="text-sm font-bold text-foreground tracking-tight">{title}</h3>
        {badge && (
          <span className="text-[10px] font-bold text-brand uppercase tracking-[0.15em] bg-brand/10 px-2.5 py-1 rounded-full ring-1 ring-brand/15">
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
      <div className="flex items-center gap-3">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-dark dark:text-brand-light">
          {title}
        </h3>
        <div className="flex-1 h-px bg-gradient-to-r from-border to-transparent" />
      </div>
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
          className="flex items-start gap-3 py-3 border-b border-border last:border-0 last:pb-0 first:pt-0"
        >
          <div className="w-1.5 h-1.5 rounded-full bg-brand mt-2 shrink-0 ring-2 ring-brand/20" />
          <div className="min-w-0">
            <p className="text-sm leading-relaxed text-foreground">{item.text}</p>
            <span className="text-xs text-muted-foreground mt-0.5 inline-block">{item.time}</span>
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
    <div className="overflow-x-auto -mx-5 -my-5">
      <table className="w-full">
        <thead>
          <tr className="bg-muted/30">
            {headers.map((h) => (
              <th
                key={h}
                className="text-left text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-5 py-3 border-b border-border"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="hover:bg-muted/40 transition-colors border-b border-border last:border-0">
              {row.map((cell, j) => (
                <td key={j} className="px-5 py-3 text-sm text-foreground">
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
    active: "bg-brand/12 text-brand ring-brand/25 shadow-sm shadow-brand/10",
    pending: "bg-muted text-muted-foreground ring-border",
    urgent: "bg-destructive/12 text-destructive ring-destructive/25 shadow-sm shadow-destructive/10",
    done: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 ring-emerald-500/20",
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide ring-1 ${styles[variant]}`}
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
    <button className="group flex flex-col items-center gap-2.5 p-5 rounded-xl bg-card border border-border hover:border-brand/40 hover:bg-brand/5 hover:-translate-y-1 transition-all duration-300 cursor-pointer card-lift">
      <div className="w-10 h-10 rounded-lg bg-brand/10 ring-1 ring-brand/15 flex items-center justify-center group-hover:bg-brand/18 group-hover:ring-brand/35 group-hover:scale-110 transition-all duration-300">
        <Icon className="h-5 w-5 text-brand" />
      </div>
      <span className="text-xs font-bold text-foreground">{label}</span>
    </button>
  );
}
