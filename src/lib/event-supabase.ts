import { supabase } from "@/lib/supabase";
import type { EventRec, EventStatus } from "@/lib/erp-types";

/* ────────────────────────────────────────────────────────────
 * Persistence layer for EventRec ⇄ public.events table.
 * client_data jsonb holds the full EventRec snapshot.
 * Indexable columns are kept in sync for legacy queries.
 * Legacy 64 rows without client_data are ignored on list.
 * ──────────────────────────────────────────────────────────── */

// My EventRec status → DB event_status check constraint
const STATUS_TO_DB: Record<EventStatus, string> = {
  Draft: "Draft",
  Confirmed: "Released To Operations",
  "In Progress": "Production Started",
  Completed: "Completed",
};

interface EventRow {
  event_id: string;
  event_code: string | null;
  event_name: string | null;
  event_client_name: string | null;
  event_date: string | null;
  event_time: string | null;
  event_venue_name: string | null;
  event_type: string | null;
  event_guaranteed_pax: number | null;
  event_status: string | null;
  event_quoted_price: number | null;
  event_cost_per_pax: number | null;
  is_active: boolean | null;
  event_client_data: EventRec | null;
}

function toEventRec(row: EventRow): EventRec | null {
  if (!row.event_client_data) return null;
  // event_client_data is the source of truth — return it directly,
  // but ensure id matches event_code (clients use event_code as id)
  return { ...row.event_client_data, id: row.event_code ?? row.event_client_data.id };
}

function toEventRow(e: EventRec): Omit<EventRow, "event_id"> {
  const session = e.sessions[0];
  const totalPax = e.sessions.reduce((a, s) => a + (s.pax || 0), 0);
  return {
    event_code: e.id,
    event_name: e.name,
    event_client_name: e.client,
    event_date: e.date || null,
    event_time: session?.startTime || null,
    event_venue_name: e.venue,
    event_type: e.type,
    event_guaranteed_pax: totalPax || null,
    event_status: STATUS_TO_DB[e.status] ?? "Draft",
    event_quoted_price: e.ledger.sellingPricePerPax > 0 ? e.ledger.sellingPricePerPax * totalPax : null,
    event_cost_per_pax: null,
    is_active: true,
    event_client_data: e,
  };
}

export async function fetchEventsFromSupabase(): Promise<EventRec[]> {
  const { data, error } = await supabase
    .from("events")
    .select(
      "event_id, event_code, event_name, event_client_name, event_date, event_time, event_venue_name, event_type, event_guaranteed_pax, event_status, event_quoted_price, event_cost_per_pax, is_active, event_client_data",
    )
    .not("event_client_data", "is", null)
    .order("event_date", { ascending: false, nullsFirst: false })
    .order("event_name", { ascending: true });

  if (error) {
    console.error("[event-supabase] fetch error:", error);
    throw error;
  }

  return (data ?? []).map((r) => toEventRec(r as EventRow)).filter((e): e is EventRec => e !== null);
}

export async function upsertEventToSupabase(event: EventRec): Promise<void> {
  const row = toEventRow(event);
  const { error } = await supabase
    .from("events")
    .upsert(row, { onConflict: "event_code" });

  if (error) {
    console.error("[event-supabase] upsert error:", error, "event:", event.id);
    throw error;
  }
}

export async function deleteEventFromSupabase(eventCode: string): Promise<void> {
  const { error } = await supabase
    .from("events")
    .delete()
    .eq("event_code", eventCode);

  if (error) {
    console.error("[event-supabase] delete error:", error);
    throw error;
  }
}
