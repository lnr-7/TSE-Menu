"use client";

import Link from "next/link";
import { Home, Trash2, BookOpen, Truck, ChefHat } from "lucide-react";

const WASTAGE_URL = process.env.NEXT_PUBLIC_WASTAGE_URL ?? "http://localhost:3001";

const links = [
  { href: "#", label: "Dashboard", icon: Home, internal: true },
  { href: "#yield", label: "Yield Estimation", icon: ChefHat, internal: true },
  { href: `${WASTAGE_URL}/dashboard`, label: "Wastage", icon: Trash2, internal: false },
  { href: `${WASTAGE_URL}/master`, label: "Recipes", icon: BookOpen, internal: false },
  { href: "#request-stock", label: "Request Stock", icon: Truck, internal: true },
];

export function AppSidebar() {
  return (
    <aside
      className="group hidden md:flex md:fixed md:top-0 md:bottom-0 md:left-0 md:z-40 w-16 hover:w-56 flex-col
                 bg-card border-r border-border shadow-sm hover:shadow-xl
                 transition-[width,box-shadow] duration-300 ease-in-out overflow-hidden"
    >
      <div className="h-16 flex items-center justify-center border-b border-border flex-shrink-0">
        <div className="w-9 h-9 rounded-lg bg-brand/10 ring-1 ring-brand/20 flex items-center justify-center">
          <span className="font-heading italic text-brand text-base">T</span>
        </div>
      </div>

      <nav className="flex-1 px-2 mt-4 space-y-1">
        {links.map(({ href, label, icon: Icon, internal }) => {
          const cls =
            "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground/80 hover:text-foreground hover:bg-muted transition whitespace-nowrap";
          const content = (
            <>
              <Icon size={18} className="flex-shrink-0" />
              <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 delay-75">
                {label}
              </span>
            </>
          );
          return internal ? (
            <a key={label} href={href} className={cls}>
              {content}
            </a>
          ) : (
            <Link key={label} href={href} target="_blank" rel="noopener" className={cls}>
              {content}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-border">
        <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
          The Steam Engine
        </div>
      </div>
    </aside>
  );
}
