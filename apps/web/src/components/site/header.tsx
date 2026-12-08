"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { ScrollProgress } from "@/components/motion/scroll-progress";
import { EASE_OUT } from "@/components/motion/provider";
import * as Icons from "@/components/brand/icons";
import { Logo } from "@/components/brand/shell";

/** Navegação principal (modelo da home) — cada item aponta para uma secção real da página. */
const NAV = [
  { href: "#caminhos", label: "O Caminho" },
  { href: "#planeador", label: "Planear" },
  { href: "#funcionalidades", label: "Ferramentas" },
  { href: "#comunidade", label: "Comunidade" },
];
/** Menu móvel completo — pela ordem em que as secções aparecem na página (cada toque desce sempre). */
const FULL = [
  NAV[0],
  NAV[1],
  NAV[2],
  { href: "#seguranca", label: "Segurança" },
  NAV[3],
  { href: "#parceiros", label: "Parceiros" },
  { href: "#planos", label: "Planos" },
  { href: "#faq", label: "Perguntas" },
];

export function SiteHeader({ appUrl }: { appUrl: string | null }) {
  const [open, setOpen] = useState(false);
  const openHref = appUrl ?? "#instalar";
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const { scrollY } = useScroll();

  // Esconde ao descer (mais espaço para ler), reaparece ao subir ou perto do topo.
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    const delta = y - prev;
    if (y < 240 || open) setHidden(false);
    else if (delta > 4) setHidden(true);
    else if (delta < -4) setHidden(false);
  });

  // Secção atual, para o indicador do menu (scrollspy).
  useEffect(() => {
    const targets = NAV.map((n) => document.querySelector(n.href)).filter((el): el is Element => !!el);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive(`#${e.target.id}`);
    }, { rootMargin: "-45% 0px -50% 0px" });
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  return (
    <motion.header
      animate={{ y: hidden ? "-100%" : "0%" }}
      transition={{ duration: 0.35, ease: EASE_OUT }}
      className="fixed inset-x-0 top-0 z-40 bg-navy-950/95 shadow-[0_1px_0_rgb(255_255_255/0.06)] backdrop-blur"
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-6 px-5 lg:h-20 lg:px-8">
        <a href="#topo" aria-label="Camino+ — início"><Logo inverse boxed /></a>
        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-8 text-[15px] font-medium text-white/85">
            {NAV.map((n) => (
              <li key={n.href} className="relative">
                <a className={`py-2 transition-colors hover:text-shell-500 ${active === n.href ? "text-white" : ""}`} aria-current={active === n.href ? "location" : undefined} href={n.href}>{n.label}</a>
                {active === n.href ? <motion.span layoutId="nav-active" className="absolute inset-x-0 -bottom-2 h-0.5 rounded-full bg-shell-500" transition={{ type: "spring", stiffness: 500, damping: 40 }} /> : null}
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3">
          <a href={openHref} className="hidden h-11 items-center rounded-full border border-white/70 px-5 text-[15px] font-semibold text-white transition-colors hover:bg-white/10 md:inline-flex">Abrir a app</a>
          <a href="#instalar" className="hidden h-11 items-center rounded-full bg-shell-500 px-5 text-[15px] font-semibold text-navy-950 transition-colors hover:bg-shell-600 sm:inline-flex">Instalar grátis</a>
          <button type="button" className="inline-grid size-11 place-items-center rounded-full text-white lg:hidden" aria-expanded={open} aria-controls="menu-movel" aria-label={open ? "Fechar menu" : "Abrir menu"} onClick={() => setOpen((v) => !v)}>
            {open ? <Icons.close className="size-6" /> : <Icons.menu className="size-6" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
      {open ? (
        <motion.nav key="menu" id="menu-movel" aria-label="Menu" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE_OUT }} className="overflow-hidden border-t border-white/10 px-5 lg:hidden">
          <motion.ul initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.04, delayChildren: 0.08 } } }} className="flex flex-col py-2 text-[17px] font-medium text-white">
            {FULL.map((n) => <motion.li variants={{ hidden: { opacity: 0, x: -12 }, show: { opacity: 1, x: 0 } }} key={n.href}><a onClick={() => setOpen(false)} className="block py-3" href={n.href}>{n.label}</a></motion.li>)}
          </motion.ul>
          <div className="grid gap-3 pb-6">
            <a href={openHref} onClick={() => setOpen(false)} className="flex h-12 items-center justify-center rounded-full border border-white/70 font-semibold text-white">Abrir a app</a>
            <a href="#instalar" onClick={() => setOpen(false)} className="flex h-12 items-center justify-center rounded-full bg-shell-500 font-semibold text-navy-950">Instalar grátis</a>
          </div>
        </motion.nav>
      ) : null}
      </AnimatePresence>
      <ScrollProgress />
    </motion.header>
  );
}
