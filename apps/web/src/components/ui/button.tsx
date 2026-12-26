import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import Link from "next/link";
import * as Icons from "@/components/brand/icons";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "shell" | "inverse";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex select-none items-center justify-center gap-2 font-semibold transition-[background-color,box-shadow,color,transform] duration-150 ease-out active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-gold text-forest shadow-card hover:bg-gold-hover",
  secondary: "bg-soft text-ink hover:bg-soft-hover",
  outline: "border border-green bg-white text-ink hover:bg-sunken",
  ghost: "text-ink hover:bg-forest/5",
  danger: "bg-danger text-white hover:bg-danger-ink",
  shell: "bg-gold text-ink hover:bg-gold-hover",
  inverse: "bg-white text-ink hover:bg-white/90",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 rounded-lg px-3.5 text-label",
  md: "h-11 rounded-[10px] px-5 text-[15px]",
  lg: "h-[52px] rounded-xl px-6 text-[16px]",
};

type CommonProps = { variant?: ButtonVariant; size?: ButtonSize; loading?: boolean; icon?: ReactNode; block?: boolean };

export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & CommonProps>(function Button(
  { variant = "primary", size = "md", loading, icon, block, className, children, disabled, type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(base, variants[variant], sizes[size], block && "w-full", className)}
      {...rest}
    >
      {loading ? <Icons.loading className="size-4 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
});

export function ButtonLink({
  href, variant = "primary", size = "md", icon, block, className, children, ...rest
}: CommonProps & { href: string; className?: string; children: ReactNode; prefetch?: boolean; "aria-label"?: string }) {
  return (
    <Link href={href} className={cn(base, variants[variant], sizes[size], block && "w-full", className)} {...rest}>
      {icon}
      {children}
    </Link>
  );
}

export function IconButton({
  label, className, children, tone = "default", ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; tone?: "default" | "inverse" | "surface" }) {
  const tones = {
    default: "text-ink hover:bg-forest/6",
    inverse: "text-white hover:bg-white/10",
    surface: "bg-white text-ink shadow-raised hover:bg-soft",
  };
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn("inline-grid size-11 shrink-0 place-items-center rounded-full transition-colors", tones[tone], className)}
      {...rest}
    >
      {children}
    </button>
  );
}
