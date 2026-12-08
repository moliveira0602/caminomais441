/**
 * Cliente do endpoint do assistente (apps/web → /api/assistant, OpenRouter + function calling).
 * A chave do modelo NUNCA está na app: apenas o URL público do endpoint (EXPO_PUBLIC_ASSISTANT_URL).
 */
import type { AssistantContext, ToolAnswer } from "./tools";

const URL_ = process.env.EXPO_PUBLIC_ASSISTANT_URL;

export function remoteConfigured() {
  return !!URL_;
}

export async function askRemote(question: string, ctx: AssistantContext, locale: string): Promise<ToolAnswer> {
  const res = await fetch(URL_!, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, locale, context: { stage: ctx.stageNumber, doneInStageKm: ctx.doneInStageKm, location: ctx.location, dailyKm: ctx.dailyKm, pace: ctx.pace } }),
  });
  if (!res.ok) throw new Error(`assistant ${res.status}`);
  const j = (await res.json()) as { text: string; sources?: { label: string; url?: string }[]; confidence?: ToolAnswer["confidence"] };
  return { text: j.text, sources: j.sources ?? [], confidence: j.confidence ?? "medium" };
}
