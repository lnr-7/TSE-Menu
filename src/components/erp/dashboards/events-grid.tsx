"use client";

import { useRouter } from "next/navigation";
import { Plus, Calendar, Users, MapPin, ChevronRight, Loader2, CloudOff } from "lucide-react";
import { useEvents } from "@/lib/event-store";
import { computeEvent, inr0 } from "@/lib/compute";
import type { EventRec } from "@/lib/erp-types";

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
      <div className="bg-card border border-border rounded-2xl px-6 py-16 text-center">
        <Loader2 className="h-5 w-5 text-brand animate-spin mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">Loading events from Supabase…</p>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="bg-card border border-dashed border-border rounded-2xl px-6 py-16 text-center">
        <div className="mx-auto w-12 h-12 rounded-full bg-brand/10 grid place-items-center mb-4">
          <Calendar className="h-5 w-5 text-brand" />
        </div>
        <h3 className="font-heading italic text-xl text-foreground">
          {emptyTitle ?? "No events yet"}
        </h3>
        <p className="text-sm text-muted-foreground mt-1.5 max-w-sm mx-auto">
          {emptyBody ?? "When Sales creates an event and finalizes the menu, it shows up here for everyone."}
        </p>
        {!hideCreateCta && (
          <button
            onClick={() => router.push("/event/new")}
            className="mt-5 inline-flex items-center gap-2 bg-brand text-white hover:bg-brand-dark transition-colors px-4 py-2 rounded-lg shadow-md shadow-brand/20 text-sm font-semibold cursor-pointer"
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
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {events.map((e) => {
        const c = computeEvent(e);
        const costPerPax = c.totalPax > 0 ? c.ledger.production / c.totalPax : 0;
        const hash = defaultTab ? `#${defaultTab}` : "";
        return (
          <button
            key={e.id}
            onClick={() => router.push(`/event/${e.id}${hash}`)}
            className="text-left bg-card border border-border rounded-xl card-lift p-5 hover:border-brand/40 hover:-translate-y-0.5 transition-all cursor-pointer group"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="font-semibold text-foreground leading-tight">{e.name}</div>
                <div className="text-xs text-muted-foreground mt-1">{e.client}</div>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-brand/15 text-brand whitespace-nowrap">
                {e.category}
              </span>
            </div>
            <div className="flex flex-wrap gap-3 mt-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3 w-3" /> {e.date}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3 w-3" /> {c.totalPax} pax
              </span>
              <span className="inline-flex items-center gap-1.5 truncate">
                <MapPin className="h-3 w-3" /> {(e.venue ?? "").slice(0, 28)}
              </span>
            </div>
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
              <div>
                <div className="text-[9px] uppercase tracking-[0.15em] text-muted-foreground">
                  Cost / Plate
                </div>
                <div className="font-mono font-bold text-base text-brand">{inr0(costPerPax)}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-muted text-foreground/70">
                  {e.status}
                </span>
                <ChevronRight className="h-4 w-4 text-brand group-hover:translate-x-0.5 transition-transform" />
              </div>
            </div>
          </button>
        );
      })}
    </div>
    </div>
  );
}
