"use client";

import { useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import * as Icons from "@/components/brand/icons";
import { EASE_OUT } from "./provider";

/** Pergunta frequente com abertura animada em altura (Motion). Acessível: botão com aria-expanded/controls. */
export function AccordionItem({ question, children }: { question: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="px-6 py-5">
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)} className="flex w-full cursor-pointer items-center justify-between gap-4 text-left text-[16px] font-semibold text-navy-900">
          {question}
          <motion.span animate={{ rotate: open ? 45 : 0, backgroundColor: open ? "var(--color-shell-500)" : "var(--color-canvas)" }} transition={{ type: "spring", stiffness: 500, damping: 30 }} className="grid size-8 shrink-0 place-items-center rounded-full text-blue-600" aria-hidden>
            <Icons.add className="size-4" />
          </motion.span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div id={id} key="a" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE_OUT }} className="overflow-hidden">
            <div className="pt-3 text-[15px] leading-relaxed text-ink-soft">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
