"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { LayoutDashboard, CalendarRange, BookOpen, Sun, Moon, LogOut, Settings } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { TseLogo } from "@/components/tse-logo";
import { TseBrandLogo } from "@/components/tse-brand-logo";
import { useTheme } from "@/lib/theme";
import { clearUser } from "@/lib/auth";
import { DEPARTMENT_CONFIG } from "@/lib/types";
import type { StaffUser } from "@/lib/types";

interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  href: string;
  match: (path: string) => boolean;
}

const NAV: NavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    href: "/dashboard",
    match: (p) => p === "/dashboard",
  },
  {
    id: "events",
    label: "All Events",
    icon: CalendarRange,
    href: "/events",
    match: (p) => p === "/events" || p.startsWith("/event/"),
  },
  {
    id: "recipes",
    label: "Recipes",
    icon: BookOpen,
    href: "/recipes",
    match: (p) => p === "/recipes",
  },
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
    href: "/settings",
    match: (p) => p === "/settings",
  },
];

const COLLAPSED_W = 56;
const EXPANDED_W = 200;

export function AppShell({
  user,
  children,
}: {
  user: StaffUser;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { theme, toggle } = useTheme();
  const deptCfg = DEPARTMENT_CONFIG[user.department];
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        className="fixed inset-y-0 left-0 z-40 flex flex-col py-4 border-r overflow-hidden"
        style={{
          width: open ? EXPANDED_W : COLLAPSED_W,
          transition: "width 250ms cubic-bezier(0.4,0,0.2,1)",
          backgroundColor: "var(--header)",
          color: "var(--header-foreground)",
          borderColor: "var(--header-border)",
        }}
      >
        {/* Logo */}
        <button
          onClick={() => router.push("/dashboard")}
          className="cursor-pointer mb-5 hover:opacity-80 transition-opacity flex items-center justify-center shrink-0"
          title="The Steam Engine"
          style={{ height: 50 }}
        >
          {open ? (
            <TseBrandLogo size={52} textColor="#ffffff" outlineColor="#ef9700" />
          ) : (
            <TseBrandLogo size={38} textColor="#ffffff" outlineColor="#ef9700" />
          )}
        </button>

        {/* Nav */}
        <nav className="flex-1 flex flex-col gap-1 px-2">
          {NAV.map((item) => {
            const Icon = item.icon;
            const on = item.match(pathname);
            return (
              <button
                key={item.id}
                onClick={() => router.push(item.href)}
                className={`relative flex items-center gap-3 rounded-lg transition-colors cursor-pointer overflow-hidden ${
                  on
                    ? "bg-brand text-white shadow-md shadow-brand/30"
                    : "hover:bg-white/8 text-white/65 hover:text-white"
                }`}
                style={{
                  height: 40,
                  paddingLeft: open ? 12 : 0,
                  justifyContent: open ? "flex-start" : "center",
                }}
                title={open ? undefined : item.label}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                {open && (
                  <span className="text-sm font-medium whitespace-nowrap">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="flex flex-col gap-1.5 px-2 mt-auto">
          <button
            onClick={toggle}
            className="flex items-center gap-3 rounded-lg hover:bg-white/10 text-white/65 hover:text-white transition-colors cursor-pointer overflow-hidden"
            style={{
              height: 38,
              paddingLeft: open ? 12 : 0,
              justifyContent: open ? "flex-start" : "center",
            }}
            title={open ? undefined : "Toggle theme"}
          >
            {theme === "dark" ? <Sun className="h-[18px] w-[18px] shrink-0" /> : <Moon className="h-[18px] w-[18px] shrink-0" />}
            {open && <span className="text-xs font-medium whitespace-nowrap">{theme === "dark" ? "Light mode" : "Dark mode"}</span>}
          </button>
          <button
            onClick={() => {
              clearUser();
              router.replace("/");
            }}
            className="flex items-center gap-3 rounded-lg hover:bg-destructive/30 text-white/65 hover:text-white transition-colors cursor-pointer overflow-hidden"
            style={{
              height: 38,
              paddingLeft: open ? 12 : 0,
              justifyContent: open ? "flex-start" : "center",
            }}
            title={open ? undefined : "Sign out"}
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" />
            {open && <span className="text-xs font-medium whitespace-nowrap">Sign out</span>}
          </button>

          {/* User avatar */}
          <div
            className="flex items-center gap-3 mt-1 overflow-hidden"
            style={{
              paddingLeft: open ? 4 : 0,
              justifyContent: open ? "flex-start" : "center",
            }}
          >
            <div
              className="w-9 h-9 rounded-full grid place-items-center font-bold text-[11px] uppercase shadow-md shrink-0"
              style={{ backgroundColor: deptCfg.accent, color: "#1a1208" }}
              title={`${user.full_name} · ${deptCfg.label}`}
            >
              {user.full_name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
            </div>
            {open && (
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">{user.full_name}</div>
                <div className="text-[10px] text-white/50 truncate">{deptCfg.label}</div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main — margin matches collapsed width, content never shifts */}
      <div
        className="flex-1 min-w-0 flex flex-col"
        style={{ marginLeft: COLLAPSED_W }}
      >
        {children}
      </div>
    </div>
  );
}

export function AppHeader({
  title,
  subtitle,
  right,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        backgroundColor: "color-mix(in oklab, var(--card) 90%, transparent)",
        borderColor: "var(--border)",
      }}
    >
      <div className="px-7 py-4 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-heading italic text-2xl text-foreground leading-tight truncate">{title}</h1>
          {subtitle && (
            <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mt-0.5 font-semibold">
              {subtitle}
            </div>
          )}
        </div>
        {right && <div className="flex items-center gap-2">{right}</div>}
      </div>
    </header>
  );
}

export function AppLogoWordmark() {
  return (
    <div className="inline-flex items-center gap-2.5">
      <TseLogo size={28} showText={false} />
      <div>
        <div className="font-heading italic text-base text-foreground leading-tight">The Steam Engine</div>
        <div className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground font-semibold">
          Catering ERP
        </div>
      </div>
    </div>
  );
}
