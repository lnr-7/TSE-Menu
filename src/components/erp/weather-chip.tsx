"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Cloud, CloudRain, Sun, CloudSnow, CloudLightning, CloudDrizzle, CloudFog, KeyRound } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { fetchEventWeather, type WeatherSnapshot } from "@/lib/weather";

interface Props {
  date: string;     // YYYY-MM-DD
  venue: string;    // free-form, will be used as city query if present
}

function pickIcon(condition: string): LucideIcon {
  const c = condition.toLowerCase();
  if (c.includes("rain")) return CloudRain;
  if (c.includes("drizzle")) return CloudDrizzle;
  if (c.includes("thunder")) return CloudLightning;
  if (c.includes("snow")) return CloudSnow;
  if (c.includes("mist") || c.includes("fog") || c.includes("haze")) return CloudFog;
  if (c.includes("cloud")) return Cloud;
  return Sun;
}

export function WeatherChip({ date, venue }: Props) {
  const [snap, setSnap] = useState<WeatherSnapshot | null>(null);
  const [err, setErr] = useState<"no_key" | "out_of_range" | "other" | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      const settings = getSettings();
      if (!settings.openWeatherKey) {
        setErr("no_key");
        return;
      }
      if (!date) return;
      setLoading(true);
      setErr(null);
      // Prefer the venue's first comma-segment as city; fall back to default
      const cityGuess = venue?.split(",")[0]?.trim();
      const city = cityGuess && cityGuess.length > 2 ? cityGuess : settings.defaultCity;
      const res = await fetchEventWeather({ apiKey: settings.openWeatherKey, city, targetDate: date });
      if (cancelled) return;
      if (res.snapshot) {
        setSnap(res.snapshot);
      } else if (res.error === "out_of_range") {
        setErr("out_of_range");
      } else {
        setErr("other");
      }
      setLoading(false);
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [date, venue]);

  if (err === "no_key") {
    return (
      <Link
        href="/settings"
        className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted text-[10px] uppercase tracking-wider font-bold text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors"
        title="Add an OpenWeatherMap API key in Settings"
      >
        <KeyRound className="h-3 w-3" /> Weather
      </Link>
    );
  }

  if (err === "out_of_range") {
    return (
      <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted text-[10px] uppercase tracking-wider font-bold text-muted-foreground">
        <Cloud className="h-3 w-3" /> Forecast n/a
      </span>
    );
  }

  if (loading || (!snap && err !== "other")) {
    return (
      <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted text-[10px] uppercase tracking-wider font-bold text-muted-foreground">
        <Cloud className="h-3 w-3 animate-pulse" /> …
      </span>
    );
  }

  if (!snap) return null;

  const Icon = pickIcon(snap.condition);
  return (
    <span
      className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand/15 text-brand text-[11px] font-bold"
      title={`${snap.description} · ${snap.humidity}% humidity · ${snap.windKph} km/h wind · ${snap.city}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {snap.tempC}°C
      <span className="opacity-70 capitalize font-medium hidden lg:inline">{snap.condition}</span>
    </span>
  );
}
