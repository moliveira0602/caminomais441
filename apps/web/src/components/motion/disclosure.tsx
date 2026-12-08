"use client";

import { useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import * as Icons from "@/components/brand/icons";
import { EASE_OUT } from "./provider";

/** Botão em pílula que revela conteúdo (ex.: formulário de contacto) com animação de altura. */
export function Disclosure({ label, buttonClassName, children }: { label: string; buttonClassName: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="mt-auto pt-8">
      <motion.button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className={`inline-flex h-12 cursor-pointer items-center gap-2 rounded-full px-6 font-semibold transition-colors ${buttonClassName}`}>
        {label}
        <motion.span animate={{ rotate: open ? 45 : 0 }} className="inline-grid" aria-hidden><Icons.add className="size-4" /></motion.span>
      </motion.button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div id={id} key="d" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: EASE_OUT }} className="overflow-hidden">
            <motion.div initial={{ y: 12 }} animate={{ y: 0 }} className="mt-6 rounded-xl bg-white p-5 text-ink sm:p-6">{children}</motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
