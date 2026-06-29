// Free weather via wttr.in — no API key required.

export interface WeatherSnapshot {
  tempC: number;
  feelsLikeC: number;
  condition: string;       // "Partly cloudy", "Clear", "Rain", etc.
  description: string;     // same as condition (wttr.in doesn't split them)
  icon: string;            // empty string (wttr.in has no icon field)
  humidity: number;
  windKph: number;
  city: string;
}

export interface WeatherResult {
  snapshot?: WeatherSnapshot;
  error?: "no_city" | "fetch_failed" | "no_data";
}

export async function fetchEventWeather(opts: {
  city: string;       // e.g. "Hyderabad"
  targetDate?: string; // ignored (wttr.in is current weather only)
}): Promise<WeatherResult> {
  if (!opts.city) return { error: "no_city" };

  const url = `https://wttr.in/${encodeURIComponent(opts.city)}?format=j1`;

  try {
    const res = await fetch(url);
    if (!res.ok) return { error: "fetch_failed" };
    const json = (await res.json()) as {
      current_condition?: Array<{
        temp_C: number;
        feelsLikeC?: number;
        humidity: number;
        windspeedKmph: number;
        weatherDesc: Array<{ value: string }>;
      }>;
      nearest_area?: Array<{
        areaName: Array<{ value: string }>;
      }>;
    };

    const condition = json.current_condition?.[0];
    if (!condition) return { error: "no_data" };

    const desc = condition.weatherDesc?.[0]?.value ?? "—";
    const cityName = json.nearest_area?.[0]?.areaName?.[0]?.value ?? opts.city;

    return {
      snapshot: {
        tempC: Math.round(condition.temp_C),
        feelsLikeC: Math.round(condition.feelsLikeC ?? condition.temp_C),
        condition: desc,
        description: desc,
        icon: "",
        humidity: condition.humidity,
        windKph: condition.windspeedKmph,
        city: cityName,
      },
    };
  } catch {
    return { error: "fetch_failed" };
  }
}
