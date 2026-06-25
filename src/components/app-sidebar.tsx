"use client";

import { Home, Trash2, Package, Plus, Truck, BookOpen, Inbox, FileText } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Department } from "@/lib/types";

interface SidebarLink {
  label: string;
  icon: LucideIcon;
  hash: string;
}

const LINKS_BY_DEPT: Record<Department, SidebarLink[]> = {
  sales: [
    { label: "Dashboard", icon: Home, hash: "" },
    { label: "New Event", icon: Plus, hash: "#new" },
  ],
  kitchen_production: [
    { label: "Dashboard", icon: Home, hash: "" },
    { label: "Wastage Entry", icon: Trash2, hash: "#wastage" },
    { label: "Recipes", icon: BookOpen, hash: "#recipes" },
    { label: "Request Stock", icon: Truck, hash: "#request-stock" },
  ],
  stores: [
    { label: "Dashboard", icon: Home, hash: "" },
    { label: "Material Requests", icon: Inbox, hash: "#requests" },
    { label: "Stock Inventory", icon: Package, hash: "#inventory" },
    { label: "Purchase Orders", icon: FileText, hash: "#pos" },
  ],
};

export function AppSidebar({ department }: { department: Department }) {
  const links = LINKS_BY_DEPT[department] ?? [];

  function go(hash: string) {
    if (typeof window === "undefined") return;
    const url = window.location.pathname + hash;
    window.history.replaceState(null, "", url);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }

  return (
    <aside
      className="group hidden md:flex md:fixed md:top-0 md:bottom-0 md:left-0 md:z-40 w-16 hover:w-56 flex-col
                 bg-card border-r border-border shadow-sm hover:shadow-xl
                 transition-[width,box-shadow] duration-300 ease-in-out overflow-hidden"
    >
      <div className="h-16 flex items-center justify-center border-b border-border flex-shrink-0">
        <div className="w-9 h-9 rounded-lg bg-brand/10 ring-1 ring-brand/20 flex items-center justify-center">
          <span className="font-heading font-bold text-brand text-base">T</span>
        </div>
      </div>

      <nav className="flex-1 px-2 mt-4 space-y-1">
        {links.map(({ label, icon: Icon, hash }) => (
          <button
            key={label}
            onClick={() => go(hash)}
            className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground/80 hover:text-foreground hover:bg-muted transition whitespace-nowrap cursor-pointer text-left"
          >
            <Icon size={18} className="flex-shrink-0" />
            <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 delay-75">
              {label}
            </span>
          </button>
        ))}
      </nav>

      <div className="p-3 border-t border-border">
        <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
          The Steam Engine
        </div>
      </div>
    </aside>
  );
}
