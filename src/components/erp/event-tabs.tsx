"use client";

import { useState } from "react";
import {
  DollarSign,
  ChefHat,
  Package,
  Scale,
  Utensils,
  LayoutGrid,
  Truck,
  TrendingUp,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ComputedEvent, EventRec } from "@/lib/erp-types";
import type { Department } from "@/lib/types";
import { SalesTab } from "@/components/erp/tabs/sales-tab";
import { ProductionTab } from "@/components/erp/tabs/production-tab";
import { StoresTab } from "@/components/erp/tabs/stores-tab";
import { PlaceholderTab } from "@/components/erp/tabs/placeholder-tab";

interface TabDef {
  id: string;
  label: string;
  icon: LucideIcon;
  visibleTo: Department[] | "all";
}

const TABS: TabDef[] = [
  { id: "sales", label: "Sales", icon: DollarSign, visibleTo: "all" },
  { id: "prod", label: "Production", icon: ChefHat, visibleTo: "all" },
  { id: "stores", label: "Stores", icon: Package, visibleTo: "all" },
  { id: "wastage", label: "Wastage", icon: Scale, visibleTo: "all" },
  { id: "service", label: "Service", icon: Utensils, visibleTo: "all" },
  { id: "masking", label: "Masking & Counters", icon: LayoutGrid, visibleTo: "all" },
  { id: "logistics", label: "Logistics", icon: Truck, visibleTo: "all" },
  { id: "mgmt", label: "Management", icon: TrendingUp, visibleTo: "all" },
];

interface Props {
  event: EventRec;
  computed: ComputedEvent;
  userDepartment: Department;
  onUpdate: (patch: (e: EventRec) => EventRec) => void;
}

export function EventTabs({ event, computed, userDepartment, onUpdate }: Props) {
  const visibleTabs = TABS.filter((t) => t.visibleTo === "all" || t.visibleTo.includes(userDepartment));
  const [activeId, setActiveId] = useState(visibleTabs[0]?.id ?? "sales");

  return (
    <>
      <div className="border-b border-border bg-card">
        <div className="max-w-[1400px] mx-auto px-6 flex gap-1 overflow-x-auto">
          {visibleTabs.map((t) => {
            const Icon = t.icon;
            const on = activeId === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveId(t.id)}
                className={`relative inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  on ? "text-brand" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" /> {t.label}
                {on && (
                  <span className="absolute left-3 right-3 -bottom-px h-[3px] rounded-t bg-brand" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <main className="flex-1 max-w-[1400px] mx-auto w-full px-6 py-8">
        {activeId === "sales" && <SalesTab event={event} computed={computed} onUpdate={onUpdate} />}
        {activeId === "prod" && <ProductionTab event={event} computed={computed} onUpdate={onUpdate} />}
        {activeId === "stores" && <StoresTab event={event} computed={computed} onUpdate={onUpdate} />}
        {activeId === "wastage" && <PlaceholderTab title="Wastage" />}
        {activeId === "service" && <PlaceholderTab title="Service" />}
        {activeId === "masking" && <PlaceholderTab title="Masking & Counters" />}
        {activeId === "logistics" && <PlaceholderTab title="Logistics" />}
        {activeId === "mgmt" && <PlaceholderTab title="Management" />}
      </main>
    </>
  );
}
