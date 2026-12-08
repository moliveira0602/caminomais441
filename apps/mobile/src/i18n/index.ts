import { useCallback } from "react";
import { getLocales } from "expo-localization";
import { pt, type Dict } from "./pt";
import { en } from "./en";
import { es } from "./es";
import { fr, de, it, type PartialDict } from "./partial";
import { usePilgrim } from "@/store/pilgrim";

export type Locale = "pt" | "es" | "en" | "fr" | "de" | "it";
export const LOCALES: { code: Locale; native: string; intl: string }[] = [
  { code: "pt", native: "Português", intl: "pt-PT" },
  { code: "es", native: "Español", intl: "es-ES" },
  { code: "en", native: "English", intl: "en-GB" },
  { code: "fr", native: "Français", intl: "fr-FR" },
  { code: "de", native: "Deutsch", intl: "de-DE" },
  { code: "it", native: "Italiano", intl: "it-IT" },
];
const DICTS: Record<Locale, Dict | PartialDict> = { pt, en, es, fr, de, it };

export function deviceLocale(): Locale {
  const code = getLocales()[0]?.languageCode ?? "pt";
  return (LOCALES.find((l) => l.code === code)?.code ?? "en") as Locale;
}

function lookup(d: unknown, path: string[]): string | undefined {
  let cur: unknown = d;
  for (const k of path) {
    if (cur && typeof cur === "object" && k in (cur as Record<string, unknown>)) cur = (cur as Record<string, unknown>)[k];
    else return undefined;
  }
  return typeof cur === "string" ? cur : undefined;
}

export function translate(locale: Locale, key: string, vars?: Record<string, string | number>) {
  const path = key.split(".");
  const raw = lookup(DICTS[locale], path) ?? lookup(en, path) ?? lookup(pt, path) ?? key;
  return vars ? raw.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? String(vars[k]) : `{${k}}`)) : raw;
}

export type TFn = (key: string, vars?: Record<string, string | number>) => string;

export function useT() {
  const locale = usePilgrim((s) => s.profile.locale);
  const t = useCallback<TFn>((key, vars) => translate(locale, key, vars), [locale]);
  const intl = LOCALES.find((l) => l.code === locale)?.intl ?? "pt-PT";
  return { t, locale, intl };
}
