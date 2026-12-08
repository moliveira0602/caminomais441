import { SHELL_PATH, SHELL_VIEWBOX } from "@camino/data/brand";

type Town = { name: string; km: number; country: "PT" | "ES" };

/**
 * O percurso real como uma linha: cada vila no seu quilómetro (traçado OSM), a fronteira em Tui.
 * A linha desenha-se ligada ao scroll (GSAP, data-draw; respeita prefers-reduced-motion).
 */
export function RouteStrip({ towns, totalKm, stages }: { towns: Town[]; totalKm: number; stages: number }) {
  const x = (km: number) => (km / totalKm) * 100;
  const border = towns.find((t, i) => t.country === "ES" && towns[i - 1]?.country === "PT");
  const nf = new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 1 });
  const first = towns[0], last = towns.at(-1)!;

  return (
    <figure className="max-w-3xl" aria-label={`Percurso de ${first.name} a ${last.name}: ${nf.format(totalKm)} km em ${stages} etapas`}>
      <div className="relative mx-3.5 h-14">
        {/* traçado */}
        <span aria-hidden data-draw className="absolute left-0 right-0 top-[27px] h-[3px] origin-left rounded-full bg-shell-500" />
        {towns.map((t, i) => {
          const end = i === 0 || i === towns.length - 1;
          return end ? (
            <span key={t.name} aria-hidden className="absolute top-[14px] grid size-7 -translate-x-1/2 place-items-center rounded-full bg-navy-950 ring-2 ring-shell-500" style={{ left: `${x(t.km)}%` }}>
              <svg viewBox={SHELL_VIEWBOX} className="size-4"><path fill="#FFC400" fillRule="evenodd" d={SHELL_PATH} /></svg>
            </span>
          ) : (
            <span key={t.name} title={`${t.name} · km ${nf.format(t.km)}`} aria-hidden className="absolute top-[24px] size-[9px] -translate-x-1/2 rounded-full border-2 border-shell-500 bg-navy-950" style={{ left: `${x(t.km)}%` }} />
          );
        })}
      </div>
      <figcaption className="tabular mt-1 flex items-baseline justify-between gap-4 text-[14px] text-white/75">
        <span><span className="font-semibold text-white">{first.name}</span> km 0</span>
        {border ? <span className="hidden sm:inline">Entra em Espanha em <span className="font-semibold text-white">{border.name}</span> · km {nf.format(border.km)}</span> : null}
        <span className="text-right"><span className="font-semibold text-white">{last.name}</span> km {nf.format(totalKm)}</span>
      </figcaption>
    </figure>
  );
}
