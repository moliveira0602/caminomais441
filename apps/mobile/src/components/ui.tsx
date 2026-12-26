/**
 * Camino+ — biblioteca de componentes nativa (iOS, Android, Web via react-native-web).
 * Documentação de variantes e estados: DESIGN_SYSTEM.md.
 */
import type { ReactNode } from "react";
import {
  ActivityIndicator, ScrollView, StyleSheet, Text as RNText, TextInput, View,
  type PressableProps, type StyleProp, type TextInputProps, type TextProps as RNTextProps, type TextStyle, type ViewStyle,
} from "react-native";
import { Icons } from "@/components/icon";
import { alpha, color, font, radius, shadow, space, type, type TypeVariant, HIT } from "@/theme";

/* ───────────── Text ───────────── */
import { PressableScale, ProgressFill, type PressableScaleProps } from "@/motion";

export type TextProps = RNTextProps & { variant?: TypeVariant; tone?: keyof typeof color; align?: TextStyle["textAlign"] };
export function Text({ variant = "body", tone = "textPrimary", align, style, ...rest }: TextProps) {
  return <RNText maxFontSizeMultiplier={1.8} style={[type[variant], { color: color[tone], textAlign: align }, style]} {...rest} />;
}

/* ───────────── Button ───────────── */
export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "shell" | "inverse" | "glass";
type ButtonProps = Omit<PressableScaleProps, "style" | "children"> & {
  label: string; variant?: ButtonVariant; size?: "sm" | "md" | "lg"; icon?: ReactNode; loading?: boolean; block?: boolean; style?: StyleProp<ViewStyle>;
};
/** [normal, premido]. A ação principal é sempre Camino Gold com texto Forest Black (8,3:1). */
const btnBg: Record<ButtonVariant, [string, string]> = {
  primary: [color.primary, color.primaryHover],
  shell: [color.primary, color.primaryHover],
  secondary: [color.surfaceSecondary, color.surfaceSecondaryHover],
  outline: [color.surface, color.surfaceMuted],
  ghost: ["transparent", alpha(color.surfaceDark, 0.06)],
  danger: [color.danger, color.dangerText],
  inverse: [color.surface, color.surfaceMuted],
  glass: [alpha(color.white, 0.14), alpha(color.white, 0.24)],
};
const btnFg: Record<ButtonVariant, string> = {
  primary: color.primaryForeground, shell: color.primaryForeground, secondary: color.textPrimary, outline: color.textPrimary,
  ghost: color.textPrimary, danger: color.white, inverse: color.textPrimary, glass: color.white,
};
const btnH = { sm: 40, md: 48, lg: 56 };
export function Button({ label, variant = "primary", size = "md", icon, loading, block, disabled, style, ...rest }: ButtonProps) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.btn,
        { height: btnH[size], paddingHorizontal: size === "sm" ? 14 : 20, borderRadius: radius.md, backgroundColor: btnBg[variant][pressed ? 1 : 0] },
        variant === "outline" && { borderWidth: 1.5, borderColor: color.secondary },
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
    </PressableScale>
  );
}

export function IconButton({ label, onPress, children, tone = "default", style }: { label: string; onPress?: () => void; children: ReactNode; tone?: "default" | "inverse" | "surface"; style?: StyleProp<ViewStyle> }) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconBtn,
        tone === "surface" && [{ backgroundColor: color.white }, shadow.raised],
        pressed && { backgroundColor: tone === "inverse" ? alpha(color.white, 0.12) : alpha(color.surfaceDark, 0.07) },
        style,
      ]}
    >
      {children}
    </PressableScale>
  );
}

/* ───────────── Card ───────────── */
export function Card({ children, style, onPress, accessibilityLabel, padded = true }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; accessibilityLabel?: string; padded?: boolean }) {
  const base = [styles.card, padded && { padding: space[4] }, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <PressableScale scaleTo={0.98} accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress} style={({ pressed }) => [base, pressed && { transform: [{ scale: 0.985 }], backgroundColor: color.surfaceMuted }]}>
      {children}
    </PressableScale>
  );
}

/* ───────────── Badge ───────────── */
export type BadgeTone = "neutral" | "brand" | "success" | "warning" | "danger" | "shell" | "demo";
const badgeC: Record<BadgeTone, [string, string]> = {
  neutral: [color.surfaceMuted, color.textSecondary], brand: [color.surfaceSecondary, color.secondaryStrong], success: [color.successBg, color.successText],
  warning: [color.warningBg, color.warningText], danger: [color.dangerBg, color.dangerText], shell: [color.primarySoft, color.primaryInk], demo: [color.demoBg, color.demo],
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
          <PressableScale
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            onPress={() => onChange(o.value)}
            style={[styles.chip, active ? [{ backgroundColor: color.secondary, borderColor: color.secondary }, shadow.card] : null]}
          >
            <Text variant="label" style={{ color: active ? color.white : color.textPrimary }}>{o.label}</Text>
          </PressableScale>
        );
      })}
    </ScrollView>
  );
}

/** Seletor múltiplo (onboarding, filtros). */
export function ToggleChip({ label, selected, onPress, icon }: { label: string; selected: boolean; onPress: () => void; icon?: ReactNode }) {
  return (
    <PressableScale
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={[styles.toggle, selected && { borderColor: color.secondary, backgroundColor: color.surfaceSecondary }]}
    >
      {icon}
      <Text variant="h6" style={{ color: selected ? color.secondaryStrong : color.textPrimary, flexShrink: 1 }}>{label}</Text>
    </PressableScale>
  );
}

/* ───────────── Tabs segmentadas ───────────── */
export function Segmented<T extends string>({ tabs, value, onChange, label }: { tabs: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <View accessibilityRole="tablist" accessibilityLabel={label} style={styles.segment}>
      {tabs.map((t) => {
        const active = t.value === value;
        return (
          <PressableScale key={t.value} accessibilityRole="tab" accessibilityState={{ selected: active }} onPress={() => onChange(t.value)} style={[styles.segmentItem, active && [{ backgroundColor: color.white }, shadow.card]]}>
            <Text variant="label" style={{ color: active ? color.textPrimary : color.textSecondary }}>{t.label}</Text>
            {active ? <View style={styles.segmentLine} /> : null}
          </PressableScale>
        );
      })}
    </View>
  );
}

/* ───────────── Progresso ───────────── */
export function ProgressBar({ value, label, tone = "shell", height = 8, inverse }: { value: number; label: string; /** Sobre painéis escuros: calha escura, para 0 % não parecer cheio. */ inverse?: boolean; tone?: "shell" | "brand" | "success"; height?: number }) {
  const v = Math.max(0, Math.min(100, value));
  const fill = { shell: color.primary, brand: color.secondary, success: color.success }[tone];
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: Math.round(v) }} style={{ height, borderRadius: height, backgroundColor: inverse ? alpha(color.white, 0.18) : color.track, overflow: "hidden" }}>
      <ProgressFill value={v} color={fill} height="100%" radius={height} />
    </View>
  );
}

/* ───────────── Stat ───────────── */
export function Stat({ value, label, emphasis, align = "left", inverse }: { value: string; label: string; emphasis?: boolean; align?: "left" | "center"; inverse?: boolean }) {
  return (
    <View style={{ minWidth: 0, alignItems: align === "center" ? "center" : "flex-start" }}>
      <Text variant={emphasis ? "numberLg" : "number"} tone={inverse ? "white" : "textPrimary"}>{value}</Text>
      <Text variant="caption" tone={inverse ? "onDarkMuted" : "textSecondary"}>{label}</Text>
    </View>
  );
}

/* ───────────── Campos ───────────── */
export function Field({ label, hint, error, ...rest }: TextInputProps & { label?: string; hint?: string; error?: string }) {
  return (
    <View style={{ gap: 6 }}>
      {label ? <Text variant="label" tone="textPrimary">{label}</Text> : null}
      <TextInput
        placeholderTextColor={color.textPlaceholder}
        accessibilityLabel={label}
        style={[styles.input, rest.multiline && { height: undefined, minHeight: 120, paddingTop: 12, textAlignVertical: "top" }, error ? { borderColor: color.danger } : null]}
        {...rest}
      />
      {error ? <Text variant="caption" tone="dangerText">{error}</Text> : hint ? <Text variant="caption" tone="textSecondary">{hint}</Text> : null}
    </View>
  );
}

/* ───────────── Secções e estados ───────────── */
export function SectionTitle({ title, action, style }: { title: string; action?: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", marginBottom: space[2.5] }, style]}>
      <Text variant="h4" tone="textPrimary" accessibilityRole="header">{title}</Text>
      {action}
    </View>
  );
}

export function EmptyState({ title, body, icon, action }: { title: string; body?: string; icon?: ReactNode; action?: ReactNode }) {
  return (
    <View style={{ alignItems: "center", paddingVertical: space[10], paddingHorizontal: space[6] }}>
      <View style={styles.emptyIcon}>{icon ?? <Icons.empty size={24} color={color.secondary} />}</View>
      <Text variant="h4" tone="textPrimary" align="center">{title}</Text>
      {body ? <Text variant="bodySm" tone="textSecondary" align="center" style={{ marginTop: 4, maxWidth: 300 }}>{body}</Text> : null}
      {action ? <View style={{ marginTop: space[4] }}>{action}</View> : null}
    </View>
  );
}

const noticeC = {
  brand: [color.surfaceSecondary, color.surfaceSecondaryHover, color.secondary],
  neutral: [color.surfaceMuted, color.border, color.textSecondary],
  warning: [color.warningBg, color.warningBorder, color.warningText],
  danger: [color.dangerBg, color.dangerBorder, color.dangerText],
  demo: [color.demoBg, color.demoBorder, color.demo],
} as const;
export function Notice({ children, tone = "brand", icon }: { children: ReactNode; tone?: keyof typeof noticeC; icon?: ReactNode }) {
  const c = noticeC[tone];
  return (
    <View style={[styles.notice, { backgroundColor: c[0], borderColor: c[1] }]}>
      {icon ?? (tone === "warning" || tone === "danger" ? <Icons.warning size={16} color={c[2]} style={{ marginTop: 2 }} /> : <Icons.info size={16} color={c[2]} style={{ marginTop: 2 }} />)}
      <View style={{ flex: 1 }}>{typeof children === "string" ? <Text variant="caption" tone="textPrimary" style={{ lineHeight: 20 }}>{children}</Text> : children}</View>
    </View>
  );
}

export function Skeleton({ width, height = 14, style }: { width?: number | `${number}%`; height?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ width: width ?? "100%", height, borderRadius: 6, backgroundColor: color.track }, style]} />;
}

export function Divider({ inset = 0 }: { inset?: number }) {
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: color.border, marginLeft: inset }} />;
}

/** Linha de lista: ícone, título, subtítulo, acessório. */
export function ListRow({ icon, title, subtitle, right, onPress, accessibilityLabel }: { icon?: ReactNode; title: string; subtitle?: string; right?: ReactNode; onPress?: () => void; accessibilityLabel?: string }) {
  const body = (
    <>
      {icon ? <View style={styles.rowIcon}>{icon}</View> : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="h6" tone="textPrimary" numberOfLines={2}>{title}</Text>
        {subtitle ? <Text variant="caption" tone="textSecondary" numberOfLines={2} style={{ marginTop: 1 }}>{subtitle}</Text> : null}
      </View>
      {right}
    </>
  );
  if (!onPress) return <View style={styles.row}>{body}</View>;
  return (
    <PressableScale scaleTo={0.99} accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? title} onPress={onPress} style={({ pressed }) => [styles.row, pressed && { backgroundColor: color.surfaceMuted }]}>
      {body}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  btn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  iconBtn: { width: HIT, height: HIT, borderRadius: HIT / 2, alignItems: "center", justifyContent: "center" },
  card: { backgroundColor: color.surface, borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: color.border, ...shadow.card },
  badge: { flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start", borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2.5 },
  chip: { height: 40, paddingHorizontal: 15, borderRadius: radius.md, borderWidth: 1, borderColor: color.border, backgroundColor: color.white, alignItems: "center", justifyContent: "center" },
  toggle: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 52, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, borderWidth: 1.5, borderColor: color.border, backgroundColor: color.white },
  segment: { flexDirection: "row", backgroundColor: color.surfaceSecondary, borderRadius: radius.md, padding: 4 },
  segmentItem: { flex: 1, height: 40, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  segmentLine: { position: "absolute", bottom: 3, left: "30%", right: "30%", height: 3, borderRadius: 2, backgroundColor: color.primary },
  input: { height: 52, borderRadius: radius.md, borderWidth: 1, borderColor: color.borderStrong, backgroundColor: color.white, paddingHorizontal: 14, fontSize: 16, fontFamily: font.regular, color: color.textPrimary },
  emptyIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: color.surfaceSecondary, alignItems: "center", justifyContent: "center", marginBottom: 12 },
  notice: { flexDirection: "row", gap: 9, borderRadius: radius.md, borderWidth: 1, padding: 12 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, paddingHorizontal: space[4], minHeight: 56 },
  rowIcon: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: color.surfaceSecondary, alignItems: "center", justifyContent: "center" },
});
