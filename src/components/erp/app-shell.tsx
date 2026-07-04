"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { LayoutDashboard, CalendarRange, BookOpen, Sun, Moon, LogOut, Settings, Pin, PinOff } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Image from "next/image";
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

const COLLAPSED_W = 44;
const EXPANDED_W = 188;
const ICON_COL = 44;
const LABEL_W = 132;
const EASE = "cubic-bezier(0.32, 0.72, 0, 1)";
const PIN_KEY = "tse_sidebar_pinned";

function NavLabel({ open, children, className = "" }: { open: boolean; children: React.ReactNode; className?: string }) {
  return (
    <span
      className={`inline-block overflow-hidden whitespace-nowrap align-middle ${className}`}
      style={{
        width: open ? LABEL_W : 0,
        opacity: open ? 1 : 0,
        transition: `width 420ms ${EASE}, opacity 260ms ease`,
        transitionDelay: open ? "80ms" : "0ms",
      }}
    >
      {children}
    </span>
  );
}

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
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setPinned(localStorage.getItem(PIN_KEY) === "1");
  }, []);

  const togglePin = () => {
    setPinned((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") localStorage.setItem(PIN_KEY, next ? "1" : "0");
      return next;
    });
  };

  const open = pinned || hovered;
  const accent = deptCfg.accent;

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <aside
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="fixed inset-y-0 left-0 z-40 flex flex-col overflow-hidden"
        style={{
          width: open ? EXPANDED_W : COLLAPSED_W,
          transition: `width 420ms ${EASE}`,
          background: "linear-gradient(180deg, var(--header) 0%, color-mix(in oklab, var(--header) 92%, black) 100%)",
          color: "var(--header-foreground)",
          borderRight: "1px solid var(--header-border)",
        }}
      >
        {/* Logo — small icon when collapsed, full logo when expanded */}
        <div className="relative shrink-0 flex items-center" style={{ height: 44 }}>
          <button
            onClick={() => router.push("/dashboard")}
            className="cursor-pointer hover:opacity-80 flex items-center justify-center shrink-0 overflow-hidden relative"
            title="The Steam Engine"
            style={{ width: ICON_COL, height: 44 }}
          >
            <Image
              src="/tse-icon.png"
              alt="TSE"
              width={22}
              height={18}
              className="object-contain absolute"
              style={{
                opacity: open ? 0 : 0.7,
                transition: "opacity 220ms ease",
              }}
            />
          </button>
          <button
            onClick={() => router.push("/dashboard")}
            className="cursor-pointer hover:opacity-85 flex items-center overflow-hidden relative"
            title="The Steam Engine"
            style={{
              width: open ? LABEL_W : 0,
              height: 44,
              transition: `width 420ms ${EASE}`,
            }}
          >
            <Image
              src="/tse-logo.png"
              alt="The Steam Engine"
              width={92}
              height={40}
              className="object-contain drop-shadow-md"
              style={{
                opacity: open ? 1 : 0,
                transition: "opacity 280ms ease",
                transitionDelay: open ? "100ms" : "0ms",
              }}
              priority
            />
          </button>
          {/* Pin toggle — only reachable when expanded */}
          <button
            onClick={togglePin}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 rounded-md hover:bg-white/10 cursor-pointer text-white/35 hover:text-white/80 transition-all duration-200"
            style={{
              opacity: open ? 1 : 0,
              pointerEvents: open ? "auto" : "none",
              transitionDelay: open ? "150ms" : "0ms",
            }}
            title={pinned ? "Unpin sidebar" : "Pin sidebar open"}
          >
            {pinned ? <Pin className="h-3 w-3" fill="currentColor" /> : <PinOff className="h-3 w-3" />}
          </button>
        </div>

        {/* Accent divider */}
        <div className="mx-3 mb-1.5" style={{
          height: 1,
          background: `linear-gradient(90deg, transparent, ${accent} 50%, transparent)`,
          opacity: 0.3,
        }} />

        {/* Nav */}
        <nav className="flex-1 flex flex-col gap-1 px-2">
          {NAV.map((item) => {
            const Icon = item.icon;
            const on = item.match(pathname);
            return (
              <button
                key={item.id}
                onClick={() => router.push(item.href)}
                className={`relative flex items-center rounded-lg cursor-pointer group ${
                  on ? "text-white" : "text-white/45 hover:text-white/90"
                }`}
                style={{
                  height: 34,
                  background: on ? `color-mix(in oklab, ${accent} 13%, transparent)` : undefined,
                  transition: "background-color 200ms ease, color 200ms ease",
                }}
                title={open ? undefined : item.label}
              >
                <span className="relative flex items-center justify-center shrink-0" style={{ width: ICON_COL, height: 34 }}>
                  {on ? (
                    <span
                      className="absolute rounded-full"
                      style={{
                        width: 27,
                        height: 27,
                        background: `linear-gradient(135deg, ${accent}, color-mix(in oklab, ${accent} 68%, black))`,
                        boxShadow: `0 2px 7px -1px ${accent}80`,
                      }}
                    />
                  ) : (
                    <span
                      className="absolute rounded-full bg-white/10 scale-0 group-hover:scale-100 transition-transform duration-200"
                      style={{ width: 27, height: 27 }}
                    />
                  )}
                  <Icon
                    className="relative h-[15px] w-[15px] shrink-0 transition-transform duration-200 group-hover:scale-110"
                    strokeWidth={on ? 2.25 : 2}
                  />
                </span>
                <NavLabel open={open} className="relative text-sm font-medium">
                  {item.label}
                </NavLabel>
              </button>
            );
          })}
        </nav>

        {/* Accent divider */}
        <div className="mx-3 mt-1.5 mb-1" style={{
          height: 1,
          background: `linear-gradient(90deg, transparent, ${accent} 50%, transparent)`,
          opacity: 0.18,
        }} />

        {/* Bottom */}
        <div className="flex flex-col gap-0.5 px-2 pb-2">
          <button
            onClick={toggle}
            className="flex items-center rounded-lg cursor-pointer text-white/45 hover:text-white/90 group"
            style={{ height: 32 }}
            title={open ? undefined : "Toggle theme"}
          >
            <span className="relative flex items-center justify-center shrink-0" style={{ width: ICON_COL, height: 32 }}>
              <span
                className="absolute rounded-full bg-white/10 scale-0 group-hover:scale-100 transition-transform duration-200"
                style={{ width: 27, height: 27 }}
              />
              {theme === "dark" ? <Sun className="relative h-[15px] w-[15px] shrink-0 group-hover:scale-110 transition-transform" /> : <Moon className="relative h-[15px] w-[15px] shrink-0 group-hover:scale-110 transition-transform" />}
            </span>
            <NavLabel open={open} className="text-xs font-medium">
              {theme === "dark" ? "Light mode" : "Dark mode"}
            </NavLabel>
          </button>
          <button
            onClick={() => {
              clearUser();
              router.replace("/");
            }}
            className="flex items-center rounded-lg cursor-pointer text-white/45 hover:text-red-300 group"
            style={{ height: 32 }}
            title={open ? undefined : "Sign out"}
          >
            <span className="relative flex items-center justify-center shrink-0" style={{ width: ICON_COL, height: 32 }}>
              <span
                className="absolute rounded-full bg-red-500/15 scale-0 group-hover:scale-100 transition-transform duration-200"
                style={{ width: 27, height: 27 }}
              />
              <LogOut className="relative h-[15px] w-[15px] shrink-0 group-hover:scale-110 transition-transform" />
            </span>
            <NavLabel open={open} className="text-xs font-medium group-hover:text-red-300">
              Sign out
            </NavLabel>
          </button>

          <div className="flex items-center mt-1.5" style={{ height: 30 }}>
            <span className="flex items-center justify-center shrink-0" style={{ width: ICON_COL, height: 30 }}>
              <div
                className="w-7 h-7 rounded-full grid place-items-center font-bold text-[9px] uppercase shrink-0 ring-2 ring-white/15"
                style={{ backgroundColor: accent, color: "#1a1208", boxShadow: `0 0 8px ${accent}44` }}
                title={`${user.full_name} · ${deptCfg.label}`}
              >
                {user.full_name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
              </div>
            </span>
            <NavLabel open={open} className="min-w-0">
              <div className="text-xs font-semibold text-white/85 truncate">{user.full_name}</div>
              <div className="text-[10px] text-white/45 truncate">{deptCfg.label}</div>
            </NavLabel>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="min-w-0 flex flex-col" style={{ marginLeft: COLLAPSED_W }}>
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
      className="sticky top-0 z-30 glass-heavy"
      style={{ borderBottom: "1px solid var(--border)" }}
    >
      <div className="px-7 py-4 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-heading font-bold text-2xl text-foreground leading-tight truncate">{title}</h1>
          {subtitle && (
            <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground mt-0.5 font-semibold">
              {subtitle}
            </div>
          )}
        </div>
        {right && <div className="flex items-center gap-2.5">{right}</div>}
      </div>
      {/* Gold accent line */}
      <div style={{
        height: 2,
        background: "linear-gradient(90deg, transparent, var(--primary) 30%, var(--primary) 70%, transparent)",
        opacity: 0.35,
        marginTop: -2,
      }} />
    </header>
  );
}

export function AppLogoWordmark() {
  return (
    <div className="inline-flex items-center gap-2.5">
      <Image src="/tse-icon.png" alt="TSE" width={28} height={24} className="object-contain" />
      <div>
        <div className="font-heading font-bold text-base text-foreground leading-tight">The Steam Engine</div>
        <div className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground font-semibold">
          Catering ERP
        </div>
      </div>
    </div>
  );
}
