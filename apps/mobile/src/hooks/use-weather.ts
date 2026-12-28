import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Previsão real Open-Meteo (sem chave). Cache local de 1 h para funcionar com rede fraca.
 * Nota comercial: o plano gratuito da Open-Meteo é para uso não comercial — em produção usar
 * plano pago ou o proxy apps/web/api/weather (ver DATA_SOURCES.md).
 */
export type DailyForecast = { date: string; code: number; tMin: number; tMax: number; rainProb: number | null; sunrise: string; sunset: string; uvMax?: number | null; precipSum?: number | null; windMax?: number | null };
export type CurrentWeather = {
  temp: number; code: number;
  feels?: number; humidity?: number; windKmh?: number; windDir?: number; gustKmh?: number; precip?: number; cloud?: number; pressure?: number; isDay?: boolean;
  /** Hora local do destino (ISO sem fuso, ex.: 2026-12-10T14:30) à data da leitura. */
  time?: string;
};
export type HourlyForecast = { time: string; code: number; temp: number; rainProb: number | null; windKmh: number };
export type Weather = {
  place: string; fetchedAt: number; current: CurrentWeather | null; daily: DailyForecast[];
  hourly?: HourlyForecast[]; timezone?: string; utcOffsetSeconds?: number;
};

/** Conselhos para hoje (chaves i18n) quando há calor, UV, chuva, vento ou frio a sério. Vazio = boas condições. */
export function weatherAdvisories(w: Weather): string[] {
  const today = w.daily[0];
  if (!w.current || !today) return [];
  const out: string[] = [];
  if (today.tMax >= 30) out.push("weather.tipHeat");
  if ((today.uvMax ?? 0) >= 6) out.push("weather.tipUv");
  if ((today.rainProb ?? 0) >= 50) out.push("weather.tipRain");
  if ((w.current.gustKmh ?? 0) >= 50 || (today.windMax ?? 0) >= 40) out.push("weather.tipWind");
  if (today.tMin <= 5) out.push("weather.tipCold");
  return out;
}

const TTL = 30 * 60 * 1000;

/** Pedidos em curso: o painel e o sino usam a mesma previsão, só se pede uma vez. */
const inflight = new Map<string, Promise<Weather>>();

export function fetchWeather(lat: number, lon: number, place: string): Promise<Weather> {
  const key = `camino-plus/weather/v2/${lat.toFixed(2)},${lon.toFixed(2)}`;
  let p = inflight.get(key);
  if (!p) { p = loadWeather(key, lat, lon, place).finally(() => inflight.delete(key)); inflight.set(key, p); }
  return p;
}

async function loadWeather(key: string, lat: number, lon: number, place: string): Promise<Weather> {
  const cached = await AsyncStorage.getItem(key).catch(() => null);
  if (cached) {
    const w = JSON.parse(cached) as Weather;
    if (Date.now() - w.fetchedAt < TTL) return w;
  }
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,is_day&hourly=temperature_2m,weather_code,precipitation_probability,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,uv_index_max,wind_speed_10m_max,sunrise,sunset&timezone=auto&forecast_days=3&wind_speed_unit=kmh`;
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error(String(r.status));
    const j = await r.json();
    const w: Weather = {
      place, fetchedAt: Date.now(),
      timezone: j.timezone, utcOffsetSeconds: j.utc_offset_seconds,
      current: j.current ? {
        temp: Math.round(j.current.temperature_2m), code: j.current.weather_code, feels: Math.round(j.current.apparent_temperature), humidity: Math.round(j.current.relative_humidity_2m),
        windKmh: Math.round(j.current.wind_speed_10m), windDir: j.current.wind_direction_10m, gustKmh: Math.round(j.current.wind_gusts_10m), precip: j.current.precipitation,
        cloud: Math.round(j.current.cloud_cover), pressure: Math.round(j.current.surface_pressure), isDay: j.current.is_day === 1, time: j.current.time,
      } : null,
      hourly: (j.hourly?.time ?? []).map((t: string, i: number) => ({ time: t, code: j.hourly.weather_code[i], temp: Math.round(j.hourly.temperature_2m[i]), rainProb: j.hourly.precipitation_probability?.[i] ?? null, windKmh: Math.round(j.hourly.wind_speed_10m[i]) })),
      daily: j.daily.time.map((d: string, i: number) => ({
        date: d, code: j.daily.weather_code[i], tMin: Math.round(j.daily.temperature_2m_min[i]), tMax: Math.round(j.daily.temperature_2m_max[i]),
        rainProb: j.daily.precipitation_probability_max?.[i] ?? null, sunrise: j.daily.sunrise[i].slice(11, 16), sunset: j.daily.sunset[i].slice(11, 16),
        uvMax: j.daily.uv_index_max?.[i] ?? null, precipSum: j.daily.precipitation_sum?.[i] ?? null, windMax: j.daily.wind_speed_10m_max?.[i] != null ? Math.round(j.daily.wind_speed_10m_max[i]) : null,
      })),
    };
    AsyncStorage.setItem(key, JSON.stringify(w)).catch(() => {});
    return w;
  } catch (e) {
    if (cached) return JSON.parse(cached) as Weather; // dado antigo é melhor que nada; UI mostra a hora
    throw e;
  }
}

export function useWeather(lat: number, lon: number, place: string) {
  const key = `${lat},${lon},${place}`;
  const [state, setState] = useState<{ key: string; data: Weather | null; error: boolean }>({ key: "", data: null, error: false });
  useEffect(() => {
    let alive = true;
    fetchWeather(lat, lon, place)
      .then((data) => alive && setState({ key, data, error: false }))
      .catch(() => alive && setState({ key, data: null, error: true }));
    return () => { alive = false; };
  }, [key, lat, lon, place]);
  const current = state.key === key;
  return { data: state.data, error: current && state.error, loading: !current };
}
