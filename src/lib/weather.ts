// Light wrapper over OpenWeatherMap 5-day/3-hour forecast.
// Returns a single forecast snapshot closest to the target date.

export interface WeatherSnapshot {
  tempC: number;
  feelsLikeC: number;
  condition: string;       // "Clear", "Rain", "Clouds", ...
  description: string;     // "scattered clouds"
  icon: string;            // OWM icon code (e.g. "10d")
  humidity: number;
  windKph: number;
  city: string;
}

export interface WeatherResult {
  snapshot?: WeatherSnapshot;
  error?: "no_key" | "no_city" | "out_of_range" | "fetch_failed" | "no_data";
}

export async function fetchEventWeather(opts: {
  apiKey: string;
  city: string;       // e.g. "Hyderabad,IN"
  targetDate: string; // YYYY-MM-DD
}): Promise<WeatherResult> {
  if (!opts.apiKey) return { error: "no_key" };
  if (!opts.city) return { error: "no_city" };
  if (!opts.targetDate) return { error: "no_city" };

  // OWM /forecast covers ~5 days ahead in 3h slots
  const targetTs = new Date(opts.targetDate + "T12:00:00").getTime();
  const now = Date.now();
  const fiveDays = 5 * 24 * 60 * 60 * 1000;
  if (targetTs < now - 6 * 60 * 60 * 1000 || targetTs > now + fiveDays) {
    return { error: "out_of_range" };
  }

  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(
    opts.city,
  )}&units=metric&appid=${encodeURIComponent(opts.apiKey)}`;

  try {
    const res = await fetch(url);
    if (!res.ok) return { error: "fetch_failed" };
    const json = (await res.json()) as {
      city?: { name?: string };
      list?: Array<{
        dt: number;
        main: { temp: number; feels_like: number; humidity: number };
        weather: Array<{ main: string; description: string; icon: string }>;
        wind?: { speed: number };
      }>;
    };

    if (!json.list || json.list.length === 0) return { error: "no_data" };

    // Find slot closest to noon on target date
    let best = json.list[0];
    let bestDiff = Math.abs(best.dt * 1000 - targetTs);
    for (const slot of json.list) {
      const diff = Math.abs(slot.dt * 1000 - targetTs);
      if (diff < bestDiff) {
        best = slot;
        bestDiff = diff;
      }
    }

    return {
      snapshot: {
        tempC: Math.round(best.main.temp),
        feelsLikeC: Math.round(best.main.feels_like),
        condition: best.weather[0]?.main ?? "—",
        description: best.weather[0]?.description ?? "",
        icon: best.weather[0]?.icon ?? "",
        humidity: best.main.humidity,
        windKph: Math.round((best.wind?.speed ?? 0) * 3.6),
        city: json.city?.name ?? opts.city,
      },
    };
  } catch {
    return { error: "fetch_failed" };
  }
}
