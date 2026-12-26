import { View } from "react-native";
import { Icons } from "@/components/icon";
import { Card, Skeleton, Text } from "./ui";
import { useWeather } from "@/hooks/use-weather";
import { useT } from "@/i18n";
import { color } from "@/theme";
import type { LiveKind } from "@/motion";

export function WeatherIcon({ code, size = 20 }: { code: number; size?: number }) {
  const p = { size, color: color.textPrimary };
  if (code === 0) return <Icons.weatherSun {...p} color={color.primaryHover} />;
  if (code <= 2) return <Icons.weather {...p} />;
  if (code === 3) return <Icons.weatherCloud {...p} />;
  if (code <= 48) return <Icons.weatherFog {...p} />;
  if (code <= 57) return <Icons.weatherDrizzle {...p} />;
  if (code <= 67 || (code >= 80 && code <= 82)) return <Icons.weatherRain {...p} />;
  if (code <= 77) return <Icons.weatherSnow {...p} />;
  return <Icons.weatherStorm {...p} />;
}

/** Movimento do ícone grande conforme o estado do tempo (código WMO). */
export function weatherKind(code: number): LiveKind | null {
  if (code === 0) return "sun";
  if (code <= 3) return "cloud";
  if (code <= 48) return "fog";
  if (code <= 67 || (code >= 80 && code <= 82)) return "rain";
  if (code <= 77 || (code >= 85 && code <= 86)) return "snow";
  if (code >= 95) return "storm";
  return null;
}

export function weatherLabel(t: (k: string) => string, code: number) {
  const known = [0, 1, 2, 3, 45, 48, 51, 53, 55, 61, 63, 65, 71, 73, 75, 80, 81, 82, 95, 96, 99];
  const nearest = known.reduce((a, b) => (Math.abs(b - code) < Math.abs(a - code) ? b : a), 0);
  return t(`weather.${nearest}`);
}

/** Widget meteorológico com dados reais (Open-Meteo) para o destino da etapa. */
export function WeatherCard({ lat, lon, place }: { lat: number; lon: number; place: string }) {
  const { t } = useT();
  const { data, loading, error } = useWeather(lat, lon, place);
  const today = data?.daily[0];
  return (
    <Card accessibilityLabel={t("home.weather")}>
      {loading ? (
        <View style={{ gap: 8 }}>
          <Skeleton width={22} height={22} />
          <Skeleton width="70%" />
          <Skeleton width="50%" />
        </View>
      ) : error || !today ? (
        <>
          <Icons.weatherCloud size={20} color={color.textPlaceholder} />
          <Text variant="caption" tone="textSecondary" style={{ marginTop: 8 }}>{t("home.weather")} · {place}</Text>
          <Text variant="caption" tone="textSecondary">{t("weather.unavailable")}</Text>
        </>
      ) : (
        <>
          <WeatherIcon code={data!.current?.code ?? today.code} />
          <Text variant="caption" tone="textSecondary" style={{ marginTop: 8 }} numberOfLines={1}>{t("home.weather")} · {place}</Text>
          <Text variant="h5" tone="textPrimary">{data!.current ? `${data!.current.temp} °C · ` : ""}{today.tMin}–{today.tMax}°</Text>
          <Text variant="caption" tone="textSecondary" numberOfLines={1}>
            {weatherLabel(t, today.code)}{today.rainProb != null ? ` · ${t("weather.rain", { p: today.rainProb })}` : ""}
          </Text>
        </>
      )}
    </Card>
  );
}
