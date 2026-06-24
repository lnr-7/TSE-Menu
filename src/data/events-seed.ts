import type { EventRec } from "@/lib/erp-types";

/* No dummy events. Fresh installs start with an empty workspace.
 * Real events created via "New Event" flow, persisted next iteration. */
export const DEMO_EVENTS: EventRec[] = [];
