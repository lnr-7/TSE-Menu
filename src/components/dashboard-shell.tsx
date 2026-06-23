"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { TseLogo } from "@/components/tse-logo";
import { getUser, clearUser } from "@/lib/auth";
import type { StaffUser, Department } from "@/lib/types";
import { DEPARTMENT_CONFIG, SLUG_TO_DEPARTMENT } from "@/lib/types";

interface DashboardShellProps {
  slug: string;
  children: (user: StaffUser, config: (typeof DEPARTMENT_CONFIG)[Department]) => React.ReactNode;
}

export function DashboardShell({ slug, children }: DashboardShellProps) {
  const router = useRouter();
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
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 flex items-center justify-between px-6 py-3 bg-card border-b border-[#F1B53D]/12">
        <div className="flex items-center gap-4">
          <TseLogo size={40} color={config.accent} />
          <div>
            <h1 className="text-lg font-bold tracking-wide" style={{ color: config.accent }}>
              {config.label}
            </h1>
            <span className="text-[11px] text-muted-foreground tracking-[1.5px] uppercase">
              The Steam Engine Catering
            </span>
          </div>
        </div>
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9">
              <AvatarFallback
                className="text-xs font-bold"
                style={{ backgroundColor: config.accent, color: "#1A1510" }}
              >
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="hidden sm:flex flex-col">
              <span className="text-sm font-semibold">{user.full_name}</span>
              <span className="text-[10px] text-muted-foreground uppercase tracking-[1px]">
                {user.role.replace("_", " ")}
              </span>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="border-red-500/25 text-red-400 hover:bg-red-500/10 hover:text-red-400 cursor-pointer"
          >
            <LogOut className="h-4 w-4 mr-1.5" />
            Sign Out
          </Button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 p-6 max-w-[1400px] mx-auto w-full">
        {/* Welcome bar */}
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-light text-[#FFF8E7]">
            Welcome back,{" "}
            <strong className="font-bold">{user.full_name.split(" ")[0]}</strong>
          </h2>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="border-[#F1B53D]/20 text-[#9A8B6E]">
              {new Date().toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </Badge>
          </div>
        </div>

        {children(user, config)}
      </main>
    </div>
  );
}
