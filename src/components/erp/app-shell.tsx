"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { LayoutDashboard, CalendarRange, BookOpen, Sun, Moon, LogOut, Settings } from "lucide-react";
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
  const activeColor = "bg-brand text-white shadow-md shadow-brand/30";

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <aside
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        className="fixed inset-y-0 left-0 z-40 flex flex-col overflow-hidden py-2"
        style={{
          width: open ? EXPANDED_W : COLLAPSED_W,
          transition: "width 500ms cubic-bezier(0.32, 0.72, 0, 1)",
          backgroundColor: "var(--header)",
          color: "var(--header-foreground)",
          borderRight: "1px solid var(--header-border)",
        }}
      >
        {/* Logo — small icon when collapsed, full logo when expanded */}
        <button
          onClick={() => router.push("/dashboard")}
          className="cursor-pointer hover:opacity-80 flex items-center justify-center shrink-0 overflow-hidden relative"
          title="The Steam Engine"
          style={{
            height: open ? 96 : 40,
            marginBottom: open ? 8 : 4,
            transition: "height 500ms cubic-bezier(0.32, 0.72, 0, 1), margin-bottom 500ms cubic-bezier(0.32, 0.72, 0, 1)",
          }}
        >
          <Image
            src="/tse-icon.png"
            alt="TSE"
            width={22}
            height={18}
            className="object-contain absolute"
            style={{
              opacity: open ? 0 : 0.7,
              transition: "opacity 300ms ease",
            }}
          />
          <Image
            src="/tse-logo.png"
            alt="The Steam Engine"
            width={110}
            height={88}
            className="object-contain drop-shadow-md absolute"
            style={{
              opacity: open ? 1 : 0,
              transform: open ? "scale(1)" : "scale(0.85)",
              transition: "opacity 400ms cubic-bezier(0.32, 0.72, 0, 1), transform 500ms cubic-bezier(0.32, 0.72, 0, 1)",
              transitionDelay: open ? "150ms" : "0ms",
            }}
            priority
          />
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
                className={`relative flex items-center gap-3 rounded-lg cursor-pointer overflow-hidden ${
                  on ? activeColor : "hover:bg-white/8 text-white/60 hover:text-white"
                }`}
                style={{
                  height: 36,
                  paddingLeft: open ? 12 : 0,
                  justifyContent: open ? "flex-start" : "center",
                  transition: "padding-left 500ms cubic-bezier(0.32, 0.72, 0, 1), background-color 200ms ease, color 200ms ease",
                }}
                title={open ? undefined : item.label}
              >
                <Icon className="h-[16px] w-[16px] shrink-0" />
                <span
                  className="text-sm font-medium whitespace-nowrap text-white/60"
                  style={{
                    opacity: open ? 1 : 0,
                    transform: open ? "translateX(0)" : "translateX(-8px)",
                    transition: "opacity 350ms cubic-bezier(0.32, 0.72, 0, 1), transform 500ms cubic-bezier(0.32, 0.72, 0, 1)",
                    transitionDelay: open ? "150ms" : "0ms",
                  }}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="flex flex-col gap-1 px-2 mt-auto">
          <button
            onClick={toggle}
            className="flex items-center gap-3 rounded-lg cursor-pointer overflow-hidden hover:bg-white/10 text-white/60 hover:text-white"
            style={{
              height: 34,
              paddingLeft: open ? 12 : 0,
              justifyContent: open ? "flex-start" : "center",
              transition: "padding-left 500ms cubic-bezier(0.32, 0.72, 0, 1), background-color 200ms ease, color 200ms ease",
            }}
            title={open ? undefined : "Toggle theme"}
          >
            {theme === "dark" ? <Sun className="h-[16px] w-[16px] shrink-0" /> : <Moon className="h-[16px] w-[16px] shrink-0" />}
            <span
              className="text-xs font-medium whitespace-nowrap text-white/60"
              style={{
                opacity: open ? 1 : 0,
                transform: open ? "translateX(0)" : "translateX(-8px)",
                transition: "opacity 350ms cubic-bezier(0.32, 0.72, 0, 1), transform 500ms cubic-bezier(0.32, 0.72, 0, 1)",
                transitionDelay: open ? "150ms" : "0ms",
              }}
            >
              {theme === "dark" ? "Light mode" : "Dark mode"}
            </span>
          </button>
          <button
            onClick={() => {
              clearUser();
              router.replace("/");
            }}
            className="flex items-center gap-3 rounded-lg hover:bg-destructive/30 cursor-pointer overflow-hidden text-white/60 hover:text-white"
            style={{
              height: 34,
              paddingLeft: open ? 12 : 0,
              justifyContent: open ? "flex-start" : "center",
              transition: "padding-left 500ms cubic-bezier(0.32, 0.72, 0, 1), background-color 200ms ease, color 200ms ease",
            }}
            title={open ? undefined : "Sign out"}
          >
            <LogOut className="h-[16px] w-[16px] shrink-0" />
            <span
              className="text-xs font-medium whitespace-nowrap text-white/60"
              style={{
                opacity: open ? 1 : 0,
                transform: open ? "translateX(0)" : "translateX(-8px)",
                transition: "opacity 350ms cubic-bezier(0.32, 0.72, 0, 1), transform 500ms cubic-bezier(0.32, 0.72, 0, 1)",
                transitionDelay: open ? "150ms" : "0ms",
              }}
            >
              Sign out
            </span>
          </button>

          <div
            className="flex items-center gap-3 mt-1 overflow-hidden"
            style={{
              paddingLeft: open ? 4 : 0,
              justifyContent: open ? "flex-start" : "center",
              transition: "padding-left 500ms cubic-bezier(0.32, 0.72, 0, 1)",
            }}
          >
            <div
              className="w-7 h-7 rounded-full grid place-items-center font-bold text-[9px] uppercase shadow-md shrink-0"
              style={{ backgroundColor: deptCfg.accent, color: "#1a1208" }}
              title={`${user.full_name} · ${deptCfg.label}`}
            >
              {user.full_name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
            </div>
            <div
              className="min-w-0"
              style={{
                opacity: open ? 1 : 0,
                transform: open ? "translateX(0)" : "translateX(-8px)",
                transition: "opacity 350ms cubic-bezier(0.32, 0.72, 0, 1), transform 500ms cubic-bezier(0.32, 0.72, 0, 1)",
                transitionDelay: open ? "150ms" : "0ms",
                pointerEvents: open ? "auto" : "none",
              }}
            >
              <div className="text-xs font-semibold text-white/80 truncate">{user.full_name}</div>
              <div className="text-[10px] text-white/50 truncate">{deptCfg.label}</div>
            </div>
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
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        backgroundColor: "color-mix(in oklab, var(--card) 90%, transparent)",
        borderColor: "var(--border)",
      }}
    >
      <div className="px-7 py-4 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-heading font-bold text-2xl text-foreground leading-tight truncate">{title}</h1>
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
