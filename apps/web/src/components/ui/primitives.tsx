"use client";

import { useEffect, useId, useRef, type HTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import * as Icons from "@/components/brand/icons";
import { cn } from "@/lib/cn";

/* ───────────── Card ───────────── */
export function Card({ className, interactive, ...rest }: HTMLAttributes<HTMLDivElement> & { interactive?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-lg border border-line/70 bg-surface shadow-card",
        interactive && "transition-[box-shadow,transform] duration-150 hover:shadow-raised active:scale-[0.99]",
        className,
      )}
      {...rest}
    />
  );
}

/* ───────────── Section title ───────────── */
export function SectionTitle({ children, action, className }: { children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("mb-2.5 flex items-end justify-between gap-3", className)}>
      <h2 className="text-h4 font-semibold text-ink">{children}</h2>
      {action}
    </div>
  );
}

/* ───────────── Badge (estado de verificação, patrocínio, demo) ───────────── */
export type BadgeTone = "neutral" | "brand" | "success" | "warning" | "danger" | "shell" | "demo";
const badgeTones: Record<BadgeTone, string> = {
  neutral: "bg-soft text-ink",
  brand: "bg-soft text-green-strong",
  success: "bg-success-bg text-success-ink",
  warning: "bg-warning-bg text-warning-ink",
  danger: "bg-danger-bg text-danger-ink",
  shell: "bg-gold-soft text-gold-ink",
  demo: "bg-demo-bg text-demo ring-1 ring-demo/30",
};
export function Badge({ tone = "neutral", children, className, icon }: { tone?: BadgeTone; children: ReactNode; className?: string; icon?: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-micro font-semibold uppercase tracking-[0.04em]", badgeTones[tone], className)}>
      {icon}
      {children}
    </span>
  );
}

/* ───────────── Segmented / chips ───────────── */
export function Chips<T extends string>({
  options, value, onChange, label, className,
}: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string; className?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("no-scrollbar flex gap-2 overflow-x-auto", className)}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "h-9 shrink-0 rounded-[9px] px-3.5 text-label font-semibold transition-colors",
              active ? "bg-green text-white shadow-[0_2px_6px_rgb(38_43_36/0.18)]" : "border border-line bg-white text-ink hover:bg-soft",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Abas sublinhadas (Percurso / Diário / Fotos; Peregrinos perto / Grupos). */
export function Tabs<T extends string>({
  tabs, value, onChange, label,
}: { tabs: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="flex rounded-[10px] bg-soft p-1">
      {tabs.map((t) => {
        const active = t.value === value;
        return (
          <button
            key={t.value}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(t.value)}
            className={cn(
              "relative h-9 flex-1 rounded-[7px] text-label font-semibold transition-colors",
              active ? "bg-white text-ink shadow-card" : "text-muted hover:text-ink",
            )}
          >
            {t.label}
            {active ? <span className="absolute inset-x-5 -bottom-[2px] h-[2px] rounded-full bg-green" aria-hidden /> : null}
          </button>
        );
      })}
    </div>
  );
}

/* ───────────── Progress ───────────── */
export function ProgressBar({ value, label, tone = "shell", className }: { value: number; label: string; tone?: "shell" | "brand" | "success"; className?: string }) {
  const v = Math.max(0, Math.min(100, value));
  const fill = { shell: "bg-gold", brand: "bg-green", success: "bg-success" }[tone];
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100} className={cn("h-2 overflow-hidden rounded-full bg-track", className)}>
      <div className={cn("h-full rounded-full transition-[width] duration-700 ease-out-quart", fill)} style={{ width: `${v}%` }} />
    </div>
  );
}

/* ───────────── Stat ───────────── */
export function Stat({ value, label, className, emphasis }: { value: ReactNode; label: string; className?: string; emphasis?: boolean }) {
  return (
    <div className={cn("min-w-0", className)}>
      <div className={cn("tabular font-bold tracking-[-0.02em] text-ink", emphasis ? "text-[22px]" : "text-[18px]")}>{value}</div>
      <div className="text-caption text-muted">{label}</div>
    </div>
  );
}

/* ───────────── Form fields ───────────── */
function Field({ label, hint, error, id, children }: { label?: string; hint?: string; error?: string; id: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label ? <label htmlFor={id} className="text-label font-semibold text-ink">{label}</label> : null}
      {children}
      {error ? <p id={`${id}-err`} className="text-caption font-medium text-danger-ink">{error}</p> : hint ? <p id={`${id}-hint`} className="text-caption text-muted">{hint}</p> : null}
    </div>
  );
}
const fieldCls = "h-12 w-full rounded-[10px] border border-line-strong bg-white px-3.5 text-[16px] text-ink placeholder:text-placeholder transition-colors focus:border-green focus:outline-none focus:ring-3 focus:ring-green/15 aria-[invalid=true]:border-danger";

export function Input({ label, hint, error, className, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label?: string; hint?: string; error?: string }) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} id={rest.id ?? id}>
      <input id={rest.id ?? id} aria-invalid={!!error || undefined} aria-describedby={error ? `${id}-err` : hint ? `${id}-hint` : undefined} className={cn(fieldCls, className)} {...rest} />
    </Field>
  );
}
export function Textarea({ label, hint, error, className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; hint?: string; error?: string }) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} id={id}>
      <textarea id={id} aria-invalid={!!error || undefined} className={cn(fieldCls, "h-auto min-h-28 py-3 leading-relaxed", className)} {...rest} />
    </Field>
  );
}
export function Select({ label, hint, className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { label?: string; hint?: string }) {
  const id = useId();
  return (
    <Field label={label} hint={hint} id={id}>
      <select id={id} className={cn(fieldCls, "appearance-none bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none'%3E%3Cpath stroke='%23082747' stroke-width='1.8' d='m1 1.5 5 5 5-5'/%3E%3C/svg%3E\")] bg-[right_14px_center] bg-no-repeat pr-10", className)} {...rest}>
        {children}
      </select>
    </Field>
  );
}

export function SearchBar({ value, onChange, placeholder, label }: { value: string; onChange: (v: string) => void; placeholder: string; label: string }) {
  return (
    <div className="relative">
      <Icons.search className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted" aria-hidden />
      <input
        type="search"
        aria-label={label}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={cn(fieldCls, "h-11 pl-10 pr-10")}
      />
      {value ? (
        <button type="button" onClick={() => onChange("")} aria-label="×" className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-forest/5">
          <Icons.close className="size-4" aria-hidden />
        </button>
      ) : null}
    </div>
  );
}

/* ───────────── Estados: vazio, erro, offline, skeleton ───────────── */
export function EmptyState({ icon, title, body, action, className }: { icon?: ReactNode; title: string; body?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-10 text-center", className)}>
      <div className="mb-3 grid size-12 place-items-center rounded-full bg-soft text-green">{icon ?? <Icons.empty className="size-5" aria-hidden />}</div>
      <p className="text-h4 font-semibold text-ink">{title}</p>
      {body ? <div className="mt-1 max-w-[34ch] text-body text-muted">{body}</div> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
export function ErrorState({ title, body, action }: { title: string; body?: ReactNode; action?: ReactNode }) {
  return (
    <div role="alert" className="flex gap-3 rounded-lg border border-danger/20 bg-danger-bg p-4">
      <Icons.warning className="mt-0.5 size-5 shrink-0 text-danger-ink" aria-hidden />
      <div className="min-w-0">
        <p className="font-semibold text-danger-ink">{title}</p>
        {body ? <div className="mt-0.5 text-label text-ink">{body}</div> : null}
        {action ? <div className="mt-3">{action}</div> : null}
      </div>
    </div>
  );
}
export function Notice({ tone = "brand", icon, children, className }: { tone?: "brand" | "warning" | "neutral" | "success"; icon?: ReactNode; children: ReactNode; className?: string }) {
  const tones = { brand: "bg-soft text-ink border-soft", warning: "bg-warning-bg text-ink border-warning/20", neutral: "bg-sunken text-ink border-line", success: "bg-success-bg text-ink border-success/20" };
  return <div className={cn("flex gap-2.5 rounded-md border p-3 text-label", tones[tone], className)}>{icon}<div className="min-w-0">{children}</div></div>;
}
export function OfflineBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-forest px-2.5 py-1 text-caption font-semibold text-white">
      <Icons.offline className="size-3.5" aria-hidden /> {label}
    </span>
  );
}
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-md", className)} aria-hidden />;
}

/* ───────────── Dialog (elemento <dialog> nativo, acessível) ───────────── */
export function Dialog({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      aria-labelledby="dlg-title"
      className="m-auto w-[min(92vw,440px)] rounded-xl bg-white p-0 text-ink shadow-raised backdrop:bg-forest/45"
    >
      <div className="p-5">
        <div className="mb-3 flex items-start justify-between gap-3">
          <h2 id="dlg-title" className="text-h3 font-semibold text-ink">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Fechar" className="-m-2 grid size-10 place-items-center rounded-full text-muted hover:bg-forest/5"><Icons.close className="size-5" aria-hidden /></button>
        </div>
        <div className="text-body text-ink">{children}</div>
        {footer ? <div className="mt-5 flex flex-wrap justify-end gap-2">{footer}</div> : null}
      </div>
    </dialog>
  );
}
