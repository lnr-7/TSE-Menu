"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "@/lib/auth";
import type { StaffUser } from "@/lib/types";
import { AppShell } from "@/components/erp/app-shell";
import { ServicesDashboard } from "@/components/erp/dashboards/services-dashboard";

export default function ServicesPage() {
  const router = useRouter();
  const [user, setUserState] = useState<StaffUser | null>(null);

  useEffect(() => {
    const u = getUser();
    if (!u) {
      router.replace("/");
      return;
    }
    setUserState(u);
  }, [router]);

  if (!user) return null;

  return (
    <AppShell user={user}>
      <ServicesDashboard user={user} />
    </AppShell>
  );
}
