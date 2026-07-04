"use client";

import { useRouter } from "next/navigation";
import { Plus, Calendar, Users, MapPin, Loader2, CloudOff } from "lucide-react";
import { useEvents } from "@/lib/event-store";
import { computeEvent, inr0 } from "@/lib/compute";
import type { EventRec } from "@/lib/erp-types";
import SpotlightCard from "@/components/ui/effects/spotlight-card";

export function EventsGrid({
  defaultTab,
  filter,
  emptyTitle,
  emptyBody,
  hideCreateCta,
}: {
  defaultTab?: string;
  filter?: (e: EventRec) => boolean;
  emptyTitle?: string;
  emptyBody?: string;
  hideCreateCta?: boolean;
}) {
  const router = useRouter();
  const { events: allEvents, loading, error } = useEvents();
  const events = filter ? allEvents.filter(filter) : allEvents;

  if (loading && events.length === 0) {
    return (
      <div className="bg-card border border-border rounded-2xl px-6 py-20 text-center card-lift animate-fade-in">
        <Loader2 className="h-6 w-6 text-brand animate-spin mx-auto mb-4" />
        <p className="text-sm text-muted-foreground font-medium">Loading events from Supabase…</p>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="bg-card border border-dashed border-border rounded-2xl px-6 py-20 text-center animate-fade-in-up">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-brand/10 ring-1 ring-brand/15 grid place-items-center mb-5">
          <Calendar className="h-6 w-6 text-brand" />
        </div>
        <h3 className="font-heading font-bold text-xl text-foreground">
          {emptyTitle ?? "No events yet"}
        </h3>
        <p className="text-sm text-muted-foreground mt-2 max-w-sm mx-auto leading-relaxed">
          {emptyBody ?? "When Sales creates an event and finalizes the menu, it shows up here for everyone."}
        </p>
        {!hideCreateCta && (
          <button
            onClick={() => router.push("/event/new")}
            className="mt-6 inline-flex items-center gap-2 bg-gradient-to-b from-brand-light to-brand text-white hover:from-brand hover:to-brand-dark transition-all duration-300 px-5 py-2.5 rounded-lg shadow-lg shadow-brand/30 hover:shadow-brand/45 hover:-translate-y-0.5 text-sm font-bold cursor-pointer ring-1 ring-white/20"
          >
            <Plus className="h-4 w-4" /> Create First Event
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {error && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg px-4 py-2.5 text-xs text-amber-700 dark:text-amber-300 inline-flex items-center gap-2">
          <CloudOff className="h-3.5 w-3.5" />
          <span>{error} · showing cached events.</span>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
      {events.map((e) => {
        const c = computeEvent(e);
        const costPerPax = c.totalPax > 0 ? c.ledger.production / c.totalPax : 0;
        const hash = defaultTab ? `#${defaultTab}` : "";
        const statusColor = e.status === "Draft"
          ? "bg-muted-foreground"
          : e.status === "Completed"
            ? "bg-emerald-500"
            : "bg-brand";
        const statusGlow = e.status === "Draft"
          ? ""
          : e.status === "Completed"
            ? "shadow-[0_0_6px_rgba(16,185,129,0.4)]"
            : "shadow-[0_0_6px_rgba(239,151,0,0.4)]";
        return (
          <SpotlightCard
            key={e.id}
            onClick={() => router.push(`/event/${e.id}${hash}`)}
            spotlightColor="rgba(239, 151, 0, 0.20)"
            className="text-left bg-card border border-border rounded-xl p-4 hover:border-brand/60 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand/10 transition-all duration-300 cursor-pointer card-lift group"
          >
            <span className="absolute top-0 left-0 right-0 h-[2.5px] z-[2] bg-gradient-to-r from-transparent via-brand to-transparent opacity-0 group-hover:opacity-70 transition-opacity duration-300" />
            <span
              className={`absolute top-3.5 right-3.5 h-2 w-2 rounded-full z-[2] ${statusColor} ${statusGlow}`}
              title={e.status}
            />
            <div className="min-w-0 pr-4">
              <div className="font-bold text-foreground leading-tight truncate group-hover:text-brand transition-colors duration-200">{e.name}</div>
              <div className="text-xs text-muted-foreground mt-0.5 truncate">{e.client}</div>
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1.5 mt-3 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3 opacity-60" /> {e.date || "—"}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3 w-3 opacity-60" /> {c.totalPax}
              </span>
              <span className="inline-flex items-center gap-1 truncate min-w-0">
                <MapPin className="h-3 w-3 flex-shrink-0 opacity-60" /> {(e.venue ?? "—").slice(0, 22)}
              </span>
            </div>
            <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-border/60">
              <span className="text-[10px] uppercase tracking-[0.15em] text-brand-text dark:text-muted-foreground font-bold">
                {e.category}
              </span>
              <span className="font-mono font-bold text-[15px] text-brand drop-shadow-sm">{inr0(costPerPax)}</span>
            </div>
          </SpotlightCard>
        );
      })}
      </div>
    </div>
  );
}
