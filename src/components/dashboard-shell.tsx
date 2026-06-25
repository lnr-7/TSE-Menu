"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Sun, Moon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TseLogo } from "@/components/tse-logo";
import { AppSidebar } from "@/components/app-sidebar";
import { getUser, clearUser } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import type { StaffUser, Department } from "@/lib/types";
import { DEPARTMENT_CONFIG, SLUG_TO_DEPARTMENT } from "@/lib/types";

interface DashboardShellProps {
  slug: string;
  children: (user: StaffUser, config: (typeof DEPARTMENT_CONFIG)[Department]) => React.ReactNode;
}

export function DashboardShell({ slug, children }: DashboardShellProps) {
  const router = useRouter();
  const { theme, toggle } = useTheme();
  const [user, setUserState] = useState<StaffUser | null>(null);
  const [headerVisible, setHeaderVisible] = useState(true);
  const lastScrollRef = useRef(0);

  useEffect(() => {
    function onScroll() {
      const y = window.scrollY;
      const last = lastScrollRef.current;
      if (y < 10) setHeaderVisible(true);
      else if (y > last + 6) setHeaderVisible(false);
      else if (y < last - 6) setHeaderVisible(true);
      lastScrollRef.current = y;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const u = getUser();
    const expectedDept = SLUG_TO_DEPARTMENT[slug];
    if (!u || u.department !== expectedDept) {
      clearUser();
      router.replace("/");
      return;
    }
    setUserState(u);
  }, [slug, router]);

  if (!user) return null;

  const config = DEPARTMENT_CONFIG[user.department];
  const initials = user.full_name
    .split(" ")
    .map((n) => n[0])
    .join("");

  function handleLogout() {
    clearUser();
    router.replace("/");
  }

  return (
    <div className="min-h-screen flex flex-col bg-background md:pl-16">
      <AppSidebar department={user.department} />
      <header
        className={`fixed top-0 left-0 right-0 md:left-16 z-30 border-b transition-transform duration-300 ease-in-out ${
          headerVisible ? "translate-y-0" : "-translate-y-full"
        }`}
        style={{
          backgroundColor: "var(--header)",
          color: "var(--header-foreground)",
          borderColor: "var(--header-border)",
        }}
      >
        <div className="max-w-[1400px] mx-auto w-full flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-white/8 ring-1 ring-white/10 flex items-center justify-center overflow-hidden p-1.5">
              <TseLogo size={32} showText={false} />
            </div>
            <div>
              <h1 className="font-heading font-bold text-lg italic leading-tight" style={{ color: "var(--header-foreground)" }}>
                {config.label}
              </h1>
              <span className="text-[10px] tracking-[0.2em] uppercase opacity-60">
                The Steam Engine
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggle}
              className="p-2.5 rounded-lg ring-1 ring-white/15 hover:bg-white/8 transition-colors cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-4 w-4 opacity-80" /> : <Moon className="h-4 w-4 opacity-80" />}
            </button>

            <div className="hidden sm:flex items-center gap-2.5 pl-3 ml-1 border-l border-white/15">
              <div className="w-9 h-9 rounded-full bg-brand/25 ring-1 ring-brand/40 flex items-center justify-center">
                <span className="text-xs font-bold" style={{ color: "#F1B53D" }}>{initials}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium">{user.full_name}</span>
                <span className="text-[10px] opacity-60 uppercase tracking-wider">
                  {user.role.replace("_", " ")}
                </span>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="bg-transparent text-current opacity-80 hover:opacity-100 border-white/20 hover:border-white/40 hover:bg-white/8 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 mr-1.5" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1400px] mx-auto w-full px-6 py-10 pt-24">
        {children(user, config)}
      </main>
    </div>
  );
}
