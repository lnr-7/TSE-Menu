"use client";

import { useState } from "react";
import { Plus, Trash2, Send } from "lucide-react";
import { Input } from "@/components/ui/input";

interface LineItem {
  id: number;
  item: string;
  qty: string;
  uom: string;
  note: string;
}

export function KitchenRequestStock() {
  const [eventRef, setEventRef] = useState("");
  const [priority, setPriority] = useState<"normal" | "urgent">("normal");
  const [lines, setLines] = useState<LineItem[]>([
    { id: 1, item: "", qty: "", uom: "kg", note: "" },
  ]);

  function addLine() {
    setLines((l) => [...l, { id: Date.now(), item: "", qty: "", uom: "kg", note: "" }]);
  }
  function removeLine(id: number) {
    setLines((l) => (l.length > 1 ? l.filter((x) => x.id !== id) : l));
  }
  function setField(id: number, field: keyof LineItem, val: string) {
    setLines((l) => l.map((x) => (x.id === id ? { ...x, [field]: val } : x)));
  }

  function submit() {
    const filled = lines.filter((l) => l.item.trim() && l.qty.trim());
    if (filled.length === 0) {
      alert("Add at least one item.");
      return;
    }
    // Stub: in production, insert into stock_requests table + notify Stores
    alert(`${filled.length} item(s) requested. Stores notified.`);
    setLines([{ id: 1, item: "", qty: "", uom: "kg", note: "" }]);
    setEventRef("");
  }

  return (
    <div className="max-w-4xl mx-auto space-y-7">
      <header>
        <h1 className="font-heading font-bold text-4xl text-foreground leading-tight">Request Stock</h1>
        <p className="text-sm text-muted-foreground mt-1.5">
          Send a raw-material requirement to Stores when something is missing for an upcoming event
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <MiniField label="Event Reference">
          <Input
            value={eventRef}
            onChange={(e) => setEventRef(e.target.value)}
            placeholder="e.g. Sharma Wedding 24-Jun"
            className="h-9"
          />
        </MiniField>
        <MiniField label="Priority">
          <div className="inline-flex p-1 rounded-md bg-muted gap-1 w-full">
            {(["normal", "urgent"] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPriority(p)}
                className={`flex-1 px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  priority === p
                    ? p === "urgent"
                      ? "bg-destructive text-white"
                      : "bg-brand text-white"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </MiniField>
      </div>

      <section className="bg-card border border-border rounded-xl card-lift overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 text-muted-foreground text-[10px] uppercase tracking-wider">
            <tr>
              <th className="text-left px-4 py-2.5 font-medium">Item</th>
              <th className="text-center px-3 py-2.5 font-medium w-24">Qty</th>
              <th className="text-center px-3 py-2.5 font-medium w-20">UOM</th>
              <th className="text-left px-4 py-2.5 font-medium">Note</th>
              <th className="w-10"></th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l) => (
              <tr key={l.id} className="border-t border-border">
                <td className="px-4 py-2">
                  <input
                    value={l.item}
                    onChange={(e) => setField(l.id, "item", e.target.value)}
                    placeholder="e.g. Paneer"
                    className="w-full px-2 py-1.5 rounded-md border border-input bg-card focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  />
                </td>
                <td className="px-3 py-2">
                  <input
                    type="number"
                    step="0.5"
                    value={l.qty}
                    onChange={(e) => setField(l.id, "qty", e.target.value)}
                    className="w-full text-center px-2 py-1.5 rounded-md border border-input bg-card focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand font-mono"
                  />
                </td>
                <td className="px-3 py-2">
                  <select
                    value={l.uom}
                    onChange={(e) => setField(l.id, "uom", e.target.value)}
                    className="w-full text-center px-2 py-1.5 rounded-md border border-input bg-card focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand cursor-pointer"
                  >
                    <option>kg</option>
                    <option>g</option>
                    <option>L</option>
                    <option>ml</option>
                    <option>pcs</option>
                  </select>
                </td>
                <td className="px-4 py-2">
                  <input
                    value={l.note}
                    onChange={(e) => setField(l.id, "note", e.target.value)}
                    placeholder="optional"
                    className="w-full px-2 py-1.5 rounded-md border border-input bg-card focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
                  />
                </td>
                <td className="pr-3">
                  <button
                    onClick={() => removeLine(l.id)}
                    className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="border-t border-border p-3">
          <button
            onClick={addLine}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:text-brand-dark transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add Item
          </button>
        </div>
      </section>

      <div className="flex justify-end">
        <button
          onClick={submit}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand text-white hover:bg-brand-dark text-sm font-semibold shadow-md shadow-brand/20 transition-colors cursor-pointer"
        >
          <Send className="h-4 w-4" /> Send to Stores
        </button>
      </div>
    </div>
  );
}

function MiniField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground mb-1.5">
        {label}
      </div>
      {children}
    </div>
  );
}
