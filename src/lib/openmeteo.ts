/**
 * Open-Meteo: CAMS air-quality model and weather model values for one point.
 * Model output, not station observations: labelled as such everywhere.
 */

import { fetchJSON, qs } from "./http.ts";

export interface AirSeries {
  /** Epoch ms, UTC, hourly. */
  times: number[];
  pm25: (number | null)[];
  pm10: (number | null)[];
  wind: (number | null)[];
  windDir: (number | null)[];
  current: { t: number; pm25: number | null; pm10: number | null; wind: number | null; windDir: number | null; humidity: number | null };
  fetchedAt: number;
}

/** WHO 2021 air quality guideline, 24-hour mean. A reference, not a safety forecast. */
export const WHO_PM25_24H = 15;
export const WHO_PM10_24H = 45;

interface AirRaw {
  current: { time: string; pm2_5: number | null; pm10: number | null };
  hourly: { time: string[]; pm2_5: (number | null)[]; pm10: (number | null)[] };
}
interface WxRaw {
  current: { time: string; wind_speed_10m: number | null; wind_direction_10m: number | null; relative_humidity_2m: number | null };
  hourly: { time: string[]; wind_speed_10m: (number | null)[]; wind_direction_10m: (number | null)[] };
}

const utc = (s: string) => Date.parse(`${s}:00Z`);

export async function loadAir(lat: number, lon: number, signal?: AbortSignal): Promise<AirSeries> {
  const p = { latitude: lat.toFixed(3), longitude: lon.toFixed(3), past_days: 1, forecast_days: 1, timezone: "GMT" };
  const [air, wx] = await Promise.all([
    fetchJSON<AirRaw>(`https://air-quality-api.open-meteo.com/v1/air-quality?${qs({ ...p, current: "pm2_5,pm10", hourly: "pm2_5,pm10" })}`, { signal }),
    fetchJSON<WxRaw>(
      `https://api.open-meteo.com/v1/forecast?${qs({ ...p, current: "wind_speed_10m,wind_direction_10m,relative_humidity_2m", hourly: "wind_speed_10m,wind_direction_10m", wind_speed_unit: "kmh" })}`,
      { signal },
    ),
  ]);
  const windAt = new Map(wx.hourly.time.map((t, i) => [utc(t), i]));
  const times = air.hourly.time.map(utc);
  return {
    times,
    pm25: air.hourly.pm2_5,
    pm10: air.hourly.pm10,
    wind: times.map((t) => wx.hourly.wind_speed_10m[windAt.get(t) ?? -1] ?? null),
    windDir: times.map((t) => wx.hourly.wind_direction_10m[windAt.get(t) ?? -1] ?? null),
    current: {
      t: utc(air.current.time),
      pm25: air.current.pm2_5,
      pm10: air.current.pm10,
      wind: wx.current.wind_speed_10m,
      windDir: wx.current.wind_direction_10m,
      humidity: wx.current.relative_humidity_2m,
    },
    fetchedAt: Date.now(),
  };
}

const POINTS = ["norte", "nordeste", "leste", "sudeste", "sul", "sudoeste", "oeste", "noroeste"];
/** Meteorological convention: the direction the wind comes FROM. */
export function windFrom(deg: number) {
  return POINTS[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}
