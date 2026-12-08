import type { SVGProps } from "react";
import { SHELL_PATH, SHELL_VIEWBOX } from "@camino/data/brand";

/** Símbolo oficial Camino+ (vetorizado do ícone fornecido pelo cliente — fonte única em packages/data). */
export function ShellMark({ title, ...props }: SVGProps<SVGSVGElement> & { title?: string }) {
  return (
    <svg viewBox={SHELL_VIEWBOX} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} {...props}>
      {title ? <title>{title}</title> : null}
      <path d={SHELL_PATH} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}

export function Logo({ inverse = false, boxed = false, className = "" }: { inverse?: boolean; boxed?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {boxed ? (
        <span className="grid size-11 place-items-center rounded-xl bg-navy-800 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]">
          <ShellMark className="size-7 text-shell-500" />
        </span>
      ) : <ShellMark className="size-8 text-shell-500" />}
      <span className={`text-[22px] font-bold tracking-[-0.03em] ${inverse ? "text-white" : "text-navy-900"}`}>
        Camino<span className="text-shell-500">+</span>
      </span>
    </span>
  );
}
