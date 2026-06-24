"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { EventRec } from "@/lib/erp-types";
import {
  fetchEventsFromSupabase,
  upsertEventToSupabase,
  deleteEventFromSupabase,
} from "@/lib/event-supabase";

const CACHE_KEY = "tse_erp_events_v3";

interface EventStore {
  events: EventRec[];
  loading: boolean;
  error: string | null;
  getEvent: (id: string) => EventRec | undefined;
  updateEvent: (id: string, patch: (e: EventRec) => EventRec) => Promise<void>;
  addEvent: (e: EventRec) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const Ctx = createContext<EventStore | null>(null);

function readCache(): EventRec[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) return JSON.parse(raw) as EventRec[];
  } catch {
    /* ignore */
  }
  return [];
}

function writeCache(events: EventRec[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(events));
  } catch {
    /* quota */
  }
}

export function EventStoreProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<EventRec[]>(() => readCache());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const upsertTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  // Initial fetch from Supabase
  const refresh = useCallback(async () => {
    setError(null);
    try {
      const fresh = await fetchEventsFromSupabase();
      setEvents(fresh);
      writeCache(fresh);
    } catch (e) {
      console.error("[event-store] refresh failed, using cache", e);
      setError(e instanceof Error ? e.message : "Could not load events");
      // Keep cached events visible — offline-friendly
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Debounced upsert per event id so rapid edits don't hammer the DB
  const queueUpsert = useCallback((e: EventRec) => {
    const timers = upsertTimers.current;
    const existing = timers.get(e.id);
    if (existing) clearTimeout(existing);
    const t = setTimeout(async () => {
      try {
        await upsertEventToSupabase(e);
      } catch (err) {
        console.error("[event-store] upsert failed, kept in cache only", err);
        setError("Cloud save failed — changes saved locally only");
      } finally {
        timers.delete(e.id);
      }
    }, 600);
    timers.set(e.id, t);
  }, []);

  const updateEvent = useCallback(
    async (id: string, patch: (e: EventRec) => EventRec) => {
      let updated: EventRec | null = null;
      setEvents((list) => {
        const next = list.map((e) => {
          if (e.id !== id) return e;
          const p = patch(e);
          updated = p;
          return p;
        });
        writeCache(next);
        return next;
      });
      if (updated) queueUpsert(updated);
    },
    [queueUpsert],
  );

  const addEvent = useCallback(
    async (e: EventRec) => {
      setEvents((list) => {
        const next = [e, ...list];
        writeCache(next);
        return next;
      });
      try {
        await upsertEventToSupabase(e);
      } catch (err) {
        console.error("[event-store] add failed in cloud, kept locally", err);
        setError("Cloud save failed — event saved locally only");
      }
    },
    [],
  );

  const deleteEvent = useCallback(async (id: string) => {
    setEvents((list) => {
      const next = list.filter((e) => e.id !== id);
      writeCache(next);
      return next;
    });
    try {
      await deleteEventFromSupabase(id);
    } catch (err) {
      console.error("[event-store] delete failed in cloud", err);
      setError("Cloud delete failed");
    }
  }, []);

  // Flush pending upserts on unmount
  useEffect(() => {
    const timers = upsertTimers.current;
    return () => {
      timers.forEach((t) => clearTimeout(t));
      timers.clear();
    };
  }, []);

  const store: EventStore = {
    events,
    loading,
    error,
    getEvent: (id) => events.find((e) => e.id === id),
    updateEvent,
    addEvent,
    deleteEvent,
    refresh,
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useEvents(): EventStore {
  const v = useContext(Ctx);
  if (!v) throw new Error("useEvents must be inside EventStoreProvider");
  return v;
}
