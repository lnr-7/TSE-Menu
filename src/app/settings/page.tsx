"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Trash2, Sun, Moon } from "lucide-react";
import { getUser } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { getSettings, setSettings, clearLocalCache, type AppSettings } from "@/lib/settings";
import { AppShell, AppHeader } from "@/components/erp/app-shell";
import type { StaffUser } from "@/lib/types";

export default function SettingsPage() {
  const router = useRouter();
  const { theme, toggle } = useTheme();
  const [user, setUserState] = useState<StaffUser | null>(null);
  const [form, setForm] = useState<AppSettings>({ defaultCity: "Hyderabad,IN" });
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
      <main className="flex-1 px-7 py-7 space-y-6 overflow-x-hidden max-w-3xl animate-fade-in-up">
        {/* Appearance */}
        <section className="bg-card border border-border rounded-xl p-6 card-lift">
          <h3 className="text-sm font-bold text-foreground mb-5 flex items-center gap-2">
            <span className="w-1 h-4 rounded-full bg-brand" />
            Appearance
          </h3>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold text-foreground">Theme</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                Currently <span className="font-semibold">{theme}</span>.
              </div>
            </div>
            <button
              onClick={toggle}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-card hover:bg-muted hover:border-foreground/20 text-xs font-bold text-foreground transition-all duration-200 cursor-pointer group"
            >
              {theme === "dark" ? <Sun className="h-3.5 w-3.5 group-hover:rotate-45 transition-transform duration-300" /> : <Moon className="h-3.5 w-3.5 group-hover:-rotate-12 transition-transform duration-300" />}
              Switch to {theme === "dark" ? "Light" : "Dark"}
            </button>
          </div>
        </section>

        {/* Danger zone */}
        <section className="bg-card border border-destructive/25 rounded-xl p-6">
          <h3 className="text-sm font-bold text-destructive mb-1.5 flex items-center gap-2">
            <span className="w-1 h-4 rounded-full bg-destructive" />
            Danger Zone
          </h3>
          <p className="text-xs text-muted-foreground mb-5 leading-relaxed">
            Wipes cached events, theme, and settings on this browser. Cloud data in Supabase is untouched.
          </p>
          <button
            onClick={nuke}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-destructive/25 bg-destructive/5 hover:bg-destructive/15 text-xs font-bold text-destructive transition-all duration-200 cursor-pointer group"
          >
            <Trash2 className="h-3.5 w-3.5 group-hover:scale-110 transition-transform" /> Clear Local Cache
          </button>
        </section>

        {/* Sticky save */}
        <section className="rounded-xl border border-border glass-heavy p-3.5 flex items-center justify-end gap-3 sticky bottom-3 shadow-xl card-lift-lg">
          {savedAt && (
            <span className="text-[11px] text-emerald-600 font-bold mr-auto inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-soft" />
              Saved · {savedAt}
            </span>
          )}
          <button
            onClick={save}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand text-white hover:bg-brand-dark transition-all duration-300 text-sm font-bold shadow-lg shadow-brand/25 hover:shadow-brand/40 hover:-translate-y-0.5 cursor-pointer"
          >
            <Save className="h-4 w-4" /> Save Settings
          </button>
        </section>
      </main>
    </AppShell>
  );
}

