"use client";

/**
 * Coreografia de scroll do site (GSAP + ScrollTrigger + SplitText).
 * As secções continuam Server Components: marcam-se com atributos data-* e esta cena anima-os.
 *
 *  data-hero-title          título da hero — entrada palavra a palavra (SplitText, com máscara)
 *  data-hero-fade           elementos da hero que entram em sequência depois do título
 *  data-hero-media          imagem da hero — parallax lento enquanto a hero sai do ecrã
 *  data-reveal              bloco que sobe e aparece ao entrar no ecrã (em lote, com stagger)
 *  data-reveal-heading      título de secção — linhas reveladas com máscara
 *  data-parallax="0.15"     deslocação vertical proporcional ao scroll (positivo = mais lento)
 *  data-spin="20"           rotação ligada ao scroll (graus ao longo da secção)
 *  data-draw                linha que se desenha ligada ao scroll (scaleX 0 → 1)
 *  data-zoom                imagem que cresce de 0.9 para 1 ao entrar
 *
 * Tudo dentro de gsap.matchMedia("(prefers-reduced-motion: no-preference)"): com movimento reduzido
 * o conteúdo aparece estático e completo. Não há conteúdo escondido sem JavaScript.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const EASE = "power3.out";

export function ScrollScenes() {
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = <T extends Element = HTMLElement>(sel: string) => gsap.utils.toArray<T>(sel);

      // Hero — título palavra a palavra, depois subtítulo, botões e barra de atalhos.
      const title = document.querySelector<HTMLElement>("[data-hero-title]");
      const intro = gsap.timeline({ defaults: { ease: EASE } });
      if (title) {
        const split = SplitText.create(title, { type: "lines,words", mask: "lines", linesClass: "pb-[0.06em]" });
        intro.from(split.words, { yPercent: 110, duration: 0.9, stagger: 0.045 });
      }
      intro.from(q("[data-hero-fade]"), { autoAlpha: 0, y: 24, duration: 0.7, stagger: 0.08 }, "-=0.45");

      for (const media of q("[data-hero-media]")) {
        gsap.fromTo(media, { scale: 1.08 }, { scale: 1, duration: 1.6, ease: "power2.out" });
        gsap.to(media, { yPercent: 10, ease: "none", scrollTrigger: { trigger: media.closest("section") ?? media, start: "top top", end: "bottom top", scrub: true } });
      }

      // Títulos de secção — linhas reveladas com máscara.
      for (const heading of q("[data-reveal-heading]")) {
        const split = SplitText.create(heading, { type: "lines", mask: "lines", linesClass: "pb-[0.08em]" });
        gsap.from(split.lines, { yPercent: 105, duration: 0.9, ease: EASE, stagger: 0.08, scrollTrigger: { trigger: heading, start: "top 85%", once: true } });
      }

      // Blocos — sobem e aparecem em lote, com stagger natural quando entram juntos.
      gsap.set("[data-reveal]", { autoAlpha: 0, y: 32 });
      ScrollTrigger.batch("[data-reveal]", {
        start: "top 88%",
        once: true,
        onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.8, ease: EASE, stagger: 0.08, overwrite: true }),
      });

      for (const el of q("[data-parallax]")) {
        const speed = Number(el.dataset.parallax) || 0.15;
        gsap.fromTo(el, { yPercent: speed * 100 }, { yPercent: -speed * 100, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      }

      for (const el of q("[data-spin]")) {
        const deg = Number(el.dataset.spin) || 15;
        gsap.fromTo(el, { rotate: `-=${deg / 2}` }, { rotate: `+=${deg}`, ease: "none", scrollTrigger: { trigger: el.closest("section") ?? el, start: "top bottom", end: "bottom top", scrub: true } });
      }

      for (const el of q("[data-draw]")) {
        gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 90%", end: "top 45%", scrub: 0.6 } });
      }

      for (const el of q("[data-zoom]")) {
        gsap.fromTo(el, { scale: 0.9, autoAlpha: 0.4 }, { scale: 1, autoAlpha: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 35%", scrub: true } });
      }

      // Fontes e imagens mudam alturas depois do primeiro cálculo.
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
    });

    return () => mm.revert();
  });

  return null;
}
