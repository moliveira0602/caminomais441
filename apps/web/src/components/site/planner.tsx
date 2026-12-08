"use client";

import { useState } from "react";

type Day = { day: number; label: string; km: number; duration: string };
const PACES = [{ v: "relaxed", l: "Tranquilo" }, { v: "moderate", l: "Moderado" }, { v: "brisk", l: "Rápido" }] as const;

/** Planeador real: os planos foram calculados no servidor com o mesmo algoritmo da app (buildPlan). */
export function Planner({ plans }: { plans: Record<string, Day[]> }) {
  const [km, setKm] = useState(22);
  const [pace, setPace] = useState<(typeof PACES)[number]["v"]>("moderate");
  const plan = plans[`${pace}-${km}`] ?? [];
  const total = plan.reduce((a, d) => a + d.km, 0);

  return (
    <div className="grid grid-cols-1 gap-6 rounded-xl bg-white p-5 shadow-card sm:p-7 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-10">
      <div className="space-y-6">
        <div>
          <label htmlFor="km" className="flex items-baseline justify-between text-[14px] font-semibold text-navy-900">
            Distância por dia <output htmlFor="km" className="tabular text-h3 font-bold">{km} km</output>
          </label>
          <input id="km" type="range" min={12} max={40} value={km} onChange={(e) => setKm(+e.target.value)} className="mt-3 w-full accent-blue-600" />
          <div className="mt-1 flex justify-between text-caption text-muted"><span>12 km</span><span>40 km</span></div>
        </div>
        <fieldset>
          <legend className="text-[14px] font-semibold text-navy-900">Ritmo</legend>
          <div className="mt-2 grid grid-cols-3 gap-1 rounded-[10px] bg-canvas p-1">
            {PACES.map((p) => (
              <label key={p.v} className={`cursor-pointer rounded-lg py-2 text-center text-[13px] font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-shell-500 ${pace === p.v ? "bg-white text-navy-900 shadow-card" : "text-muted"}`}>
                <input type="radio" name="pace" value={p.v} checked={pace === p.v} onChange={() => setPace(p.v)} className="sr-only" />
                {p.l}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="rounded-lg bg-navy-900 p-5 text-white">
          <p className="tabular text-display font-bold leading-none">{plan.length}</p>
          <p className="mt-1 text-white/75">dias a caminhar · {total.toFixed(1)} km</p>
        </div>
        <p className="text-caption text-muted">Estimativa de tempo: ritmo escolhido + 1 h por cada 600 m de subida. Etapas agrupadas até 115% da distância diária. Na app pode acrescentar dias de descanso e datas.</p>
      </div>
      <ol className="min-w-0 divide-y divide-line" aria-live="polite">
        {plan.map((d) => (
          <li key={d.day} className="flex items-center gap-4 py-3">
            <span className="tabular w-14 shrink-0 text-label font-semibold uppercase tracking-wide text-muted">Dia {d.day}</span>
            <span className="min-w-0 flex-1 truncate font-medium text-navy-900">{d.label}</span>
            <span className="tabular shrink-0 text-right text-[14px] text-ink-soft">{d.km} km <span className="text-muted">· {d.duration}</span></span>
          </li>
        ))}
      </ol>
    </div>
  );
}
