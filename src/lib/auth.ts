"use client";

import type { StaffUser, Department } from "./types";
import { DEPARTMENT_CONFIG } from "./types";

const STORAGE_KEY = "tse_staff_user";

export function setUser(user: StaffUser) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function getUser(): StaffUser | null {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StaffUser;
  } catch {
    return null;
  }
}

export function clearUser() {
  sessionStorage.removeItem(STORAGE_KEY);
}

export function getDepartmentRoute(department: Department): string {
  const cfg = DEPARTMENT_CONFIG[department];
  return cfg ? `/dashboard/${cfg.slug}` : "/";
}
