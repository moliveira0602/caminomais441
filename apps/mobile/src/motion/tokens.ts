/**
 * Linguagem de movimento Camino+ — a mesma em todas as plataformas.
 *  - Web (PWA): Framer Motion (entradas, toque, hover) + GSAP (sequências e barras de progresso).
 *  - iOS/Android: Reanimated (Framer Motion e GSAP dependem do DOM e não correm em nativo).
 * Todos respeitam «reduzir movimento» do sistema. Curva de saída única: easeOutExpo-like.
 */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;
export const GSAP_EASE = "power3.out";
export const DURATION = { fast: 0.18, base: 0.45, slow: 0.7 } as const;
export const STAGGER = 0.07;
/** Nº máximo de blocos de um ecrã que entram em sequência (o resto aparece já — não atrasa o conteúdo). */
export const MAX_STAGGER = 8;
