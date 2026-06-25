"use client";

import { useState, useRef } from "react";
import { ArrowLeft, Upload, FileText, X } from "lucide-react";
import { Input } from "@/components/ui/input";

interface Props {
  onCancel: () => void;
  onCreated: (eventId: string) => void;
}

const EVENT_TYPES = ["Dinner", "Lunch", "Breakfast", "Cocktail Dinner", "High Tea", "Reception"] as const;
type EventType = (typeof EVENT_TYPES)[number];
const CLASSES = ["Home Party", "Convention", "Wedding", "Corporate", "Birthday", "Engagement"] as const;

// 12-hour defaults per event type
const TIME_DEFAULTS: Record<EventType, string> = {
  Breakfast: "08:00 AM",
  Lunch: "12:30 PM",
  "High Tea": "04:00 PM",
  "Cocktail Dinner": "07:00 PM",
  Reception: "07:00 PM",
  Dinner: "07:30 PM",
};

export function SalesNewEvent({ onCancel, onCreated }: Props) {
  const [clientName, setClientName] = useState("");
  const [pax, setPax] = useState("100");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [venue, setVenue] = useState("");
  const [klass, setKlass] = useState<string>(CLASSES[0]);
  const [eventType, setEventType] = useState<EventType>("Dinner");
  const [time, setTime] = useState<string>(TIME_DEFAULTS.Dinner);
  const [timeTouched, setTimeTouched] = useState(false);
  const [community, setCommunity] = useState("");
  const [weather, setWeather] = useState("");
  const [notes, setNotes] = useState("");
  const [pdf, setPdf] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function onEventTypeChange(t: EventType) {
    setEventType(t);
    if (!timeTouched) setTime(TIME_DEFAULTS[t]);
  }

  function onTimeChange(v: string) {
    setTime(v);
    setTimeTouched(true);
  }

  function acceptFile(f: File | undefined) {
    if (!f) return;
    if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
      alert("PDF only");
      return;
    }
    setPdf(f);
  }

  function onDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    acceptFile(e.dataTransfer.files?.[0]);
  }

  function handleNext() {
    const id = `draft-${Date.now()}`;
    onCreated(id);
  }

  const canProceed = clientName.trim() && pax && venue.trim();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <button
        onClick={onCancel}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <header>
        <h1 className="font-heading font-bold text-4xl text-foreground leading-tight">New Event</h1>
        <p className="text-sm text-muted-foreground mt-1.5">
          Drop the event PDF to auto-fill or enter manually
        </p>
      </header>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-lg py-6 px-5 text-center transition-colors cursor-pointer ${
          dragging
            ? "border-brand bg-brand/10"
            : pdf
              ? "border-brand/40 bg-brand/5"
              : "border-border bg-card hover:border-brand/40 hover:bg-brand/5"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          className="hidden"
          onChange={(e) => acceptFile(e.target.files?.[0] ?? undefined)}
        />
        {pdf ? (
          <div className="flex items-center justify-center gap-3 text-sm">
            <FileText className="h-5 w-5 text-brand" />
            <span className="font-medium text-foreground">{pdf.name}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setPdf(null);
              }}
              className="p-1 rounded hover:bg-muted text-muted-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <>
            <Upload className="h-5 w-5 mx-auto text-brand mb-1.5" />
            <div className="text-sm font-medium text-foreground">Drop event PDF here</div>
            <div className="text-xs text-muted-foreground mt-0.5">
              or click to browse · stored on Supabase
            </div>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
        <Field label="Client Name *" className="md:col-span-3">
          <Input value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="e.g. Mr. Vd Reddy Garu" className="h-9" />
        </Field>
        <Field label="Pax *">
          <Input type="number" value={pax} onChange={(e) => setPax(e.target.value)} className="h-9 font-mono" />
        </Field>
        <Field label="Date *" className="md:col-span-2">
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-9" />
        </Field>

        <Field label="Venue *" className="md:col-span-3">
          <Input value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="e.g. Isthana Villas-Kokapet" className="h-9" />
        </Field>
        <Field label="Class *">
          <Select value={klass} onChange={setKlass} options={[...CLASSES]} />
        </Field>
        <Field label="Event Type *" className="md:col-span-2">
          <Select value={eventType} onChange={(v) => onEventTypeChange(v as EventType)} options={[...EVENT_TYPES]} />
        </Field>

        <Field label="Time *">
          <Input
            value={time}
            onChange={(e) => onTimeChange(e.target.value)}
            placeholder="07:30 PM"
            className="h-9 font-mono"
          />
        </Field>
        <Field label="Community" className="md:col-span-2">
          <Input
            value={community}
            onChange={(e) => setCommunity(e.target.value)}
            placeholder="e.g. Telugu Wedding"
            className="h-9"
          />
        </Field>
        <Field label="Weather" className="md:col-span-3">
          <Input
            value={weather}
            onChange={(e) => setWeather(e.target.value)}
            placeholder="e.g. Sunny 32°C — manual for now"
            className="h-9"
          />
        </Field>
      </div>

      <Field label="Notes">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand resize-none"
        />
      </Field>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          onClick={onCancel}
          className="px-4 py-2 rounded-md border border-border bg-card hover:bg-muted text-sm font-medium transition-colors cursor-pointer"
        >
          Cancel
        </button>
        <button
          onClick={handleNext}
          disabled={!canProceed}
          className="px-5 py-2 rounded-md bg-brand text-white hover:bg-brand-dark disabled:opacity-40 disabled:cursor-not-allowed text-sm font-semibold shadow-md shadow-brand/20 transition-colors cursor-pointer"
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
    <div className={className}>
      <div className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground mb-1.5 font-medium">
        {label}
      </div>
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
      className="h-9 w-full rounded-md border border-input bg-card px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand cursor-pointer"
    >
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}
