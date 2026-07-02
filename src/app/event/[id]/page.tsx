"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getUser } from "@/lib/auth";
import { useEvents } from "@/lib/event-store";
import { computeEvent } from "@/lib/compute";
import { EventTabs } from "@/components/erp/event-tabs";
import { AppShell } from "@/components/erp/app-shell";
import { WeatherChip } from "@/components/erp/weather-chip";
import type { StaffUser, Department } from "@/lib/types";

const DEFAULT_TAB_BY_DEPT: Record<Department, string> = {
  sales: "sales",
  kitchen_production: "prod",
  stores: "stores",
  services: "sales",
};

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { getEvent, updateEvent } = useEvents();
  const [user, setUserState] = useState<StaffUser | null>(null);

  useEffect(() => {
    const u = getUser();
    if (!u) {
      router.replace("/");
      return;
    }
    setUserState(u);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!user) return null;

  const event = getEvent(id);

  if (!event) {
    return (
      <AppShell user={user}>
        <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 py-24 animate-fade-in-up">
          <div className="w-16 h-16 rounded-2xl bg-muted grid place-items-center mb-2">
            <ChevronLeft className="h-7 w-7 text-muted-foreground" />
          </div>
          <div className="font-heading font-bold text-2xl text-foreground">Event not found</div>
          <p className="text-sm text-muted-foreground max-w-xs text-center">The event you&apos;re looking for doesn&apos;t exist or was deleted.</p>
          <button
            onClick={() => router.push("/dashboard")}
            className="mt-2 inline-flex items-center gap-2 text-sm font-bold bg-brand text-white hover:bg-brand-dark px-5 py-2.5 rounded-lg shadow-lg shadow-brand/20 transition-all duration-300 hover:-translate-y-0.5 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" /> Back to dashboard
          </button>
        </div>
      </AppShell>
    );
  }

  const computed = computeEvent(event);
  const defaultTabId = DEFAULT_TAB_BY_DEPT[user.department];

  const statusColors: Record<string, string> = {
    Draft: "bg-muted text-muted-foreground ring-border",
    Confirmed: "bg-brand/12 text-brand ring-brand/25 shadow-sm shadow-brand/10",
    "In Progress": "bg-blue-500/12 text-blue-600 dark:text-blue-400 ring-blue-500/25",
    Completed: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 ring-emerald-500/25",
  };

  return (
    <AppShell user={user}>
      <header
        className="sticky top-0 z-30 glass-heavy"
        style={{ borderBottom: "1px solid var(--border)" }}
      >
        <div className="px-7 py-3.5 flex items-center gap-4">
          <button
            onClick={() => router.push("/dashboard")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted hover:border-foreground/20 text-xs font-bold text-foreground transition-all duration-200 cursor-pointer group"
          >
            <ChevronLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" /> Dashboard
          </button>
          <div className="min-w-0 flex-1">
            <div className="font-heading font-bold text-xl text-foreground leading-tight truncate">
              {event.name}
            </div>
            <div className="text-[11px] text-muted-foreground flex flex-wrap gap-x-3 gap-y-0.5 mt-1">
              <span>{event.date}</span>
              <span className="opacity-40">·</span>
              <span className="truncate">{event.venue}</span>
              <span className="opacity-40">·</span>
              <span className="font-semibold">{computed.totalPax} pax</span>
              <span className="opacity-40">·</span>
              <span className="font-bold uppercase tracking-[0.12em]">{event.category}</span>
            </div>
          </div>
          <WeatherChip date={event.date} venue={event.venue} />
          <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.12em] whitespace-nowrap ring-1 ${statusColors[event.status] || statusColors.Draft}`}>
            ● {event.status}
          </span>
        </div>
        {/* Gold accent line */}
        <div style={{
          height: 1,
          background: "linear-gradient(90deg, transparent, var(--primary) 30%, var(--primary) 70%, transparent)",
          opacity: 0.15,
          marginTop: -1,
        }} />
      </header>

      <EventTabs
        event={event}
        computed={computed}
        userDepartment={user.department}
        defaultTabId={defaultTabId}
        onUpdate={(patch) => updateEvent(event.id, patch)}
      />
    </AppShell>
  );
}
