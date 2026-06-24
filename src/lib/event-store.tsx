"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { DEMO_EVENTS } from "@/data/events-seed";
import type { EventRec } from "@/lib/erp-types";

const KEY = "tse_erp_events_v1";

interface EventStore {
  events: EventRec[];
  getEvent: (id: string) => EventRec | undefined;
  updateEvent: (id: string, patch: (e: EventRec) => EventRec) => void;
  addEvent: (e: EventRec) => void;
}

const Ctx = createContext<EventStore | null>(null);

function loadInitial(): EventRec[] {
  if (typeof window === "undefined") return DEMO_EVENTS;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as EventRec[];
  } catch {
    /* ignore */
  }
  return DEMO_EVENTS;
}

export function EventStoreProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<EventRec[]>(() => {
    if (typeof window === "undefined") return DEMO_EVENTS;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw) as EventRec[];
    } catch {
      /* ignore */
    }
    return DEMO_EVENTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(events));
    } catch {
      /* quota */
    }
  }, [events]);

  const store: EventStore = {
    events,
    getEvent: (id) => events.find((e) => e.id === id),
    updateEvent: (id, patch) =>
      setEvents((list) => list.map((e) => (e.id === id ? patch(e) : e))),
    addEvent: (e) => setEvents((list) => [e, ...list]),
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useEvents(): EventStore {
  const v = useContext(Ctx);
  if (!v) throw new Error("useEvents must be inside EventStoreProvider");
  return v;
}
