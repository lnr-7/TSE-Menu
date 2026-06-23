"use client";

import { useState } from "react";
import { ArrowLeft, Upload, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Props {
  onCancel: () => void;
  onCreated: (eventId: string) => void;
}

const EVENT_TYPES = ["Dinner", "Lunch", "Breakfast", "Cocktail Dinner", "High Tea", "Reception"];
const CLASSES = ["Home Party", "Convention", "Wedding", "Corporate", "Birthday", "Engagement"];

export function SalesNewEvent({ onCancel, onCreated }: Props) {
  const [clientName, setClientName] = useState("");
  const [pax, setPax] = useState("100");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [venue, setVenue] = useState("");
  const [klass, setKlass] = useState(CLASSES[0]);
  const [time, setTime] = useState("12:00");
  const [eventType, setEventType] = useState(EVENT_TYPES[0]);
  const [community, setCommunity] = useState("");
  const [notes, setNotes] = useState("");
  const [pdfName, setPdfName] = useState<string | null>(null);

  function handleNext() {
    // Stub: in production, persist to Supabase, get back id. Using draft id for now.
    const id = `draft-${Date.now()}`;
    onCreated(id);
  }

  function handlePdfDrop(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) setPdfName(file.name);
  }

  const canProceed = clientName.trim() && pax && venue.trim();

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <button
        onClick={onCancel}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <header>
        <h1 className="font-heading italic text-4xl text-foreground leading-tight">
          New Event
        </h1>
        <p className="text-sm text-muted-foreground mt-2">
          Drop the event PDF below to auto-fill or enter manually
        </p>
      </header>

      <label
        htmlFor="event-pdf"
        className="block bg-card border-2 border-dashed border-brand/40 rounded-2xl p-8 text-center hover:bg-brand/5 transition-colors cursor-pointer"
      >
        <input id="event-pdf" type="file" accept="application/pdf" className="hidden" onChange={handlePdfDrop} />
        <Upload className="h-7 w-7 mx-auto text-brand mb-3" />
        <div className="font-heading italic text-lg text-foreground">
          {pdfName ?? "Drop event PDF here"}
        </div>
        <div className="text-xs text-muted-foreground mt-1.5 tracking-wide">
          {pdfName ? "Click again to replace" : "or click to browse · stored on Supabase"}
        </div>
      </label>

      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <Field label="Client Name *" className="md:col-span-3">
            <Input value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="e.g. Mr. Vd Reddy Garu" />
          </Field>
          <Field label="Pax *">
            <Input type="number" value={pax} onChange={(e) => setPax(e.target.value)} className="text-base font-bold" />
          </Field>
          <Field label="Date *" className="md:col-span-2">
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <Field label="Venue *" className="md:col-span-3">
            <Input value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="e.g. Isthana Villas-Kokapet" />
          </Field>
          <Field label="Class *">
            <Select value={klass} onChange={setKlass} options={CLASSES} />
          </Field>
          <Field label="Time *" className="md:col-span-2">
            <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </Field>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Event Type *">
            <Select value={eventType} onChange={setEventType} options={EVENT_TYPES} />
          </Field>
          <Field label="Community *">
            <Input value={community} onChange={(e) => setCommunity(e.target.value)} placeholder="Select..." />
          </Field>
          <Field label="Weather (auto)">
            <div className="flex gap-2">
              <Input placeholder="Click →" readOnly />
              <button className="px-3 rounded-md border border-border bg-card hover:bg-muted text-sm transition cursor-pointer">
                <Sparkles className="h-4 w-4 text-brand" />
              </button>
            </div>
          </Field>
        </div>

        <Field label="Notes">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand resize-none"
          />
        </Field>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          onClick={onCancel}
          className="px-5 py-2.5 rounded-lg border border-border bg-card hover:bg-muted text-sm font-medium transition-colors cursor-pointer"
        >
          Cancel
        </button>
        <button
          onClick={handleNext}
          disabled={!canProceed}
          className="px-5 py-2.5 rounded-lg bg-brand text-white hover:bg-brand-dark disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold shadow-md shadow-brand/20 transition-colors cursor-pointer"
        >
          Next: Build Menu →
        </button>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`bg-card border border-border rounded-lg p-3.5 ${className}`}>
      <Label className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground mb-2 block">
        {label}
      </Label>
      {children}
    </div>
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand cursor-pointer"
    >
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}
