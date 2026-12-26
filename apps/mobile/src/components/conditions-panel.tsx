import { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { estimateMinutes, formatDuration, formatKm, type Stage } from "@camino/data";
import { Icons } from "@/components/icon";
import { Badge, Card, Skeleton, Text } from "@/components/ui";
import { WeatherIcon, weatherKind, weatherLabel } from "@/components/weather-card";
import { useJourney } from "@/hooks/use-journey";
import { useWeather, weatherAdvisories } from "@/hooks/use-weather";
import { useT } from "@/i18n";
import { LiveIcon, PressableScale, ProgressFill, Reveal } from "@/motion";
import { usePilgrim } from "@/store/pilgrim";
import { alpha, color, radius, space } from "@/theme";

const toMin = (hm: string) => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3, 5));
const fmtHM = (min: number) => {
  const m = ((Math.round(min) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
const DEPARTURES = ["06:30", "07:30", "08:30", "09:30"];

/** Relógio que acompanha o minuto atual (atualiza a cada 20 s). */
function useNow(step = 20_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), step); return () => clearInterval(id); }, [step]);
  return now;
}

/** Minutos desde as 00:00 no fuso do destino (cai para a hora do dispositivo se o Intl não suportar fusos). */
function minutesInZone(ms: number, tz?: string, intl = "pt-PT") {
  try {
    const parts = new Intl.DateTimeFormat(intl, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: tz }).formatToParts(ms);
    const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0);
    const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
    return h * 60 + m;
  } catch {
    const d = new Date(ms);
    return d.getHours() * 60 + d.getMinutes();
  }
}

function windDirLabel(t: (k: string) => string, deg: number) {
  const names = t("weather.compass").split(",");
  return names[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}

function uvLabel(t: (k: string) => string, uv: number) {
  return t(uv < 3 ? "weather.uvLow" : uv < 6 ? "weather.uvModerate" : uv < 8 ? "weather.uvHigh" : uv < 11 ? "weather.uvVeryHigh" : "weather.uvExtreme");
}

/**
 * Painel de condições do destino da etapa: hora local, temperatura e sensação, vento (com direção e rajadas),
 * humidade, chuva, UV, nuvens, pressão, nascer/pôr do sol, próximas horas e previsão de chegada.
 * Dados reais Open-Meteo (cache 30 min). A previsão de chegada usa o ritmo do perfil e a distância que falta.
 */
export function ConditionsPanel({ lat, lon, place, stage }: { lat: number; lon: number; place: string; stage?: Stage }) {
  const { t, intl } = useT();
  const pace = usePilgrim((s) => s.profile.pace);
  const j = useJourney();
  const { data, loading, error } = useWeather(lat, lon, place);
  const now = useNow();
  const [dep, setDep] = useState(DEPARTURES[1]);

  const cur = data?.current ?? null;
  const today = data?.daily[0];
  const nowMin = minutesInZone(now, data?.timezone, intl);

  const eta = useMemo(() => {
    const s = stage ?? j.stage;
    const isCurrent = s.number === j.stage.number;
    if (isCurrent && (j.status === "stage_done" || j.status === "completed")) return null;
    const walking = isCurrent && j.status === "walking";
    const remAscent = s.ascentM ? s.ascentM * (walking ? Math.max(0, 1 - j.stageProgressPct / 100) : 1) : null;
    const minutes = walking ? estimateMinutes(j.remainingStageKm, remAscent, pace) : estimateMinutes(s.distanceKm, s.ascentM, pace);
    const start = walking ? nowMin : toMin(dep);
    const arrive = start + minutes;
    const sunset = today ? toMin(today.sunset) : null;
    return { walking, minutes, arrive, sunsetGap: sunset != null ? sunset - arrive : null, km: walking ? j.remainingStageKm : s.distanceKm };
  }, [j, stage, pace, nowMin, dep, today]);

  const hours = useMemo(() => {
    if (!data?.hourly || !cur?.time) return [];
    const from = data.hourly.findIndex((h) => h.time.slice(0, 13) >= cur.time!.slice(0, 13));
    return data.hourly.slice(Math.max(0, from), Math.max(0, from) + 12);
  }, [data, cur]);

  const tips = useMemo(() => {
    if (!data?.current || !data.daily[0]) return [] as string[];
    const out = weatherAdvisories(data);
    return out.length ? out : ["weather.tipOk"];
  }, [data]);

  const tzDiffH = data?.utcOffsetSeconds != null ? Math.round((data.utcOffsetSeconds + new Date().getTimezoneOffset() * 60) / 3600) : 0;
  const updatedAt = data ? new Date(data.fetchedAt).toLocaleTimeString(intl, { hour: "2-digit", minute: "2-digit" }) : "";

  if (loading) {
    return (
      <Card accessibilityLabel={t("home.weather")}>
        <View style={{ gap: 10 }}><Skeleton width="40%" height={16} /><Skeleton width="60%" height={44} /><Skeleton width="100%" height={64} /><Skeleton width="100%" height={52} /></View>
      </Card>
    );
  }
  if (error || !cur || !today) {
    return (
      <Card accessibilityLabel={t("home.weather")}>
        <Icons.weatherCloud size={22} color={color.textPlaceholder} />
        <Text variant="caption" tone="textSecondary" style={{ marginTop: 8 }}>{t("home.weather")} · {place}</Text>
        <Text variant="bodySm" tone="textSecondary">{t("weather.unavailable")}</Text>
        {eta ? <EtaBlock {...{ eta, dep, setDep, t, intl }} /> : null}
      </Card>
    );
  }

  const metrics: { key: string; icon: React.ReactNode; label: string; value: string; sub?: string; bar?: number }[] = [
    { key: "wind", icon: <LiveIcon kind="wind"><Icons.wind size={22} color={color.secondary} weight="duotone" /></LiveIcon>, label: t("weather.wind"), value: `${cur.windKmh ?? "–"} km/h`, sub: `${cur.windDir != null ? windDirLabel(t, cur.windDir) : ""}${cur.gustKmh ? ` · ${t("weather.gusts", { v: cur.gustKmh })}` : ""}` },
    { key: "hum", icon: <LiveIcon kind="humidity"><Icons.humidity size={22} color={color.secondary} weight="duotone" /></LiveIcon>, label: t("weather.humidity"), value: `${cur.humidity ?? "–"}%`, bar: cur.humidity },
    { key: "rain", icon: <LiveIcon kind="rain"><Icons.weatherDrizzle size={22} color={color.secondary} weight="duotone" /></LiveIcon>, label: t("weather.rainChance"), value: today.rainProb != null ? `${today.rainProb}%` : "–", sub: today.precipSum != null ? `${today.precipSum} mm` : undefined, bar: today.rainProb ?? undefined },
    { key: "uv", icon: <LiveIcon kind="uv"><Icons.uv size={22} color={color.primaryHover} weight="duotone" /></LiveIcon>, label: t("weather.uv"), value: today.uvMax != null ? String(Math.round(today.uvMax)) : "–", sub: today.uvMax != null ? uvLabel(t, today.uvMax) : undefined },
    { key: "cloud", icon: <LiveIcon kind="cloud"><Icons.weatherCloud size={22} color={color.secondary} weight="duotone" /></LiveIcon>, label: t("weather.cloud"), value: `${cur.cloud ?? "–"}%`, bar: cur.cloud },
    { key: "press", icon: <LiveIcon kind="pressure"><Icons.pressure size={22} color={color.secondary} weight="duotone" /></LiveIcon>, label: t("weather.pressure"), value: `${cur.pressure ?? "–"} hPa` },
  ];

  return (
    <Card padded={false} accessibilityLabel={t("home.weather")}>
      <View style={{ padding: space[4], gap: space[4] }}>
        {/* Hora local + estado */}
        <Reveal>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text variant="caption" tone="textSecondary" numberOfLines={1}>{t("home.weather")} · {place}</Text>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 4 }}>
                {weatherKind(cur.code) ? <LiveIcon kind={weatherKind(cur.code)!} size={44}><WeatherIcon code={cur.code} size={44} /></LiveIcon> : <WeatherIcon code={cur.code} size={44} />}
                <Text variant="numberLg" tone="textPrimary" style={{ fontSize: 46, lineHeight: 50 }} accessibilityLabel={`${cur.temp} °C`}>{cur.temp}°</Text>
              </View>
              <Text variant="bodySm" tone="textPrimary" style={{ marginTop: 2 }}>{weatherLabel(t, cur.code)}{cur.feels != null ? ` · ${t("weather.feels", { t: cur.feels })}` : ""}</Text>
              <Text variant="caption" tone="textSecondary">{today.tMin}° / {today.tMax}°</Text>
            </View>
            <View style={styles.clock} accessibilityLabel={`${t("weather.localTime")} ${fmtHM(nowMin)}`}>
              <Icons.clock size={16} color={color.primary} weight="duotone" />
              <Text variant="number" tone="white" style={{ fontSize: 26, lineHeight: 30 }}>{fmtHM(nowMin)}</Text>
              <Text variant="micro" style={{ color: alpha(color.white, 0.7) }}>{t("weather.localTime")}</Text>
              {tzDiffH !== 0 ? <Text variant="micro" style={{ color: color.primary }}>{t("weather.hourDiff", { n: tzDiffH > 0 ? `+${tzDiffH}` : tzDiffH })}</Text> : null}
            </View>
          </View>
        </Reveal>

        {/* Métricas */}
        <Reveal index={1}>
          <View style={styles.grid}>
            {metrics.map((m) => (
              <View key={m.key} style={styles.metric} accessible accessibilityLabel={`${m.label}: ${m.value}${m.sub ? `, ${m.sub}` : ""}`}>
                <View style={styles.metricHead}>
                  {m.icon}
                  <Text variant="micro" tone="textSecondary" numberOfLines={1} style={{ flex: 1 }}>{m.label}</Text>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Text variant="h4" tone="textPrimary" numberOfLines={1}>{m.value}</Text>
                  {m.key === "wind" && cur.windDir != null ? (
                    <View style={{ transform: [{ rotate: `${(cur.windDir + 180) % 360}deg` }] }}><Icons.arrowUp size={16} color={color.secondary} weight="bold" /></View>
                  ) : null}
                </View>
                {m.sub ? <Text variant="micro" tone="textSecondary" numberOfLines={1} style={{ letterSpacing: 0 }}>{m.sub}</Text> : null}
                {m.bar != null ? <View style={styles.track}><ProgressFill value={m.bar} color={color.secondary} height={4} radius={2} /></View> : null}
              </View>
            ))}
          </View>
        </Reveal>

        {/* Sol */}
        <Reveal index={2}>
          <View style={styles.sun}>
            <View style={styles.sunItem}><LiveIcon kind="sunrise"><Icons.sunrise size={22} color={color.primaryHover} weight="duotone" /></LiveIcon><View><Text variant="micro" tone="textSecondary">{t("weather.sunrise")}</Text><Text variant="h5" tone="textPrimary">{today.sunrise}</Text></View></View>
            <View style={styles.sunItem}><LiveIcon kind="sunset"><Icons.sunset size={22} color={color.primaryHover} weight="duotone" /></LiveIcon><View><Text variant="micro" tone="textSecondary">{t("weather.sunset")}</Text><Text variant="h5" tone="textPrimary">{today.sunset}</Text></View></View>
          </View>
        </Reveal>

        {/* Próximas horas */}
        {hours.length ? (
          <Reveal index={3}>
            <Text variant="label" tone="textPrimary" style={{ marginBottom: 8 }}>{t("weather.next12h")}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {hours.map((h, i) => (
                <View key={h.time} style={[styles.hour, i === 0 && { borderColor: color.secondary, backgroundColor: color.surfaceSecondary }]} accessible accessibilityLabel={`${h.time.slice(11, 16)}, ${h.temp}°, ${weatherLabel(t, h.code)}`}>
                  <Text variant="caption" tone={i === 0 ? "secondaryStrong" : "textSecondary"}>{i === 0 ? t("weather.now") : h.time.slice(11, 16)}</Text>
                  <WeatherIcon code={h.code} size={22} />
                  <Text variant="h5" tone="textPrimary">{h.temp}°</Text>
                  <Text variant="micro" tone={(h.rainProb ?? 0) >= 40 ? "secondaryStrong" : "textSecondary"} style={{ letterSpacing: 0 }}>{h.rainProb != null ? `${h.rainProb}%` : "–"}</Text>
                  <Text variant="micro" tone="textSecondary" style={{ letterSpacing: 0 }}>{h.windKmh} km/h</Text>
                </View>
              ))}
            </ScrollView>
          </Reveal>
        ) : null}

        {/* Conselhos do dia */}
        <Reveal index={4}>
          <View style={{ gap: 6 }}>
            {tips.map((k) => (
              <View key={k} style={styles.tip}>
                {k === "weather.tipOk" ? <Icons.done size={18} color={color.success} weight="fill" /> : <Icons.warning size={18} color={color.warning} weight="fill" />}
                <Text variant="bodySm" tone="textPrimary" style={{ flex: 1 }}>{t(k)}</Text>
              </View>
            ))}
          </View>
        </Reveal>
      </View>

      {/* Previsão de chegada */}
      {eta ? <View style={styles.etaWrap}><EtaBlock {...{ eta, dep, setDep, t, intl }} /></View> : null}

      <Text variant="micro" tone="textSecondary" style={styles.foot}>{t("weather.source")} · {t("weather.updated", { time: updatedAt })}</Text>
    </Card>
  );
}

type Eta = { walking: boolean; minutes: number; arrive: number; sunsetGap: number | null; km: number };

function EtaBlock({ eta, dep, setDep, t, intl }: { eta: Eta; dep: string; setDep: (v: string) => void; t: (k: string, v?: Record<string, string | number>) => string; intl: string }) {
  const late = eta.sunsetGap != null && eta.sunsetGap < 0;
  return (
    <View style={styles.eta} accessible={false}>
      <View style={styles.rowBetween}>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Icons.eta size={18} color={color.primary} weight="fill" />
            <Text variant="label" style={{ color: alpha(color.white, 0.85) }}>{eta.walking ? t("weather.eta") : t("weather.etaIfLeave", { time: dep })}</Text>
          </View>
          <Text variant="numberLg" tone="white" style={{ fontSize: 40, lineHeight: 44, marginTop: 2 }} accessibilityLabel={`${t("weather.eta")} ${fmtHM(eta.arrive)}`}>{fmtHM(eta.arrive)}</Text>
          <Text variant="caption" style={{ color: alpha(color.white, 0.8) }}>{t("weather.arrivesIn", { dur: formatDuration(Math.round(eta.minutes)) })} · {t("weather.kmLeft", { km: formatKm(eta.km, intl) })}</Text>
        </View>
      </View>
      {eta.sunsetGap != null ? (
        <View style={{ marginTop: 10, flexDirection: "row" }}>
          <Badge tone={late ? "warning" : "success"} label={late ? t("weather.afterSunset", { dur: formatDuration(Math.abs(Math.round(eta.sunsetGap))) }) : t("weather.daylightLeft", { dur: formatDuration(Math.round(eta.sunsetGap)) })} />
        </View>
      ) : null}
      {!eta.walking ? (
        <View style={{ marginTop: 12 }}>
          <Text variant="micro" style={{ color: alpha(color.white, 0.7), marginBottom: 6 }}>{t("weather.leaveAt")}</Text>
          <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
            {DEPARTURES.map((d) => (
              <PressableScale key={d} accessibilityRole="radio" accessibilityState={{ checked: dep === d }} accessibilityLabel={d} onPress={() => setDep(d)} style={[styles.depChip, dep === d && { backgroundColor: color.primary, borderColor: color.primary }]}>
                <Text variant="label" style={{ color: dep === d ? color.textPrimary : color.white }}>{d}</Text>
              </PressableScale>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12 },
  clock: { backgroundColor: color.surfaceDark, borderRadius: radius.lg, paddingVertical: 10, paddingHorizontal: 14, alignItems: "center", gap: 2, minWidth: 96 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  metric: { flexBasis: "31%", flexGrow: 1, minWidth: 96, backgroundColor: color.surfaceMuted, borderRadius: radius.md, padding: 10, gap: 4 },
  metricHead: { flexDirection: "row", alignItems: "center", gap: 6 },
  track: { height: 4, borderRadius: 2, backgroundColor: color.track, overflow: "hidden", marginTop: 2 },
  sun: { flexDirection: "row", gap: 8 },
  sunItem: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: color.primarySoft, borderRadius: radius.md, padding: 10 },
  hour: { width: 74, alignItems: "center", gap: 4, paddingVertical: 10, borderRadius: radius.md, borderWidth: 1, borderColor: color.border, backgroundColor: color.white },
  tip: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: color.surfaceMuted, borderRadius: radius.sm, padding: 10 },
  etaWrap: { paddingHorizontal: space[2], paddingBottom: space[2] },
  eta: { backgroundColor: color.surfaceDark, borderRadius: radius.lg, padding: space[4] },
  depChip: { minHeight: 44, paddingHorizontal: 16, alignItems: "center", justifyContent: "center", borderRadius: 22, borderWidth: 1, borderColor: alpha(color.white, 0.35) },
  foot: { paddingHorizontal: space[4], paddingBottom: space[3], paddingTop: space[1] },
});
