import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * Previsão real Open-Meteo (sem chave). Cache local de 1 h para funcionar com rede fraca.
 * Nota comercial: o plano gratuito da Open-Meteo é para uso não comercial — em produção usar
 * plano pago ou o proxy apps/web/api/weather (ver DATA_SOURCES.md).
 */
export type DailyForecast = { date: string; code: number; tMin: number; tMax: number; rainProb: number | null; sunrise: string; sunset: string };
export type Weather = { place: string; fetchedAt: number; current: { temp: number; code: number } | null; daily: DailyForecast[] };

const TTL = 60 * 60 * 1000;

export async function fetchWeather(lat: number, lon: number, place: string): Promise<Weather> {
  const key = `camino-plus/weather/${lat.toFixed(2)},${lon.toFixed(2)}`;
  const cached = await AsyncStorage.getItem(key).catch(() => null);
  if (cached) {
    const w = JSON.parse(cached) as Weather;
    if (Date.now() - w.fetchedAt < TTL) return w;
  }
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto&forecast_days=3`;
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error(String(r.status));
    const j = await r.json();
    const w: Weather = {
      place, fetchedAt: Date.now(),
      current: j.current ? { temp: Math.round(j.current.temperature_2m), code: j.current.weather_code } : null,
      daily: j.daily.time.map((d: string, i: number) => ({
        date: d, code: j.daily.weather_code[i], tMin: Math.round(j.daily.temperature_2m_min[i]), tMax: Math.round(j.daily.temperature_2m_max[i]),
        rainProb: j.daily.precipitation_probability_max?.[i] ?? null, sunrise: j.daily.sunrise[i].slice(11, 16), sunset: j.daily.sunset[i].slice(11, 16),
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
  const [state, setState] = useState<{ data: Weather | null; error: boolean; loading: boolean }>({ data: null, error: false, loading: true });
  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true }));
    fetchWeather(lat, lon, place)
      .then((data) => alive && setState({ data, error: false, loading: false }))
      .catch(() => alive && setState({ data: null, error: true, loading: false }));
    return () => { alive = false; };
  }, [lat, lon, place]);
  return state;
}
