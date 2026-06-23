"use client";

import { use } from "react";
import { notFound } from "next/navigation";
import { SLUG_TO_DEPARTMENT } from "@/lib/types";
import { DashboardShell } from "@/components/dashboard-shell";
import { SalesContent } from "@/components/departments/sales";
import { KitchenContent } from "@/components/departments/kitchen";
import { StoresContent } from "@/components/departments/stores";

const CONTENT_MAP: Record<string, React.ComponentType> = {
  sales: SalesContent,
  kitchen: KitchenContent,
  stores: StoresContent,
};

export default function DepartmentPage({
  params,
}: {
  params: Promise<{ dept: string }>;
}) {
  const { dept } = use(params);

  if (!SLUG_TO_DEPARTMENT[dept]) notFound();

  const Content = CONTENT_MAP[dept];
  if (!Content) notFound();

  return (
    <DashboardShell slug={dept}>
      {() => <Content />}
    </DashboardShell>
  );
}
