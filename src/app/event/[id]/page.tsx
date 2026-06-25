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
        <div className="flex-1 flex flex-col items-center justify-center gap-3 px-6 py-20">
          <div className="font-heading font-bold text-2xl text-foreground">Event not found</div>
          <p className="text-sm text-muted-foreground">The event you&apos;re looking for doesn&apos;t exist or was deleted.</p>
          <button
            onClick={() => router.push("/dashboard")}
            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold bg-brand text-white hover:bg-brand-dark px-4 py-2 rounded-md transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" /> Back to dashboard
          </button>
        </div>
      </AppShell>
    );
  }

  const computed = computeEvent(event);
  const defaultTabId = DEFAULT_TAB_BY_DEPT[user.department];

  return (
    <AppShell user={user}>
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: "color-mix(in oklab, var(--card) 90%, transparent)",
          borderColor: "var(--border)",
        }}
      >
        <div className="px-7 py-3.5 flex items-center gap-4">
          <button
            onClick={() => router.push("/dashboard")}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Dashboard
          </button>
          <div className="min-w-0 flex-1">
            <div className="font-heading font-bold text-xl text-foreground leading-tight truncate">
              {event.name}
            </div>
            <div className="text-[11px] text-muted-foreground flex flex-wrap gap-x-3 gap-y-0.5 mt-0.5">
              <span>{event.date}</span>
              <span>·</span>
              <span className="truncate">{event.venue}</span>
              <span>·</span>
              <span>{computed.totalPax} pax</span>
              <span>·</span>
              <span className="font-semibold uppercase tracking-wider">{event.category}</span>
            </div>
          </div>
          <WeatherChip date={event.date} venue={event.venue} />
          <span className="px-2.5 py-1 rounded-full bg-brand/15 text-brand text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
            ● {event.status}
          </span>
        </div>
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
