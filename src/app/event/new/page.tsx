"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Plus } from "lucide-react";
import { getUser } from "@/lib/auth";
import { useEvents } from "@/lib/event-store";
import { AppShell, AppHeader } from "@/components/erp/app-shell";
import type { StaffUser, Department } from "@/lib/types";
import type { EventRec, EventCategory } from "@/lib/erp-types";

export default function NewEventPage() {
  const router = useRouter();
  const { addEvent } = useEvents();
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

  const canCreate: Department[] = ["sales"];
  if (!canCreate.includes(user.department)) {
    return (
      <AppShell user={user}>
        <AppHeader title="Access restricted" subtitle="New Event" />
        <main className="flex-1 px-7 py-12">
          <div className="bg-card border border-border rounded-2xl px-6 py-12 text-center max-w-md mx-auto">
            <h3 className="font-heading font-bold text-xl text-foreground">Only Sales can create events</h3>
            <p className="text-sm text-muted-foreground mt-2">
              Ask your Sales team to set up the event first. Once the menu is finalized, you&apos;ll see it on your dashboard.
            </p>
            <button
              onClick={() => router.push("/dashboard")}
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold bg-brand text-white hover:bg-brand-dark px-4 py-2 rounded-md transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" /> Back to dashboard
            </button>
          </div>
        </main>
      </AppShell>
    );
  }

  return (
    <AppShell user={user}>
      <AppHeader
        title="New Event"
        subtitle="Sales · Create &amp; Quote"
        right={
          <button
            onClick={() => router.push("/dashboard")}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Cancel
          </button>
        }
      />
      <main className="flex-1 px-7 py-8">
        <NewEventForm
          onCreate={(e) => {
            addEvent(e);
            router.push(`/event/${e.id}#sales`);
          }}
        />
      </main>
    </AppShell>
  );
}

function NewEventForm({ onCreate }: { onCreate: (e: EventRec) => void }) {
  const [form, setForm] = useState({
    name: "",
    client: "",
    date: "",
    venue: "",
    type: "Wedding",
    category: "Premium" as EventCategory,
    pax: 100,
  });

  const update = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((s) => ({ ...s, [k]: v }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.client.trim()) {
      alert("Event name and client are required");
      return;
    }
    const id = `EVT-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const event: EventRec = {
      id,
      name: form.name.trim(),
      client: form.client.trim(),
      date: form.date,
      venue: form.venue,
      type: form.type,
      category: form.category,
      status: "Draft",
      driversPax: 0,
      securityPax: 0,
      tableCount: Math.ceil(form.pax / 10),
      ledger: { labor: 15, logistics: 8, wastage: 6, sellingPricePerPax: 0 },
      counterSetup: [],
      sessions: [
        {
          id: `sess-1-${Date.now()}`,
          name: form.type === "Reception" || form.type === "Sangeet" ? "Dinner" : "Lunch",
          pax: form.pax,
          startTime: form.type === "Reception" || form.type === "Sangeet" ? "20:00" : "13:00",
          endTime: form.type === "Reception" || form.type === "Sangeet" ? "23:00" : "16:00",
          selectedDishCodes: [],
          consumptionFactors: {},
        },
      ],
      wastageLog: { locked: false, entries: [] },
      stockStatus: {},
    };
    onCreate(event);
  }

  return (
    <form onSubmit={submit} className="max-w-3xl space-y-6">
      <div className="bg-card border border-border rounded-xl card-lift p-6 space-y-5">
        <h3 className="text-sm font-bold text-foreground">Event Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Event Name">
            <input
              required
              type="text"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="Mrs. Shailaja Reddy — Sangeet"
              className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            />
          </Field>
          <Field label="Client Name">
            <input
              required
              type="text"
              value={form.client}
              onChange={(e) => update("client", e.target.value)}
              placeholder="Shailaja Reddy"
              className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            />
          </Field>
          <Field label="Date">
            <input
              required
              type="date"
              value={form.date}
              onChange={(e) => update("date", e.target.value)}
              className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            />
          </Field>
          <Field label="Venue">
            <input
              type="text"
              value={form.venue}
              onChange={(e) => update("venue", e.target.value)}
              placeholder="Momentous Convention, Hyderabad"
              className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            />
          </Field>
          <Field label="Event Type">
            <select
              value={form.type}
              onChange={(e) => update("type", e.target.value)}
              className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand cursor-pointer"
            >
              {["Wedding", "Sangeet", "Reception", "Engagement", "Ceremony", "Corporate", "Conference", "BirthdayParty", "Social", "Other"].map(
                (t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ),
              )}
            </select>
          </Field>
          <Field label="Category">
            <select
              value={form.category}
              onChange={(e) => update("category", e.target.value as EventCategory)}
              className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand cursor-pointer"
            >
              <option value="Standard">Standard</option>
              <option value="Premium">Premium</option>
              <option value="Ultra Premium">Ultra Premium</option>
            </select>
          </Field>
          <Field label="Pax (Headcount)">
            <input
              required
              type="number"
              min={1}
              value={form.pax}
              onChange={(e) => update("pax", Math.max(1, Number(e.target.value) || 1))}
              className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
            />
          </Field>
        </div>
      </div>
      <div className="flex items-center justify-end gap-3">
        <p className="text-xs text-muted-foreground mr-auto">
          You can add more sessions, refine costs, and import the menu PDF on the next screen.
        </p>
        <button
          type="submit"
          className="inline-flex items-center gap-2 bg-brand text-white hover:bg-brand-dark transition-colors px-5 py-2.5 rounded-lg shadow-md shadow-brand/20 text-sm font-semibold cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Create &amp; Continue
        </button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-medium mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}
