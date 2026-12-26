/**
 * Ferramentas do Tio Santiago (assistente IA) — consultam dados reais da plataforma.
 * Usadas diretamente (modo dados diretos) e expostas ao LLM via function calling (apps/web/api/assistant).
 */
import { buildPlan, getStage, haversine, poisAlong, poisNear, route, type Pace, type Poi } from "@camino/data";
import { fetchWeather } from "@/hooks/use-weather";
import type { TFn } from "@/i18n";

export type Source = { label: string; url?: string };
export type ToolAnswer = { text: string; /** conversa leve (sem fontes nem grau de confiança) */ chat?: boolean; items?: { poi: Poi; distanceM?: number }[]; sources: Source[]; confidence: "high" | "medium" | "low"; emergency?: boolean };

export type AssistantContext = {
  stageNumber: number;
  doneInStageKm: number;
  location: { lon: number; lat: number } | null;
  dailyKm: number;
  pace: Pace;
  startDate: string | null;
  intl: string;
};


const EMERGENCY = /\b(112|socorro|emerg[eê]ncia|emergencia|ajuda urgente|acidente|ferid[oa]|inconsciente|desmai|dor no peito|sangr|help me|emergency|injured|herido|urgencia|perdid[oa] e)\b/i;

export function detectIntent(q: string): "emergency" | "greeting" | "thanks" | "about" | "tired" | "weather" | "water" | "pharmacy" | "sleep" | "adjust" | "visit" | "unknown" {
  const s = q.toLowerCase().trim();
  if (EMERGENCY.test(s)) return "emergency";
  // conversa leve: só quando a mensagem é curta/direta, para não "roubar" perguntas a sério
  if (s.length <= 40 && /^(ol[aá]|oi|ei|bom dia|boa tarde|boa noite|hello|hi|hey|good (morning|afternoon|evening)|hola|buenas|buen[oa]s (d[ií]as|tardes|noches))(?![a-zà-ÿ])/.test(s)) return "greeting";
  if (/(obrigad|agrade[cç]o|valeu|thanks|thank you|gracias)/.test(s)) return "thanks";
  if (/(quem [eé] (voc[eê]|o senhor|tu|que)|quem [eé]s|como (te|se) chama|qual [eé] o (teu|seu) nome|who are you|your name|qui[eé]n eres|c[oó]mo te llamas)/.test(s)) return "about";
  if (/(cansad|exaust|n[aã]o aguento|bolha|tired|exhausted|blister|cansancio|agotad|ampolla)/.test(s)) return "tired";
  if (/(tempo|meteo|chuv|previs|weather|forecast|lluvia|tiempo|hora.*sair|sair amanh|salir|start tomorrow)/.test(s)) return "weather";
  if (/(água|agua|water|fonte|fuente|beber)/.test(s)) return "water";
  if (/(farm[aá]c|pharm|medic|saúde|salud|hospital)/.test(s)) return "pharmacy";
  if (/(dormir|albergue|alojamento|alojamiento|sleep|hostel|hotel|pernoit)/.test(s)) return "sleep";
  if (/(dividir|ajustar|split|adjust|etapa mais curta|menos km|plano|plan)/.test(s)) return "adjust";
  if (/(visitar|património|patrimonio|heritage|igreja|iglesia|missa|misa|ver em|see in|history|história)/.test(s)) return "visit";
  return "unknown";
}

function anchor(ctx: AssistantContext): [number, number] {
  if (ctx.location) return [ctx.location.lon, ctx.location.lat];
  const st = getStage(ctx.stageNumber)!;
  return st.geometry[0];
}

export async function runIntent(intent: ReturnType<typeof detectIntent>, ctx: AssistantContext, t: TFn): Promise<ToolAnswer> {
  const st = getStage(ctx.stageNumber)!;
  switch (intent) {
    case "emergency":
      return { text: t("assistant.emergencyDetected"), sources: [{ label: "112 — Número Europeu de Emergência" }], confidence: "high", emergency: true };
    case "greeting": return { text: t("assistant.greetReply"), sources: [], confidence: "high", chat: true };
    case "thanks": return { text: t("assistant.thanksReply"), sources: [], confidence: "high", chat: true };
    case "about": return { text: t("assistant.aboutReply"), sources: [], confidence: "high", chat: true };
    case "tired": return { text: t("assistant.tiredReply"), sources: [], confidence: "high", chat: true };

    case "weather": {
      const [lon, lat] = st.geometry[0];
      try {
        const w = await fetchWeather(lat, lon, st.fromName);
        const d = w.daily[1] ?? w.daily[0];
        const desc = t(`weather.${[0, 1, 2, 3, 45, 48, 51, 53, 55, 61, 63, 65, 71, 73, 75, 80, 81, 82, 95, 96, 99].reduce((a, b) => (Math.abs(b - d.code) < Math.abs(a - d.code) ? b : a), 0)}`);
        const date = new Date(d.date + "T00:00:00").toLocaleDateString(ctx.intl, { weekday: "long", day: "numeric", month: "long" });
        // Sugestão: sair ~30 min depois do nascer do sol (luz suficiente); antecipar se máxima ≥ 26 °C.
        const [h, m] = d.sunrise.split(":").map(Number);
        const leave = new Date(2000, 0, 1, h, m + (d.tMax >= 26 ? 0 : 30));
        const time = leave.toTimeString().slice(0, 5);
        const text = `${t("assistant.weatherAnswer", { place: st.fromName, date, desc: desc.toLowerCase(), min: d.tMin, max: d.tMax, rain: d.rainProb ?? "—", sunrise: d.sunrise })}\n${t("assistant.weatherAdvice", { time })}`;
        return { text, sources: [{ label: `Open-Meteo · ${new Date(w.fetchedAt).toLocaleTimeString(ctx.intl, { hour: "2-digit", minute: "2-digit" })}`, url: "https://open-meteo.com" }], confidence: "medium" };
      } catch {
        return { text: t("assistant.weatherError"), sources: [], confidence: "low" };
      }
    }

    case "water": {
      const fromKm = st.startKm + ctx.doneInStageKm;
      const items = poisAlong(fromKm, st.endKm, { category: "water", maxOffRouteM: 250 }).slice(0, 5).map((poi) => ({ poi, distanceM: Math.round((poi.routeKm - fromKm) * 1000) }));
      return { text: items.length ? t("assistant.waterAnswer", { n: st.number }) : t("assistant.none"), items, sources: [], confidence: items.length ? "medium" : "low" };
    }

    case "pharmacy": {
      const items = poisNear(anchor(ctx), { category: "pharmacy", radiusM: 15000, limit: 5 });
      return { text: items.length ? t("assistant.pharmacyAnswer") : t("assistant.none"), items, sources: [], confidence: items.length ? "medium" : "low" };
    }

    case "sleep": {
      const end = st.geometry.at(-1)!;
      const items = poisNear(end, { category: "accommodation", radiusM: 3000, limit: 6 });
      return { text: items.length ? t("assistant.sleepAnswer", { n: st.number, town: st.toName }) : t("assistant.none"), items, sources: [{ label: t("accommodations.availabilityUnknown") }], confidence: "medium" };
    }

    case "adjust": {
      const plan = buildPlan({ dailyKm: ctx.dailyKm, pace: ctx.pace, startDate: ctx.startDate });
      const long = route.stages.filter((s) => s.distanceKm > ctx.dailyKm * 1.1);
      const lines = long.map((s) => `• ${s.number}. ${s.fromName} → ${s.toName}: ${s.distanceKm} km`).join("\n");
      return { text: `${t("assistant.adjustAnswer", { daily: ctx.dailyKm, days: plan.filter((d) => d.kind === "walk").length })}\n${lines || "—"}`, sources: [], confidence: "high" };
    }

    case "visit": {
      const town = st.geometry.at(-1)!;
      const items = poisNear(town, { category: ["heritage", "church"], radiusM: 2500, limit: 6 }).filter((x) => x.poi.name);
      return { text: items.length ? t("assistant.visitAnswer", { town: st.toName }) : t("assistant.none"), items, sources: [], confidence: "medium" };
    }

    default:
      return { text: t("assistant.unknownReply"), sources: [], confidence: "low", chat: true };
  }
}

export function distanceFrom(ctx: AssistantContext, poi: Poi) {
  return Math.round(haversine(anchor(ctx), [poi.lon, poi.lat]));
}
