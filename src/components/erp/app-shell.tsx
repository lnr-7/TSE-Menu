"use client";

import { useRouter, usePathname } from "next/navigation";
import { LayoutDashboard, CalendarRange, BookOpen, Sun, Moon, LogOut, Settings } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { TseLogo } from "@/components/tse-logo";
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

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside
        className="fixed inset-y-0 left-0 w-[72px] z-40 flex flex-col items-center py-5 border-r"
        style={{
          backgroundColor: "var(--header)",
          color: "var(--header-foreground)",
          borderColor: "var(--header-border)",
        }}
      >
        <button
          onClick={() => router.push("/dashboard")}
          className="cursor-pointer mb-6 hover:opacity-80 transition-opacity"
          title="The Steam Engine"
        >
          <div className="w-11 h-11 rounded-lg grid place-items-center shadow-md shadow-black/30 ring-1 ring-white/20 overflow-hidden" style={{ backgroundColor: "#ef9700" }}>
            <TseLogo size={36} showText={false} />
          </div>
        </button>

        <nav className="flex-1 flex flex-col gap-1.5 w-full px-2">
          {NAV.map((item) => {
            const Icon = item.icon;
            const on = item.match(pathname);
            return (
              <button
                key={item.id}
                onClick={() => router.push(item.href)}
                className={`relative w-full aspect-square rounded-lg grid place-items-center transition-colors cursor-pointer group ${
                  on
                    ? "bg-brand text-white shadow-md shadow-brand/30"
                    : "hover:bg-white/8 text-white/65 hover:text-white"
                }`}
                title={item.label}
              >
                <Icon className="h-[18px] w-[18px]" />
                <span className="absolute left-full ml-3 px-2.5 py-1 bg-foreground text-background text-xs font-semibold rounded-md whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity z-50 shadow-lg">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="flex flex-col gap-2 items-center mt-auto">
          <button
            onClick={toggle}
            className="w-10 h-10 rounded-lg grid place-items-center hover:bg-white/10 text-white/65 hover:text-white transition-colors cursor-pointer"
            title="Toggle theme"
          >
            {theme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>
          <button
            onClick={() => {
              clearUser();
              router.replace("/");
            }}
            className="w-10 h-10 rounded-lg grid place-items-center hover:bg-destructive/30 text-white/65 hover:text-white transition-colors cursor-pointer"
            title="Sign out"
          >
            <LogOut className="h-[18px] w-[18px]" />
          </button>
          <div
            className="mt-2 w-10 h-10 rounded-full grid place-items-center font-bold text-xs uppercase shadow-md"
            style={{ backgroundColor: deptCfg.accent, color: "#1a1208" }}
            title={`${user.full_name} · ${deptCfg.label}`}
          >
            {user.full_name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 ml-[72px] min-w-0 flex flex-col">{children}</div>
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

// Logo component for use in login / standalone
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
