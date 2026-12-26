// Substitui o runtime do Framer: entradas, menu, acordeão, carrosséis e formulário.
(() => {
  const APP = "https://camino-plus.expo.app";
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Preloader: fica pelo menos o tempo da entrada e nunca mais de 4 s.
  const loader = document.querySelector(".pl");
  if (loader) {
    let gone = false;
    const leave = () => {
      if (gone) return;
      gone = true;
      setTimeout(() => {
        loader.classList.add("is-done");
        document.documentElement.classList.add("pl-gone");
        setTimeout(() => loader.remove(), 1000);
      }, Math.max(0, (calm ? 300 : 1400) - performance.now()));
    };
    if (document.readyState === "complete") leave(); else addEventListener("load", leave);
    setTimeout(leave, 4000);
  }

  // Cabeçalho fixo: ganha fundo depois do hero começar a sair, para se ler sobre secções claras.
  const bars = new Set($$('[data-framer-name="Logo White"]').map((logo) => {
    let el = logo;
    while (el && el !== document.body && !["fixed", "sticky"].includes(getComputedStyle(el).position)) el = el.parentElement;
    return el === document.body ? null : el;
  }).filter(Boolean));
  const paint = () => bars.forEach((el) => el.classList.toggle("home-bar-solid", scrollY > 40));
  bars.forEach((el) => el.classList.add("home-bar"));
  addEventListener("scroll", paint, { passive: true });
  paint();

  const video = document.querySelector("video");
  if (video) { video.muted = true; calm ? video.pause() : video.play().catch(() => {}); }

  // Menu do telemóvel.
  const MENU = [["#um-dia", "Como funciona"], ["#funcionalidades", "Funcionalidades"], ["#vantagens", "Vantagens"], ["#seguranca", "Segurança"], ["#perguntas", "Perguntas"], [APP, "Abrir a app"]];
  const menu = document.createElement("nav");
  menu.className = "home-menu";
  menu.hidden = true;
  menu.setAttribute("aria-label", "Menu");
  menu.innerHTML = MENU.map(([h, l]) => `<a href="${h}">${l}</a>`).join("");
  document.body.append(menu);
  let opener = null;
  const close = () => { menu.hidden = true; opener?.setAttribute("aria-expanded", "false"); opener = null; };
  const toggle = (btn) => {
    if (opener === btn) return close();
    close();
    opener = btn;
    const r = btn.getBoundingClientRect();
    menu.style.top = `${r.bottom + 12}px`;
    menu.style.right = `${Math.max(12, innerWidth - r.right - 60)}px`;
    menu.hidden = false;
    if (!calm && window.Motion) Motion.animate(menu, { opacity: [0, 1], y: [-8, 0] }, { type: "spring", stiffness: 520, damping: 34 });
    btn.setAttribute("aria-expanded", "true");
  };
  const burgers = $$('[data-framer-name="Mobile Menu Wrapp"] [data-framer-name="Icon"]');
  // No desktop o antigo botão com submenu é só a ligação "Perguntas".
  $$('button[data-framer-name="Default"]').filter((b) => b.textContent.trim() === "Perguntas").forEach((b) => b.addEventListener("click", () => { location.hash = "perguntas"; }));
  burgers.forEach((btn) => {
    btn.setAttribute("role", "button");
    btn.setAttribute("aria-label", "Abrir menu");
    btn.setAttribute("aria-expanded", "false");
    btn.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); toggle(btn); });
    btn.addEventListener("keydown", (e) => { if (e.key === "Enter" && btn.tagName !== "BUTTON") toggle(btn); });
  });
  document.addEventListener("click", (e) => { if (!menu.hidden && (!menu.contains(e.target) || e.target.tagName === "A")) close(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  addEventListener("scroll", close, { passive: true });

  // Mapa dos 4 Caminhos (gerado no build). Há uma versão desktop e uma compacta.
  // "Um dia no Caminho": o telemóvel mostra o momento mais perto do meio do ecrã.
  const steps = $$(".ht-step");
  const screens = $$(".ht-screens img");
  let current = -1;
  const follow = () => {
    const middle = innerHeight / 2;
    const gaps = steps.map((el) => { const r = el.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - middle); });
    const i = gaps.indexOf(Math.min(...gaps));
    if (i === current) return;
    current = i;
    steps.forEach((el, k) => el.classList.toggle("is-active", k === i));
    screens.forEach((el, k) => el.classList.toggle("is-active", k === i));
  };
  if (steps.length) { addEventListener("scroll", follow, { passive: true }); addEventListener("resize", follow); follow(); }

  // Caminhos: apontar para um na lista realça-o no mapa.
  $$(".hs-routes li").forEach((li) => {
    const pick = (on) => $$(".hs-map g[style]").forEach((g) => { g.style.opacity = !on || g.getAttribute("style").includes(li.dataset.route) ? 1 : .18; });
    li.addEventListener("pointerenter", () => pick(true));
    li.addEventListener("pointerleave", () => pick(false));
  });

  // Tio Santiago: cada pergunta mostra o tipo de resposta que ele dá.
  $$(".hs-chip").forEach((chip) => chip.addEventListener("click", () => {
    $$(".hs-chip").forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
    document.querySelector(".hs-ask").textContent = chip.textContent;
    const reply = document.querySelector(".hs-reply");
    reply.textContent = chip.dataset.answer;
    if (!calm && window.Motion) Motion.animate(reply, { opacity: [0, 1], y: [8, 0] }, { duration: .4, ease: [.22, 1, .36, 1] });
  }));

  const maps = $$(".home-routes");

  if (calm) return;

  // Scroll com inércia para roda e trackpad. O scroll continua a ser o nativo (o que é fixo e
  // "sticky" não muda); toque, teclado e barra de scroll ficam como o sistema os faz.
  if (matchMedia("(pointer: fine)").matches) {
    let target = scrollY, pos = scrollY, frame = 0, last = 0;
    const max = () => document.documentElement.scrollHeight - innerHeight;
    const stop = () => { cancelAnimationFrame(frame); frame = 0; };
    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, .05);
      last = now;
      pos += (target - pos) * (1 - Math.exp(-dt * 6));
      if (Math.abs(target - pos) < .5) pos = target;
      scrollTo({ top: pos, behavior: "instant" });
      frame = pos === target ? 0 : requestAnimationFrame(tick);
    };
    addEventListener("wheel", (e) => {
      if (e.defaultPrevented || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (!frame) target = pos = scrollY;
      const px = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1);
      // Cada impulso é limitado, para um gesto forte não atravessar secções inteiras.
      target = Math.max(0, Math.min(max(), target + Math.max(-140, Math.min(140, px)) * .85));
      if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
    }, { passive: false });
    // Um clique ou uma tecla interrompe a inércia.
    addEventListener("pointerdown", stop);
    addEventListener("keydown", stop);
  }

  // Motion: resposta física a ponteiro e toque.
  if (window.Motion) {
    const { animate, hover, press } = Motion;
    const spring = { type: "spring", stiffness: 420, damping: 26 };
    hover('a[data-framer-name="Default"][data-highlight], .hs-btn, .hf-btn', (el) => {
      animate(el, { y: -3 }, spring);
      return () => animate(el, { y: 0 }, spring);
    });
    press('a[data-framer-name="Default"][data-highlight], .hs-btn, .hf-btn', (el) => {
      animate(el, { scale: .97 }, spring);
      return () => animate(el, { scale: 1 }, spring);
    });
  }

  // GSAP: coreografia de scroll. Tudo parte do estado visível, só se esconde o que ainda não se vê.
  if (!window.gsap) return;
  gsap.registerPlugin(ScrollTrigger);
  const ease = "expo.out";
  const shown = (el) => el.getClientRects().length > 0;
  const below = (el) => shown(el) && el.getBoundingClientRect().top > innerHeight * .9;

  document.fonts.ready.then(() => {
    gsap.to("#topo video", { yPercent: 12, ease: "none", scrollTrigger: { trigger: "#topo", start: "top top", end: "bottom top", scrub: 1.2 } });

    const items = $$("[data-reveal]").filter((el) => below(el) && !el.closest("#topo"));
    gsap.set(items, { opacity: 0, y: 48 });
    ScrollTrigger.batch(items, { start: "top 92%", once: true, onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 1.4, ease: "power3.out", stagger: .14, overwrite: true }) });

    // Rodapé: a rota desenha-se do Porto a Santiago.
    const rail = document.querySelector(".hf-route");
    if (rail) {
      const stops = $$("li", rail);
      const draw = (p) => {
        rail.style.setProperty("--progress", p);
        stops.forEach((li) => li.classList.toggle("is-reached", +li.style.getPropertyValue("--at") <= p + .001));
      };
      draw(0);
      ScrollTrigger.create({ trigger: rail, start: "top 90%", end: "bottom 75%", scrub: true, onUpdate: (t) => draw(t.progress), onRefresh: (t) => draw(t.progress) });
    }
    // Caminhos: cada um desenha-se com um peregrino na ponta e recomeça; parados fora do ecrã.
    maps.forEach((svg) => {
      const loop = gsap.timeline({ paused: true });
      $$("g[style]", svg).forEach((g, i) => {
        const [, path, , walker] = g.children;
        const length = path.getTotalLength();
        const t = { p: 0 };
        const step = () => {
          const at = path.getPointAtLength(length * t.p);
          path.style.strokeDashoffset = 1 - t.p;
          walker.setAttribute("cx", at.x);
          walker.setAttribute("cy", at.y);
        };
        step();
        loop.add(gsap.timeline({ repeat: -1, repeatDelay: 1.2 })
          .set([path, walker], { opacity: 1 })
          .fromTo(t, { p: 0 }, { p: 1, duration: 1.8 + length / 140, ease: "power1.inOut", onUpdate: step })
          .to([path, walker], { opacity: 0, duration: .8 }, "+=.5"), i * .65);
      });
      ScrollTrigger.create({ trigger: svg.parentElement, start: "top bottom", end: "bottom top", onToggle: (s) => loop.paused(!s.isActive), onRefresh: (s) => loop.paused(!s.isActive) });
    });
    ScrollTrigger.refresh();
  });
})();
