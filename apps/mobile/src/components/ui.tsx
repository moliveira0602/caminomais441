/**
 * Camino+ — biblioteca de componentes nativa (iOS, Android, Web via react-native-web).
 * Documentação de variantes e estados: DESIGN_SYSTEM.md.
 */
import type { ReactNode } from "react";
import {
  ActivityIndicator, Pressable, ScrollView, StyleSheet, Text as RNText, TextInput, View,
  type PressableProps, type StyleProp, type TextInputProps, type TextProps as RNTextProps, type TextStyle, type ViewStyle,
} from "react-native";
import { Icons } from "@/components/icon";
import { color, radius, shadow, space, type, type TypeVariant, HIT } from "@/theme";

/* ───────────── Text ───────────── */
export type TextProps = RNTextProps & { variant?: TypeVariant; tone?: keyof typeof color | "white"; align?: TextStyle["textAlign"] };
export function Text({ variant = "body", tone = "ink", align, style, ...rest }: TextProps) {
  return <RNText maxFontSizeMultiplier={1.8} style={[type[variant], { color: tone === "white" ? "#fff" : color[tone], textAlign: align }, style]} {...rest} />;
}

/* ───────────── Button ───────────── */
export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "shell" | "inverse" | "glass";
type ButtonProps = Omit<PressableProps, "style" | "children"> & {
  label: string; variant?: ButtonVariant; size?: "sm" | "md" | "lg"; icon?: ReactNode; loading?: boolean; block?: boolean; style?: StyleProp<ViewStyle>;
};
const btnBg: Record<ButtonVariant, [string, string]> = {
  primary: [color.blue600, color.blue700], secondary: [color.blue50, color.blue100], outline: ["#fff", color.blue50],
  ghost: ["transparent", "rgba(8,39,71,0.06)"], danger: [color.danger, "#A8202E"], shell: [color.shell500, color.shell600], inverse: ["#fff", "#EEF2F7"], glass: ["rgba(255,255,255,0.12)", "rgba(255,255,255,0.2)"],
};
const btnFg: Record<ButtonVariant, string> = {
  primary: "#fff", secondary: color.blue700, outline: color.blue600, ghost: color.navy900, danger: "#fff", shell: color.navy950, inverse: color.navy900, glass: "#fff",
};
const btnH = { sm: 38, md: 46, lg: 54 };
export function Button({ label, variant = "primary", size = "md", icon, loading, block, disabled, style, ...rest }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.btn,
        { height: btnH[size], paddingHorizontal: size === "sm" ? 14 : 20, borderRadius: size === "lg" ? 13 : size === "md" ? 11 : 9, backgroundColor: btnBg[variant][pressed ? 1 : 0] },
        variant === "outline" && { borderWidth: 1.5, borderColor: color.blue600 },
        variant === "primary" && !disabled && shadow.card,
        block && { alignSelf: "stretch" },
        (disabled || loading) && { opacity: 0.5 },
        pressed && { transform: [{ scale: 0.985 }] },
        style,
      ]}
      {...rest}
    >
      {loading ? <ActivityIndicator color={btnFg[variant]} size="small" /> : icon}
      <Text variant={size === "sm" ? "label" : "button"} style={{ color: btnFg[variant] }} numberOfLines={1}>{label}</Text>
    </Pressable>
  );
}

export function IconButton({ label, onPress, children, tone = "default", style }: { label: string; onPress?: () => void; children: ReactNode; tone?: "default" | "inverse" | "surface"; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconBtn,
        tone === "surface" && [{ backgroundColor: "#fff" }, shadow.raised],
        pressed && { backgroundColor: tone === "inverse" ? "rgba(255,255,255,0.12)" : "rgba(8,39,71,0.07)" },
        style,
      ]}
    >
      {children}
    </Pressable>
  );
}

/* ───────────── Card ───────────── */
export function Card({ children, style, onPress, accessibilityLabel, padded = true }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; accessibilityLabel?: string; padded?: boolean }) {
  const base = [styles.card, padded && { padding: space[4] }, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress} style={({ pressed }) => [base, pressed && { transform: [{ scale: 0.985 }], backgroundColor: "#FAFBFD" }]}>
      {children}
    </Pressable>
  );
}

/* ───────────── Badge ───────────── */
export type BadgeTone = "neutral" | "blue" | "success" | "warning" | "danger" | "shell" | "demo";
const badgeC: Record<BadgeTone, [string, string]> = {
  neutral: ["#EEF1F5", color.inkSoft], blue: [color.blue100, color.blue700], success: [color.successBg, color.success],
  warning: [color.warningBg, color.warning], danger: [color.dangerBg, color.danger], shell: [color.shell100, color.shellInk], demo: [color.demoBg, color.demo],
};
export function Badge({ label, tone = "neutral", icon }: { label: string; tone?: BadgeTone; icon?: ReactNode }) {
  return (
    <View style={[styles.badge, { backgroundColor: badgeC[tone][0] }]}>
      {icon}
      <Text variant="micro" style={{ color: badgeC[tone][1], textTransform: "uppercase" }}>{label}</Text>
    </View>
  );
}

/* ───────────── Chips (filtros) ───────────── */
export function Chips<T extends string>({ options, value, onChange, label, style }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string; style?: StyleProp<ViewStyle> }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityRole="radiogroup" accessibilityLabel={label} contentContainerStyle={[{ gap: space[2], paddingHorizontal: space[4] }]} style={style}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            onPress={() => onChange(o.value)}
            style={[styles.chip, active ? [{ backgroundColor: color.blue600, borderColor: color.blue600 }, shadow.card] : null]}
          >
            <Text variant="label" style={{ color: active ? "#fff" : color.navy900 }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/** Seletor múltiplo (onboarding, filtros). */
export function ToggleChip({ label, selected, onPress, icon }: { label: string; selected: boolean; onPress: () => void; icon?: ReactNode }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={[styles.toggle, selected && { borderColor: color.blue600, backgroundColor: color.blue50 }]}
    >
      {icon}
      <Text variant="h6" style={{ color: selected ? color.blue700 : color.navy900, flexShrink: 1 }}>{label}</Text>
    </Pressable>
  );
}

/* ───────────── Tabs segmentadas ───────────── */
export function Segmented<T extends string>({ tabs, value, onChange, label }: { tabs: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <View accessibilityRole="tablist" accessibilityLabel={label} style={styles.segment}>
      {tabs.map((t) => {
        const active = t.value === value;
        return (
          <Pressable key={t.value} accessibilityRole="tab" accessibilityState={{ selected: active }} onPress={() => onChange(t.value)} style={[styles.segmentItem, active && [{ backgroundColor: "#fff" }, shadow.card]]}>
            <Text variant="label" style={{ color: active ? color.navy900 : color.muted }}>{t.label}</Text>
            {active ? <View style={styles.segmentLine} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

/* ───────────── Progresso ───────────── */
export function ProgressBar({ value, label, tone = "shell", height = 8 }: { value: number; label: string; tone?: "shell" | "blue" | "success"; height?: number }) {
  const v = Math.max(0, Math.min(100, value));
  const fill = { shell: color.shell500, blue: color.blue600, success: color.success }[tone];
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: Math.round(v) }} style={{ height, borderRadius: height, backgroundColor: "#E6EBF2", overflow: "hidden" }}>
      <View style={{ width: `${v}%`, height: "100%", borderRadius: height, backgroundColor: fill }} />
    </View>
  );
}

/* ───────────── Stat ───────────── */
export function Stat({ value, label, emphasis, align = "left", inverse }: { value: string; label: string; emphasis?: boolean; align?: "left" | "center"; inverse?: boolean }) {
  return (
    <View style={{ minWidth: 0, alignItems: align === "center" ? "center" : "flex-start" }}>
      <Text variant={emphasis ? "numberLg" : "number"} tone={inverse ? "white" : "navy900"}>{value}</Text>
      <Text variant="caption" tone={inverse ? "blue100" : "muted"}>{label}</Text>
    </View>
  );
}

/* ───────────── Campos ───────────── */
export function Field({ label, hint, error, ...rest }: TextInputProps & { label?: string; hint?: string; error?: string }) {
  return (
    <View style={{ gap: 6 }}>
      {label ? <Text variant="label" tone="navy900">{label}</Text> : null}
      <TextInput
        placeholderTextColor={color.neutral400}
        accessibilityLabel={label}
        style={[styles.input, rest.multiline && { height: undefined, minHeight: 120, paddingTop: 12, textAlignVertical: "top" }, error ? { borderColor: color.danger } : null]}
        {...rest}
      />
      {error ? <Text variant="caption" tone="danger">{error}</Text> : hint ? <Text variant="caption" tone="muted">{hint}</Text> : null}
    </View>
  );
}

/* ───────────── Secções e estados ───────────── */
export function SectionTitle({ title, action, style }: { title: string; action?: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginBottom: space[2.5] }, style]}>
      <Text variant="h4" tone="navy900" accessibilityRole="header">{title}</Text>
      {action}
    </View>
  );
}

export function EmptyState({ title, body, icon, action }: { title: string; body?: string; icon?: ReactNode; action?: ReactNode }) {
  return (
    <View style={{ alignItems: "center", paddingVertical: space[10], paddingHorizontal: space[6] }}>
      <View style={styles.emptyIcon}>{icon ?? <Icons.empty size={24} color={color.blue600} />}</View>
      <Text variant="h4" tone="navy900" align="center">{title}</Text>
      {body ? <Text variant="bodySm" tone="muted" align="center" style={{ marginTop: 4, maxWidth: 300 }}>{body}</Text> : null}
      {action ? <View style={{ marginTop: space[4] }}>{action}</View> : null}
    </View>
  );
}

export function Notice({ children, tone = "blue", icon }: { children: ReactNode; tone?: "blue" | "warning" | "neutral" | "danger" | "demo"; icon?: ReactNode }) {
  const c = { blue: [color.blue50, color.blue100, color.blue600], warning: [color.warningBg, "#F4DEB5", color.warning], neutral: ["#F1F4F8", color.line, color.muted], danger: [color.dangerBg, "#F5C6CB", color.danger], demo: [color.demoBg, "#E9D5FF", color.demo] }[tone];
  return (
    <View style={[styles.notice, { backgroundColor: c[0], borderColor: c[1] }]}>
      {icon ?? (tone === "warning" || tone === "danger" ? <Icons.warning size={16} color={c[2]} style={{ marginTop: 2 }} /> : <Icons.info size={16} color={c[2]} style={{ marginTop: 2 }} />)}
      <View style={{ flex: 1 }}>{typeof children === "string" ? <Text variant="caption" tone="inkSoft" style={{ lineHeight: 17 }}>{children}</Text> : children}</View>
    </View>
  );
}

export function Skeleton({ width, height = 14, style }: { width?: number | `${number}%`; height?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ width: width ?? "100%", height, borderRadius: 6, backgroundColor: "#E9EEF4" }, style]} />;
}

export function Divider({ inset = 0 }: { inset?: number }) {
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: color.line, marginLeft: inset }} />;
}

/** Linha de lista: ícone, título, subtítulo, acessório. */
export function ListRow({ icon, title, subtitle, right, onPress, accessibilityLabel }: { icon?: ReactNode; title: string; subtitle?: string; right?: ReactNode; onPress?: () => void; accessibilityLabel?: string }) {
  const body = (
    <>
      {icon ? <View style={styles.rowIcon}>{icon}</View> : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="h6" tone="navy900" numberOfLines={2}>{title}</Text>
        {subtitle ? <Text variant="caption" tone="muted" numberOfLines={2} style={{ marginTop: 1 }}>{subtitle}</Text> : null}
      </View>
      {right}
    </>
  );
  if (!onPress) return <View style={styles.row}>{body}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? title} onPress={onPress} style={({ pressed }) => [styles.row, pressed && { backgroundColor: "#F6F8FB" }]}>
      {body}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  iconBtn: { width: HIT, height: HIT, borderRadius: HIT / 2, alignItems: "center", justifyContent: "center" },
  card: { backgroundColor: color.surface, borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: "rgba(203,213,225,0.7)", ...shadow.card },
  badge: { flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start", borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2.5 },
  chip: { height: 36, paddingHorizontal: 14, borderRadius: 9, borderWidth: 1, borderColor: color.line, backgroundColor: "#fff", alignItems: "center", justifyContent: "center" },
  toggle: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 52, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 1.5, borderColor: color.line, backgroundColor: "#fff" },
  segment: { flexDirection: "row", backgroundColor: "#EEF1F5", borderRadius: 10, padding: 3 },
  segmentItem: { flex: 1, height: 36, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  segmentLine: { position: "absolute", bottom: 3, left: "30%", right: "30%", height: 2, borderRadius: 2, backgroundColor: color.blue600 },
  input: { height: 50, borderRadius: 11, borderWidth: 1, borderColor: color.lineStrong, backgroundColor: "#fff", paddingHorizontal: 14, fontSize: 16, fontFamily: "Inter_400Regular", color: color.ink },
  emptyIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: color.blue50, alignItems: "center", justifyContent: "center", marginBottom: 12 },
  notice: { flexDirection: "row", gap: 9, borderRadius: 11, borderWidth: 1, padding: 11 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, paddingHorizontal: space[4], minHeight: 56 },
  rowIcon: { width: 40, height: 40, borderRadius: 10, backgroundColor: color.blue50, alignItems: "center", justifyContent: "center" },
});
