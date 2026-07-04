"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Users,
  Package,
  ChefHat,
  Layers,
  Loader2,
  CloudOff,
  Calendar,
  MapPin,
  Ruler,
  Sparkles,
  UtensilsCrossed,
  Table2,
  Boxes,
} from "lucide-react";
import type { EventRec } from "@/lib/erp-types";
import type { StaffUser } from "@/lib/types";
import { supabase } from "@/lib/supabase";
import { computeEvent } from "@/lib/compute";
import { AppHeader } from "@/components/erp/app-shell";
import { Kpi } from "@/components/erp/dashboards/kpi";
import { HamburgerButton, SideDrawer } from "@/components/erp/side-drawer";
import SpotlightCard from "@/components/ui/effects/spotlight-card";

interface ServiceRequirements {
  eventId: string;
  eventName: string;
  eventCode: string;
  client: string;
  date: string | null;
  venue: string | null;
  isCocktail: boolean;
  pax: number;
  buffetCount: number;
  tablesNeeded: number;
  liveStationTables: number;
  clearingTables: number;
  maskingAreaSqft: number;
  maskingCostMin: number;
  maskingCostMax: number;
  maskingPrintsNeeded: number;
  chefCount: number;
  dishCount: number;
  serverCount: number;
  sheetLengthFt: number;
  driverCounterFt: number;
  status: string;
}

const MASKING_PRINT_MIN_USES = 4;
const MASKING_PRINT_MAX_USES = 10;

function calculateServiceRequirements(event: EventRec): ServiceRequirements {
  const c = computeEvent(event);
  const pax = c.totalPax;

  const isCocktail = (event.type || "").toLowerCase().includes("cocktail");
  const paxPerBuffet = isCocktail ? 800 : 450;
  const buffetCount = Math.max(1, Math.ceil(pax / paxPerBuffet));

  // Core buffet line: chaat/dishes units, 2 tables per 5 dish units
  const dishCount = pax > 300 ? 8 : 6;
  const coreTables = Math.ceil((dishCount / 5) * 2) * buffetCount;

  // Live stations: veg + non-veg plate/salad/soup counters, 6-12 ft each = 1-2 tables
  const liveStationTables = buffetCount * 2;

  // Dessert (1 table) + ice cream (1 table) per buffet
  const dessertTables = buffetCount * 2;

  // Clearing stations: 2-4 tables per buffet
  const clearingTables = buffetCount * 3;

  const tablesNeeded = coreTables + liveStationTables + dessertTables + clearingTables;

  // Masking: 6ft x 2.5ft table footprint
  const tableArea = (6 * 2.5);
  const maskingAreaSqft = parseFloat((tableArea * tablesNeeded).toFixed(1));
  const maskingCostMin = parseFloat((maskingAreaSqft * 10).toFixed(0));
  const maskingCostMax = parseFloat((maskingAreaSqft * 12).toFixed(0));
  const maskingPrintsNeeded = Math.ceil(buffetCount / MASKING_PRINT_MIN_USES);

  const chefCount = 2 + buffetCount + (isCocktail ? 1 : 0);
  const serverCount = dishCount * buffetCount + buffetCount * 2;

  const sheetLengthFt = Math.max(280, 60 * buffetCount);
  const driverCounterFt = 24;

  return {
    eventId: event.id,
    eventName: event.name,
    eventCode: event.id,
    client: event.client || "—",
    date: event.date || null,
    venue: event.venue || null,
    isCocktail,
    pax,
    buffetCount,
    tablesNeeded,
    liveStationTables,
    clearingTables,
    maskingAreaSqft,
    maskingCostMin,
    maskingCostMax,
    maskingPrintsNeeded,
    chefCount,
    dishCount,
    serverCount,
    sheetLengthFt,
    driverCounterFt,
    status: event.status || "Draft",
  };
}

function suggestionsFor(req: ServiceRequirements): string[] {
  const tips: string[] = [];
  if (req.buffetCount >= MASKING_PRINT_MIN_USES) {
    tips.push(
      `${req.maskingPrintsNeeded} masking print${req.maskingPrintsNeeded > 1 ? "s" : ""} can cover this event — each print reuses across 4–10 events, so confirm stock before ordering new ones.`
    );
  }
  if (req.pax > 600 && !req.isCocktail) {
    tips.push("High pax for a standard layout — consider splitting into a second buffet line to reduce queue crowding.");
  }
  if (req.isCocktail) {
    tips.push("Cocktail format assumed: ~50% guests at cocktail area, ~50% at buffet. Confirm split with sales before finalizing pax-per-buffet.");
  }
  if (req.sheetLengthFt > 280) {
    tips.push(`Sheet requirement (${req.sheetLengthFt} ft) exceeds the 280 ft baseline — extra buffet lines need additional plastic sheet stock.`);
  }
  tips.push(`Driver's food counter reserved: ${req.driverCounterFt} ft, separate from guest buffet lines.`);
  return tips;
}

export function ServicesDashboard({ user }: { user: StaffUser }) {
  const [requirements, setRequirements] = useState<ServiceRequirements[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statsOpen, setStatsOpen] = useState(false);
  const [selected, setSelected] = useState<ServiceRequirements | null>(null);

  useEffect(() => {
    async function loadServiceRequirements() {
      setError(null);
      try {
        const { data, error: qErr } = await supabase
          .from("events")
          .select(
            "event_id, event_code, event_name, event_client_name, event_date, event_time, event_venue_name, event_type, event_guaranteed_pax, event_status, event_client_data"
          )
          .in("event_status", ["Released To Operations", "Production Started", "Completed"])
          .not("event_client_data", "is", null)
          .order("event_date", { ascending: false, nullsFirst: false });

        if (qErr) throw qErr;

        const reqs = (data ?? [])
          .map((row) => {
            try {
              const eventData = row.event_client_data as EventRec;
              return calculateServiceRequirements(eventData);
            } catch {
              return null;
            }
          })
          .filter((r): r is ServiceRequirements => r !== null);

        setRequirements(reqs);
      } catch (err) {
        console.error("[services-dashboard] load error:", err);
        setError("Could not reach Supabase");
      } finally {
        setLoading(false);
      }
    }

    loadServiceRequirements();
  }, []);

  const stats = useMemo(() => {
    const totalPax = requirements.reduce((s, r) => s + r.pax, 0);
    const totalBuffets = requirements.reduce((s, r) => s + r.buffetCount, 0);
    const totalMaskingCost = requirements.reduce((s, r) => s + r.maskingCostMax, 0);
    const totalSheets = requirements.reduce((s, r) => s + r.sheetLengthFt, 0);
    const totalChefs = requirements.reduce((s, r) => s + r.chefCount, 0);
    const totalTables = requirements.reduce((s, r) => s + r.tablesNeeded, 0);
    return { totalPax, totalBuffets, totalMaskingCost, totalSheets, totalChefs, totalTables };
  }, [requirements]);

  return (
    <>
      <AppHeader
        title="Services"
        subtitle={user.full_name}
        right={
          <div className="flex items-center gap-2">
            <HamburgerButton onClick={() => setStatsOpen(true)} label="Open stats" />
          </div>
        }
      />

      <main className="flex-1 px-7 py-7 overflow-x-hidden">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-7 stagger-children">
          <Kpi label="Total Guests" value={stats.totalPax.toLocaleString()} icon={Users} tone="brand" />
          <Kpi label="Buffets Needed" value={String(stats.totalBuffets)} icon={Package} tone="green" />
          <Kpi
            label="Masking Cost"
            value={`₹${stats.totalMaskingCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            icon={Ruler}
            tone="amber"
          />
          <Kpi label="Sheet Length" value={`${stats.totalSheets.toLocaleString()} ft`} icon={Layers} />
        </div>

        {error && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg px-4 py-2.5 text-xs text-amber-700 dark:text-amber-300 inline-flex items-center gap-2 mb-4">
            <CloudOff className="h-3.5 w-3.5" />
            <span>{error} · showing cached data.</span>
          </div>
        )}

        {loading ? (
          <div className="bg-card border border-border rounded-2xl px-6 py-20 text-center card-lift animate-fade-in">
            <Loader2 className="h-6 w-6 text-brand animate-spin mx-auto mb-4" />
            <p className="text-sm text-muted-foreground font-medium">Loading service requirements…</p>
          </div>
        ) : requirements.length === 0 ? (
          <div className="bg-card border border-dashed border-border rounded-2xl px-6 py-20 text-center animate-fade-in-up">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-brand/10 ring-1 ring-brand/15 grid place-items-center mb-5">
              <UtensilsCrossed className="h-6 w-6 text-brand" />
            </div>
            <h3 className="font-heading font-bold text-xl text-foreground">No events requiring service setup</h3>
            <p className="text-sm text-muted-foreground mt-2 max-w-sm mx-auto leading-relaxed">
              Once Sales confirms an event, its buffet, masking, and staffing requirements appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
            {requirements.map((req) => (
              <SpotlightCard
                key={req.eventId}
                onClick={() => setSelected(req)}
                spotlightColor="rgba(142, 68, 173, 0.20)"
                className="text-left bg-card border border-border rounded-xl p-4 hover:border-[#8E44AD]/60 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#8E44AD]/10 transition-all duration-300 cursor-pointer card-lift group"
              >
                <span className="absolute top-0 left-0 right-0 h-[2.5px] z-[2] bg-gradient-to-r from-transparent via-[#8E44AD] to-transparent opacity-0 group-hover:opacity-70 transition-opacity duration-300" />
                <div className="min-w-0 pr-4">
                  <div className="font-bold text-foreground leading-tight truncate group-hover:text-[#8E44AD] transition-colors duration-200">
                    {req.eventName}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5 truncate">{req.client}</div>
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1.5 mt-3 text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3 opacity-60" /> {req.date || "—"}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3 w-3 opacity-60" /> {req.pax}
                  </span>
                  <span className="inline-flex items-center gap-1 truncate min-w-0">
                    <MapPin className="h-3 w-3 flex-shrink-0 opacity-60" /> {(req.venue ?? "—").slice(0, 22)}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-border/60">
                  <div>
                    <div className="text-[9px] uppercase tracking-wide text-muted-foreground font-bold">Buffets</div>
                    <div className="font-mono font-bold text-sm text-foreground">{req.buffetCount}</div>
                  </div>
                  <div>
                    <div className="text-[9px] uppercase tracking-wide text-muted-foreground font-bold">Chefs</div>
                    <div className="font-mono font-bold text-sm text-foreground">{req.chefCount}</div>
                  </div>
                  <div>
                    <div className="text-[9px] uppercase tracking-wide text-muted-foreground font-bold">Masking</div>
                    <div className="font-mono font-bold text-sm text-[#8E44AD]">{req.maskingAreaSqft} ft²</div>
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        )}
      </main>

      {/* Stats drawer */}
      <SideDrawer open={statsOpen} onClose={() => setStatsOpen(false)} title="Service Overview">
        <div className="flex flex-col gap-3">
          <Kpi label="Total Guests" value={stats.totalPax.toLocaleString()} icon={Users} tone="brand" />
          <Kpi label="Buffets" value={String(stats.totalBuffets)} icon={Package} tone="green" />
          <Kpi label="Tables" value={String(stats.totalTables)} icon={Table2} />
          <Kpi label="Chefs & Staff" value={String(stats.totalChefs)} icon={ChefHat} tone="amber" />
          <Kpi
            label="Masking Cost"
            value={`₹${stats.totalMaskingCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
            icon={Ruler}
          />
          <Kpi label="Sheet Length" value={`${stats.totalSheets.toLocaleString()} ft`} icon={Layers} />
        </div>
      </SideDrawer>

      {/* Event detail — page-in-page */}
      <SideDrawer
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.eventName ?? "Event"}
        width={420}
      >
        {selected && (
          <div className="flex flex-col gap-5">
            <div>
              <div className="text-xs text-muted-foreground">{selected.client}</div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1.5 text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3 w-3 opacity-60" /> {selected.date || "—"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3 opacity-60" /> {selected.venue || "—"}
                </span>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2.5">
                <span className="w-1 h-4 rounded-full bg-[#8E44AD]" />
                <h4 className="text-xs uppercase tracking-[0.15em] font-bold text-foreground">Buffet Setup</h4>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <StatRow label="Guests" value={String(selected.pax)} />
                <StatRow label="Format" value={selected.isCocktail ? "Cocktail" : "Standard"} />
                <StatRow label="Buffet lines" value={String(selected.buffetCount)} />
                <StatRow label="Total tables" value={String(selected.tablesNeeded)} />
                <StatRow label="Live station tables" value={String(selected.liveStationTables)} />
                <StatRow label="Clearing tables" value={String(selected.clearingTables)} />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2.5">
                <span className="w-1 h-4 rounded-full bg-emerald-500" />
                <h4 className="text-xs uppercase tracking-[0.15em] font-bold text-foreground">Chef & Dishes</h4>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <StatRow label="Chefs required" value={String(selected.chefCount)} />
                <StatRow label="Dish stations" value={String(selected.dishCount)} />
                <StatRow label="Servers required" value={String(selected.serverCount)} />
                <StatRow label="Driver counter" value={`${selected.driverCounterFt} ft`} />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2.5">
                <span className="w-1 h-4 rounded-full bg-amber-500" />
                <h4 className="text-xs uppercase tracking-[0.15em] font-bold text-foreground">Masking & Sheets</h4>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <StatRow label="Masking area" value={`${selected.maskingAreaSqft} ft²`} />
                <StatRow
                  label="Masking cost"
                  value={`₹${selected.maskingCostMin.toLocaleString()}–₹${selected.maskingCostMax.toLocaleString()}`}
                />
                <StatRow label="Prints needed" value={String(selected.maskingPrintsNeeded)} />
                <StatRow label="Plastic sheet" value={`${selected.sheetLengthFt} ft`} />
              </div>
            </div>

            <div className="bg-[#8E44AD]/8 border border-[#8E44AD]/20 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2.5">
                <Sparkles className="h-3.5 w-3.5 text-[#8E44AD]" />
                <h4 className="text-xs uppercase tracking-[0.15em] font-bold text-[#8E44AD]">Smart Suggestions</h4>
              </div>
              <ul className="space-y-2">
                {suggestionsFor(selected).map((tip, i) => (
                  <li key={i} className="text-xs text-foreground/75 leading-relaxed flex gap-2">
                    <Boxes className="h-3.5 w-3.5 shrink-0 mt-0.5 opacity-50" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </SideDrawer>
    </>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-secondary border border-border/70 rounded-lg px-3 py-2 hover:border-[#8E44AD]/40 transition-colors duration-200">
      <div className="text-[9px] uppercase tracking-wide text-foreground/50 font-bold">{label}</div>
      <div className="font-mono font-bold text-sm text-foreground mt-0.5">{value}</div>
    </div>
  );
}
