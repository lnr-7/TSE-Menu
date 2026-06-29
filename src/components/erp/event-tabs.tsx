"use client";

import { useEffect, useState } from "react";
import { DollarSign, ChefHat, Package } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ComputedEvent, EventRec } from "@/lib/erp-types";
import type { Department } from "@/lib/types";
import { SalesTab } from "@/components/erp/tabs/sales-tab";
import { ProductionTab } from "@/components/erp/tabs/production-tab";
import { StoresTab } from "@/components/erp/tabs/stores-tab";

interface TabDef {
  id: string;
  label: string;
  icon: LucideIcon;
  visibleTo: Department[] | "all";
}

const TABS: TabDef[] = [
  { id: "sales", label: "Sales", icon: DollarSign, visibleTo: ["sales"] },
  { id: "prod", label: "Production", icon: ChefHat, visibleTo: ["kitchen_production"] },
  { id: "stores", label: "Stores", icon: Package, visibleTo: ["stores"] },
];

interface Props {
  event: EventRec;
  computed: ComputedEvent;
  userDepartment: Department;
  defaultTabId?: string;
  onUpdate: (patch: (e: EventRec) => EventRec) => void;
}

export function EventTabs({ event, computed, userDepartment, defaultTabId, onUpdate }: Props) {
  const visibleTabs = TABS.filter((t) => t.visibleTo === "all" || t.visibleTo.includes(userDepartment));
  const initialId = (() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash.replace("#", "");
      if (hash && visibleTabs.some((t) => t.id === hash)) return hash;
    }
    if (defaultTabId && visibleTabs.some((t) => t.id === defaultTabId)) return defaultTabId;
    return visibleTabs[0]?.id ?? "sales";
  })();
  const [activeId, setActiveId] = useState(initialId);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const newHash = `#${activeId}`;
    if (window.location.hash !== newHash) {
      history.replaceState(null, "", newHash);
    }
  }, [activeId]);

  return (
    <>
      <div className="border-b border-border bg-card/80 backdrop-blur-md">
        <div className="px-7 flex gap-0.5 overflow-x-auto">
          {visibleTabs.map((t) => {
            const Icon = t.icon;
            const on = activeId === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveId(t.id)}
                className={`relative inline-flex items-center gap-2 px-5 py-3.5 text-sm font-bold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                  on ? "text-brand" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className={`h-4 w-4 transition-transform duration-200 ${on ? "scale-110" : ""}`} /> {t.label}
                {on && (
                  <span className="absolute left-4 right-4 -bottom-px h-[3px] rounded-t-full bg-brand shadow-[0_0_8px_rgba(239,151,0,0.4)]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <main className="flex-1 w-full px-7 py-8">
        {visibleTabs.length === 0 && (
          <div className="bg-card border border-dashed border-border rounded-xl px-6 py-12 text-center text-sm text-muted-foreground animate-fade-in">
            No tabs available for your role.
          </div>
        )}
        <div className="animate-fade-in-up">
          {activeId === "sales" && <SalesTab event={event} computed={computed} onUpdate={onUpdate} />}
          {activeId === "prod" && <ProductionTab event={event} computed={computed} onUpdate={onUpdate} />}
          {activeId === "stores" && <StoresTab event={event} computed={computed} onUpdate={onUpdate} />}
        </div>
      </main>
    </>
  );
}
