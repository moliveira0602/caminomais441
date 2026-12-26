import { useMemo, useState } from "react";
import { View, type LayoutChangeEvent } from "react-native";
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop, Text as SvgText } from "react-native-svg";
import { color, font } from "@/theme";
import { Text } from "./ui";

/**
 * Perfil de elevação real (Copernicus DEM via Open-Meteo), amostrado a cada 250 m.
 * `progressM` desenha a parte já percorrida e a posição atual.
 */
export function ElevationChart({ profile, height = 92, progressM, label, compact }: { profile: [number, number][]; height?: number; progressM?: number | null; label: string; compact?: boolean }) {
  const [w, setW] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width);
  const padL = compact ? 26 : 30, padB = compact ? 4 : 16, padT = 6;

  const geo = useMemo(() => {
    if (!profile.length || !w) return null;
    const maxD = profile.at(-1)![0] || 1;
    const els = profile.map((p) => p[1]);
    const rawMin = Math.min(...els), rawMax = Math.max(...els);
    const min = Math.max(0, Math.floor(rawMin / 50) * 50), max = Math.ceil((rawMax + 10) / 50) * 50;
    const iw = w - padL - 2, ih = height - padB - padT;
    const x = (d: number) => padL + (d / maxD) * iw;
    const y = (e: number) => padT + ih - ((e - min) / (max - min || 1)) * ih;
    const line = profile.map((p, i) => `${i ? "L" : "M"}${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join("");
    const area = `${line}L${x(maxD).toFixed(1)},${padT + ih}L${padL},${padT + ih}Z`;
    let doneLine: string | null = null, dot: { cx: number; cy: number } | null = null;
    if (progressM != null && progressM > 0) {
      const pts = profile.filter((p) => p[0] <= progressM);
      if (pts.length > 1) doneLine = pts.map((p, i) => `${i ? "L" : "M"}${x(p[0]).toFixed(1)},${y(p[1]).toFixed(1)}`).join("");
      const last = pts.at(-1);
      if (last) dot = { cx: x(last[0]), cy: y(last[1]) };
    }
    return { line, area, min, max, mid: Math.round((min + max) / 2 / 10) * 10, y, doneLine, dot, ih, maxKm: maxD / 1000, x };
  }, [profile, w, height, progressM, padL, padB]);

  if (!profile.length) return null;
  const summary = `${label}: ${Math.min(...profile.map((p) => p[1]))}–${Math.max(...profile.map((p) => p[1]))} m`;

  return (
    <View onLayout={onLayout} accessible accessibilityRole="image" accessibilityLabel={summary} style={{ height }}>
      {geo ? (
        <Svg width={w} height={height}>
          <Defs>
            <LinearGradient id="elev" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={color.secondary} stopOpacity={0.22} />
              <Stop offset="1" stopColor={color.secondary} stopOpacity={0.02} />
            </LinearGradient>
          </Defs>
          {[geo.min, geo.mid, geo.max].map((v) => (
            <Line key={v} x1={padL} x2={w} y1={geo.y(v)} y2={geo.y(v)} stroke={color.border} strokeWidth={1} strokeDasharray={v === geo.min ? undefined : "3,4"} />
          ))}
          {[geo.min, geo.max].map((v) => (
            <SvgText key={`l${v}`} x={padL - 5} y={geo.y(v) + 3.5} fontSize={9.5} fill={color.textSecondary} textAnchor="end" fontFamily={font.medium}>{String(v)}</SvgText>
          ))}
          <Path d={geo.area} fill="url(#elev)" />
          <Path d={geo.line} stroke={color.secondary} strokeWidth={2} fill="none" strokeLinejoin="round" />
          {geo.doneLine ? <Path d={geo.doneLine} stroke={color.primary} strokeWidth={3} fill="none" strokeLinejoin="round" /> : null}
          {geo.dot ? <Circle cx={geo.dot.cx} cy={geo.dot.cy} r={5} fill={color.secondary} stroke={color.white} strokeWidth={2} /> : null}
          {!compact
            ? [0, 0.5, 1].map((f) => (
                <SvgText key={f} x={geo.x(geo.maxKm * 1000 * f)} y={height - 2} fontSize={9.5} fill={color.textSecondary} textAnchor={f === 0 ? "start" : f === 1 ? "end" : "middle"} fontFamily={font.medium}>
                  {`${(geo.maxKm * f).toFixed(f === 0 ? 0 : 1)} km`}
                </SvgText>
              ))
            : null}
        </Svg>
      ) : (
        <Text variant="caption" tone="textSecondary">…</Text>
      )}
    </View>
  );
}
