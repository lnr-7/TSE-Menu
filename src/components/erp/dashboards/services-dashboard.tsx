"use client";

import { useEffect, useState } from "react";
import { Users, Package, ChefHat, Zap } from "lucide-react";
import type { EventRec } from "@/lib/erp-types";
import type { StaffUser } from "@/lib/types";
import { supabase } from "@/lib/supabase";
import { computeEvent } from "@/lib/compute";
import { AppHeader } from "@/components/erp/app-shell";

interface ServiceRequirements {
  eventId: string;
  eventName: string;
  eventCode: string;
  pax: number;
  buffetCount: number;
  tablesNeeded: number;
  maskingAreaSqft: number;
  maskingCostMin: number;
  maskingCostMax: number;
  chefCount: number;
  dishCount: number;
  sheetLengthFt: number;
  status: string;
}

function calculateServiceRequirements(event: EventRec): ServiceRequirements {
  const c = computeEvent(event);
  const pax = c.totalPax;

  const isStandard = !event.type?.toLowerCase().includes("cocktail");
  const paxPerBuffet = isStandard ? 450 : 800;
  const buffetCount = Math.ceil(pax / paxPerBuffet);

  const tablesPerBuffet = 8;
  const tablesNeeded = buffetCount * tablesPerBuffet;

  const tableArea = (6 * 2.5) / 144;
  const maskingAreaSqft = tableArea * tablesNeeded;
  const maskingCostMin = maskingAreaSqft * 10;
  const maskingCostMax = maskingAreaSqft * 12;

  const chefCount = 2 + buffetCount;
  const dishCount = pax > 300 ? 8 : 6;

  const sheetLengthFt = Math.max(280, 60 * buffetCount);

  return {
    eventId: event.id,
    eventName: event.name,
    eventCode: event.id,
    pax,
    buffetCount,
    tablesNeeded,
    maskingAreaSqft: parseFloat(maskingAreaSqft.toFixed(2)),
    maskingCostMin: parseFloat(maskingCostMin.toFixed(2)),
    maskingCostMax: parseFloat(maskingCostMax.toFixed(2)),
    chefCount,
    dishCount,
    sheetLengthFt,
    status: event.status || "Draft",
  };
}

export function ServicesDashboard({ user }: { user: StaffUser }) {
  const [requirements, setRequirements] = useState<ServiceRequirements[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadServiceRequirements() {
      try {
        const { data, error } = await supabase
          .from("events")
          .select(
            "event_id, event_code, event_name, event_client_name, event_date, event_time, event_venue_name, event_type, event_guaranteed_pax, event_status, event_client_data"
          )
          .in("event_status", ["Released To Operations", "Production Started", "Completed"])
          .not("event_client_data", "is", null)
          .order("event_date", { ascending: false, nullsFirst: false });

        if (error) throw error;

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
      } finally {
        setLoading(false);
      }
    }

    loadServiceRequirements();
  }, []);

  const totalPax = requirements.reduce((sum, r) => sum + r.pax, 0);
  const totalBuffets = requirements.reduce((sum, r) => sum + r.buffetCount, 0);
  const totalMaskingCost = requirements.reduce((sum, r) => sum + r.maskingCostMax, 0);
  const totalSheets = requirements.reduce((sum, r) => sum + r.sheetLengthFt, 0);

  return (
    <>
      <AppHeader title="Services" subtitle={user.full_name} right={null} />

      <main className="flex-1 px-7 py-7 overflow-x-hidden">
        <div className="grid grid-cols-4 gap-4 mb-8">
          <div className="bg-card/60 backdrop-blur-sm border border-foreground/10 rounded-lg p-4 card-lift">
            <div className="flex items-center gap-3 mb-2">
              <Users className="h-5 w-5 text-brand" />
              <span className="text-sm text-foreground/60">Total Guests</span>
            </div>
            <p className="text-2xl font-bold">{totalPax.toLocaleString()}</p>
          </div>

          <div className="bg-card/60 backdrop-blur-sm border border-foreground/10 rounded-lg p-4 card-lift">
            <div className="flex items-center gap-3 mb-2">
              <Package className="h-5 w-5 text-emerald-500" />
              <span className="text-sm text-foreground/60">Buffets Needed</span>
            </div>
            <p className="text-2xl font-bold">{totalBuffets}</p>
          </div>

          <div className="bg-card/60 backdrop-blur-sm border border-foreground/10 rounded-lg p-4 card-lift">
            <div className="flex items-center gap-3 mb-2">
              <Zap className="h-5 w-5 text-amber-500" />
              <span className="text-sm text-foreground/60">Masking Cost</span>
            </div>
            <p className="text-2xl font-bold">₹{totalMaskingCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
          </div>

          <div className="bg-card/60 backdrop-blur-sm border border-foreground/10 rounded-lg p-4 card-lift">
            <div className="flex items-center gap-3 mb-2">
              <ChefHat className="h-5 w-5 text-orange-500" />
              <span className="text-sm text-foreground/60">Sheet Length</span>
            </div>
            <p className="text-2xl font-bold">{totalSheets.toLocaleString()} ft</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-8 text-foreground/60">Loading service requirements...</div>
        ) : requirements.length === 0 ? (
          <div className="text-center py-8 text-foreground/60">No events requiring service setup</div>
        ) : (
          <div className="space-y-4">
            <div className="bg-card/60 backdrop-blur-sm border border-foreground/10 rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="border-b border-foreground/10 bg-foreground/3">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Event</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold">Pax</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold">Buffets</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold">Tables</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold">Masking (sq ft)</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold">Cost (₹)</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold">Chefs</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold">Dishes</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold">Sheets (ft)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-foreground/5">
                  {requirements.map((req) => (
                    <tr key={req.eventId} className="hover:bg-foreground/3 transition-colors">
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-medium text-sm">{req.eventName}</p>
                          <p className="text-xs text-foreground/60">{req.eventCode}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right text-sm">{req.pax}</td>
                      <td className="px-4 py-3 text-right text-sm font-medium">{req.buffetCount}</td>
                      <td className="px-4 py-3 text-right text-sm">{req.tablesNeeded}</td>
                      <td className="px-4 py-3 text-right text-sm">{req.maskingAreaSqft}</td>
                      <td className="px-4 py-3 text-right text-sm">
                        ₹{req.maskingCostMin.toLocaleString(undefined, { maximumFractionDigits: 0 })} – ₹
                        {req.maskingCostMax.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </td>
                      <td className="px-4 py-3 text-right text-sm">{req.chefCount}</td>
                      <td className="px-4 py-3 text-right text-sm">{req.dishCount}</td>
                      <td className="px-4 py-3 text-right text-sm">{req.sheetLengthFt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
