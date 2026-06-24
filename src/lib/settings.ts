"use client";

const KEY = "tse_erp_settings_v1";

export interface AppSettings {
  openWeatherKey: string;
  defaultCity: string;
}

const DEFAULTS: AppSettings = {
  openWeatherKey: "",
  defaultCity: "Hyderabad,IN",
};

export function getSettings(): AppSettings {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULTS;
    return { ...DEFAULTS, ...(JSON.parse(raw) as Partial<AppSettings>) };
  } catch {
    return DEFAULTS;
  }
}

export function setSettings(patch: Partial<AppSettings>) {
  if (typeof window === "undefined") return;
  const current = getSettings();
  const next = { ...current, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* quota */
  }
}

export function clearLocalCache() {
  if (typeof window === "undefined") return;
  // Wipe everything we own (events, theme, settings)
  const ours = ["tse_erp_events_v3", "tse_erp_events_v2", "tse_erp_events_v1", "tse-theme", KEY];
  for (const k of ours) localStorage.removeItem(k);
}
