"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "@/lib/auth";
import type { StaffUser } from "@/lib/types";
import { AppShell } from "@/components/erp/app-shell";
import { SalesDashboard } from "@/components/erp/dashboards/sales-dashboard";
import { ChefDashboard } from "@/components/erp/dashboards/chef-dashboard";
import { StoresDashboard } from "@/components/erp/dashboards/stores-dashboard";
import { ServicesDashboard } from "@/components/erp/dashboards/services-dashboard";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUserState] = useState<StaffUser | null>(null);

  useEffect(() => {
    const u = getUser();
    if (!u) {
      router.replace("/");
      return;
    }
    setUserState(u);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!user) return null;

  return (
    <AppShell user={user}>
      {user.department === "sales" && <SalesDashboard user={user} />}
      {user.department === "kitchen_production" && <ChefDashboard user={user} />}
      {user.department === "stores" && <StoresDashboard user={user} />}
      {user.department === "services" && <ServicesDashboard user={user} />}
    </AppShell>
  );
}
