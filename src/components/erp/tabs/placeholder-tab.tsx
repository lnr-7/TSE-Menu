export function PlaceholderTab({ title }: { title: string }) {
  return (
    <div className="space-y-3">
      <h2 className="font-heading font-bold text-3xl text-foreground leading-tight">{title}</h2>
      <p className="text-sm text-muted-foreground max-w-xl">
        This tab is on the next build pass. Sales, Production and Stores are functional today.
      </p>
      <div className="mt-6 bg-card border border-border rounded-xl card-lift px-6 py-12 text-center text-sm text-muted-foreground">
        Coming next: full {title.toLowerCase()} workflow.
      </div>
    </div>
  );
}
