"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, LogOut, Sun, Moon } from "lucide-react";
import { clearUser, getUser } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { useEvents } from "@/lib/event-store";
import { computeEvent } from "@/lib/compute";
import { EventTabs } from "@/components/erp/event-tabs";
import type { StaffUser } from "@/lib/types";

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { getEvent, updateEvent } = useEvents();
  const { theme, toggle } = useTheme();
  const [user, setUserState] = useState<StaffUser | null>(null);

  useEffect(() => {
    const u = getUser();
    if (!u) {
      router.replace("/");
      return;
    }
    setUserState(u);
  }, [router]);

  if (!user) return null;

  const event = getEvent(id);
  if (!event) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-background text-foreground">
        <p className="text-sm text-muted-foreground">Event not found.</p>
        <button
          onClick={() => router.push("/dashboard")}
          className="text-sm text-brand hover:text-brand-dark font-semibold cursor-pointer"
        >
          Back to dashboard
        </button>
      </div>
    );
  }

  const computed = computeEvent(event);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header
        className="sticky top-0 z-30 border-b"
        style={{
          backgroundColor: "var(--header)",
          color: "var(--header-foreground)",
          borderColor: "var(--header-border)",
        }}
      >
        <div className="max-w-[1400px] mx-auto w-full flex items-center gap-4 px-6 py-3">
          <button
            onClick={() => router.push("/dashboard")}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-white/15 hover:border-white/40 hover:bg-white/8 text-xs font-semibold transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Dashboard
          </button>
          <div className="min-w-0 flex-1">
            <div className="font-heading italic text-lg leading-tight truncate">{event.name}</div>
            <div className="text-[11px] opacity-70 flex flex-wrap gap-x-3 gap-y-0.5 mt-0.5">
              <span>{event.date}</span>
              <span>·</span>
              <span className="truncate">{event.venue}</span>
              <span>·</span>
              <span>{computed.totalPax} pax</span>
              <span>·</span>
              <span className="font-semibold uppercase tracking-wider">{event.category}</span>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-white/12 text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
            ● {event.status}
          </span>
          <button
            onClick={toggle}
            className="p-2 rounded-lg ring-1 ring-white/15 hover:bg-white/8 transition-colors cursor-pointer"
          >
            {theme === "dark" ? <Sun className="h-4 w-4 opacity-80" /> : <Moon className="h-4 w-4 opacity-80" />}
          </button>
          <button
            onClick={() => {
              clearUser();
              router.replace("/");
            }}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-white/20 hover:border-white/40 hover:bg-white/8 text-xs font-medium transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </header>

      <EventTabs
        event={event}
        computed={computed}
        userDepartment={user.department}
        onUpdate={(patch) => updateEvent(event.id, patch)}
      />
    </div>
  );
}
