"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CloudSun, Cloud, KeyRound, Save, Trash2, ExternalLink, Sun, Moon } from "lucide-react";
import { getUser } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { getSettings, setSettings, clearLocalCache, type AppSettings } from "@/lib/settings";
import { AppShell, AppHeader } from "@/components/erp/app-shell";
import type { StaffUser } from "@/lib/types";

export default function SettingsPage() {
  const router = useRouter();
  const { theme, toggle } = useTheme();
  const [user, setUserState] = useState<StaffUser | null>(null);
  const [form, setForm] = useState<AppSettings>({ openWeatherKey: "", defaultCity: "Hyderabad,IN" });
  const [savedAt, setSavedAt] = useState<string | null>(null);

  useEffect(() => {
    const u = getUser();
    if (!u) {
      router.replace("/");
      return;
    }
    setUserState(u);
    setForm(getSettings());
  }, [router]);

  if (!user) return null;

  function save() {
    setSettings(form);
    setSavedAt(new Date().toLocaleTimeString("en-IN", { timeStyle: "short" }));
  }

  function nuke() {
    if (!confirm("Clear all local cache (events, theme, settings)? Cloud data is untouched.")) return;
    clearLocalCache();
    window.location.reload();
  }

  return (
    <AppShell user={user}>
      <AppHeader title="Settings" subtitle={user.full_name} />
      <main className="flex-1 px-7 py-7 space-y-6 overflow-x-hidden max-w-3xl">
        {/* Weather integration */}
        <section className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center gap-2 mb-1">
            <CloudSun className="h-4 w-4 text-brand" />
            <h3 className="text-sm font-bold text-foreground">Weather Forecast</h3>
          </div>
          <p className="text-xs text-muted-foreground mb-5">
            Show a 5-day weather outlook for each event. Free key from{" "}
            <a
              href="https://openweathermap.org/api"
              target="_blank"
              rel="noreferrer"
              className="text-brand hover:underline inline-flex items-center gap-1"
            >
              OpenWeatherMap <ExternalLink className="h-3 w-3" />
            </a>
            .
          </p>

          <div className="space-y-4">
            <Field label="OpenWeatherMap API Key" icon={KeyRound}>
              <input
                type="password"
                value={form.openWeatherKey}
                onChange={(e) => setForm((f) => ({ ...f, openWeatherKey: e.target.value }))}
                placeholder="paste your API key"
                className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
              />
            </Field>
            <Field label="Default City (used when event has no venue)" icon={Cloud}>
              <input
                type="text"
                value={form.defaultCity}
                onChange={(e) => setForm((f) => ({ ...f, defaultCity: e.target.value }))}
                placeholder="Hyderabad,IN"
                className="h-10 w-full rounded-md border border-input bg-card px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand"
              />
            </Field>
          </div>
        </section>

        {/* Appearance */}
        <section className="bg-card border border-border rounded-xl p-5">
          <h3 className="text-sm font-bold text-foreground mb-4">Appearance</h3>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-foreground">Theme</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                Currently {theme}.
              </div>
            </div>
            <button
              onClick={toggle}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-border bg-card hover:bg-muted text-xs font-semibold text-foreground transition-colors cursor-pointer"
            >
              {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              Switch to {theme === "dark" ? "Light" : "Dark"}
            </button>
          </div>
        </section>

        {/* Danger zone */}
        <section className="bg-card border border-destructive/30 rounded-xl p-5">
          <h3 className="text-sm font-bold text-destructive mb-1">Danger Zone</h3>
          <p className="text-xs text-muted-foreground mb-4">
            Wipes cached events, theme, and settings on this browser. Cloud data in Supabase is untouched.
          </p>
          <button
            onClick={nuke}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-destructive/30 bg-destructive/5 hover:bg-destructive/15 text-xs font-semibold text-destructive transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear Local Cache
          </button>
        </section>

        {/* Sticky save */}
        <section className="rounded-xl border border-border bg-card/95 p-3 flex items-center justify-end gap-3 sticky bottom-3 backdrop-blur-md shadow-lg">
          {savedAt && (
            <span className="text-[11px] text-emerald-600 font-semibold mr-auto">Saved · {savedAt}</span>
          )}
          <button
            onClick={save}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-brand text-white hover:bg-brand-dark transition-colors text-sm font-semibold shadow-md shadow-brand/20 cursor-pointer"
          >
            <Save className="h-4 w-4" /> Save Settings
          </button>
        </section>
      </main>
    </AppShell>
  );
}

function Field({
  label,
  icon: Icon,
  children,
}: {
  label: string;
  icon: typeof KeyRound;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.15em] text-muted-foreground font-semibold mb-1.5">
        <Icon className="h-3 w-3" /> {label}
      </label>
      {children}
    </div>
  );
}
