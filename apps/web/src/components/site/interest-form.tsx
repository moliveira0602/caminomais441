"use client";

import { useActionState } from "react";

type State = { ok: boolean; message: string } | null;

async function submit(_: State, form: FormData): Promise<State> {
  const body = Object.fromEntries(form.entries());
  try {
    const res = await fetch("/api/interest", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const j = (await res.json()) as { message: string };
    return { ok: res.ok, message: j.message };
  } catch {
    return { ok: false, message: "Sem ligação. Tente novamente." };
  }
}

/** Manifestação de interesse (parceiros e instituições). Grava no Supabase quando configurado — nunca finge envio. */
export function InterestForm({ kind }: { kind: "partner" | "institution" }) {
  const [state, action, pending] = useActionState(submit, null);
  const field = "h-11 w-full rounded-[10px] border border-line-strong bg-white px-3.5 text-[15px] text-ink outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100";
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="kind" value={kind} />
      <label className="grid gap-1 text-label font-semibold text-navy-900">Nome<input required name="name" autoComplete="name" className={field} /></label>
      <label className="grid gap-1 text-label font-semibold text-navy-900">Email<input required type="email" name="email" autoComplete="email" className={field} /></label>
      <label className="grid gap-1 text-label font-semibold text-navy-900 sm:col-span-2">{kind === "partner" ? "Negócio e localidade" : "Entidade"}<input required name="organization" autoComplete="organization" className={field} /></label>
      <label className="flex items-start gap-2 text-caption text-muted sm:col-span-2">
        <input required type="checkbox" name="consent" value="yes" className="mt-0.5 size-4 accent-blue-600" />
        Aceito que a Camino+ guarde estes dados apenas para responder a este pedido (RGPD). Pode pedir a remoção a qualquer momento.
      </label>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={pending} className="h-11 rounded-[10px] bg-blue-600 px-5 font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60">
          {pending ? "A enviar…" : "Manifestar interesse"}
        </button>
        {state ? <p role="status" className={`text-[14px] ${state.ok ? "text-success" : "text-warning"}`}>{state.message}</p> : null}
      </div>
    </form>
  );
}
