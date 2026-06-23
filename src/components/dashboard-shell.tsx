"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Sun, Moon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { TseLogo } from "@/components/tse-logo";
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
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 bg-card border-b border-border">
        <div className="max-w-[1400px] mx-auto w-full flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-4">
            <TseLogo size={36} showText={false} />
            <div>
              <h1 className="text-sm font-semibold text-foreground">{config.label}</h1>
              <span className="text-[10px] text-muted-foreground tracking-widest uppercase">
                The Steam Engine
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggle}
              className="p-2 rounded-lg border border-border hover:bg-muted transition-colors cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-muted-foreground" />
              ) : (
                <Moon className="h-4 w-4 text-muted-foreground" />
              )}
            </button>

            <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-border">
              <div className="w-8 h-8 rounded-full bg-brand/10 flex items-center justify-center">
                <span className="text-xs font-semibold text-brand">{initials}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium text-foreground">{user.full_name}</span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
                  {user.role.replace("_", " ")}
                </span>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="text-muted-foreground hover:text-destructive hover:border-destructive/30 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 mr-1.5" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1400px] mx-auto w-full px-6 py-8">
        {children(user, config)}
      </main>
    </div>
  );
}
