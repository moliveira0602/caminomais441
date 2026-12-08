import Image from "next/image";
import * as m from "motion/react-client";
import { AccordionItem } from "@/components/motion/accordion";
import { Disclosure } from "@/components/motion/disclosure";
import { ScrollScenes } from "@/components/motion/scroll-scenes";
import * as Icons from "@/components/brand/icons";
import { Logo, ShellMark } from "@/components/brand/shell";
import { SiteHeader } from "@/components/site/header";
import { RouteMap } from "@/components/site/route-map";
import { Planner } from "@/components/site/planner";
import { InstallPanel } from "@/components/site/install";
import { InterestForm } from "@/components/site/interest-form";
import { RouteStrip } from "@/components/site/route-strip";
import { allPhotoCredits, catalog, photo, precomputedPlans, routeSummary, stagesForMap, townsForMap } from "@/lib/site-data";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? null;
const nf = new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 1 });

export default function HomePage() {
  const pilgrims = photo("peregrinos");
  const plans = precomputedPlans();

  return (
    <>
      <SiteHeader appUrl={APP_URL} />
      <main id="conteudo">
        {/* 1 · Hero — modelo "O seu companheiro digital" */}
        <section id="topo" className="relative isolate flex min-h-[640px] items-center overflow-hidden bg-navy-950 text-white sm:min-h-[min(94svh,840px)]">
          <Image data-hero-media src="/hero/caminho-entardecer.webp" alt="Ilustração: peregrinos num caminho de pedra, junto a um marco com a concha e a seta amarela" fill priority sizes="(min-width:1024px) 70vw, 100vw" className="-z-10 object-cover object-[62%_40%] lg:left-[30%] lg:w-[70%] lg:object-[35%_40%]" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(3_27_48/0.78)_0%,rgb(3_27_48/0.6)_45%,rgb(3_27_48/0.9)_100%)] lg:bg-[linear-gradient(90deg,rgb(3_27_48)_0%,rgb(3_27_48)_30%,rgb(3_27_48/0.6)_42%,rgb(3_27_48/0)_58%),linear-gradient(180deg,rgb(3_27_48/0.35)_0%,rgb(3_27_48/0)_25%,rgb(3_27_48/0)_70%,rgb(3_27_48/0.55)_100%)]" />
          <div className="mx-auto w-full max-w-7xl px-5 pb-40 pt-32 lg:px-8 lg:pb-48 lg:pt-36">
            <h1 data-hero-title className="max-w-[14ch] text-[clamp(2.5rem,5vw,4.25rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-balance">
              O seu companheiro digital no <span className="text-shell-500">Caminho de Santiago.</span>
            </h1>
            <p data-hero-fade className="mt-6 max-w-md text-[clamp(1.05rem,1.5vw,1.25rem)] leading-relaxed text-white/90">
              Planeie, navegue, registe e viva toda a experiência do Caminho.
            </p>
            <div data-hero-fade className="mt-9 flex flex-wrap gap-3">
              <m.a whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} href="#instalar" className="inline-flex h-[54px] items-center gap-2 rounded-full bg-shell-500 px-7 text-[16px] font-bold text-navy-950 transition-colors hover:bg-shell-600">Começar agora <Icons.forward className="size-5" aria-hidden /></m.a>
              <m.a whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} href="#app" className="inline-flex h-[54px] items-center gap-2.5 rounded-full border border-white/70 px-6 text-[16px] font-semibold text-white transition-colors hover:bg-white/10"><Icons.demo className="size-5" aria-hidden /> Ver como funciona</m.a>
            </div>
          </div>
          <p className="absolute right-4 top-[84px] text-[11px] text-white/70 lg:top-[92px]">Imagem ilustrativa</p>
        </section>

        {/* Barra de atalhos sobreposta à hero */}
        <div className="flow-root bg-canvas">
        <nav aria-label="O que a app faz" className="relative z-10 mx-auto -mt-24 max-w-7xl px-5 lg:-mt-28 lg:px-8">
          <ul data-hero-fade className="grid grid-cols-2 rounded-[28px] bg-warm-50 shadow-[0_24px_60px_rgb(3_27_48/0.18)] ring-1 ring-black/5 lg:grid-cols-4">
            {SHORTCUTS.map(([Icon, label, href], i) => (
              <li key={href} className={`${i % 2 ? "border-l" : ""} ${i > 1 ? "border-t lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""} border-line`}>
                <m.a href={href} initial="rest" whileHover="hover" whileTap={{ scale: 0.97 }} className="group flex h-full flex-col items-center gap-3 px-4 py-7 text-center lg:py-9">
                  <m.span variants={{ rest: { y: 0, rotate: 0 }, hover: { y: -4, rotate: -6 } }} transition={{ type: "spring", stiffness: 400, damping: 18 }} className="inline-grid"><Icon className="size-10 text-navy-900 transition-colors group-hover:text-blue-600" weight="duotone" aria-hidden /></m.span>
                  <span className="max-w-[12ch] text-[15px] font-semibold leading-snug text-navy-900 lg:text-[18px]">{label}</span>
                </m.a>
              </li>
            ))}
          </ul>
        </nav>
        </div>

        {/* 2 · Tudo num só lugar — concha e app */}
        <section className="overflow-hidden bg-canvas pb-20 pt-16 lg:pb-24 lg:pt-24">
          <div className="mx-auto grid max-w-7xl gap-16 px-5 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:px-8">
            <div className="relative mx-auto w-full max-w-[400px] sm:max-w-[470px]">
              <div aria-hidden data-spin="28" className="absolute left-0 top-[54%] hidden aspect-square sm:block w-[105%] -translate-x-[58%] -translate-y-1/2">
                <ShellMark className="w-full -rotate-90 text-shell-500" />
              </div>
              <div aria-hidden className="absolute inset-x-[10%] -bottom-3 h-10 rounded-[50%] bg-navy-950/25 blur-2xl" />
              <Image data-parallax="0.06" src="/app/mockup-home-mapa.webp" alt="Ecrãs Início e Mapa e Navegação da app Camino+ em iPhone" width={811} height={1013} sizes="(min-width:640px) 470px, 400px" loading="lazy" className="relative h-auto w-full drop-shadow-[0_30px_40px_rgb(3_27_48/0.25)]" />
            </div>
            <div>
              <h2 data-reveal-heading className="text-[clamp(2rem,4vw,3.1rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-navy-900 text-balance">Tudo o que precisa, num só lugar.</h2>
              <span aria-hidden data-draw className="mt-6 block h-1.5 w-20 origin-left rounded-full bg-shell-500" />
              <ul className="mt-9 space-y-5">
                {["Etapas, distâncias e altimetria", "Alojamentos, restaurantes e serviços", "Diário da peregrinação", "Comunidade e grupos de peregrinos"].map((x) => (
                  <li key={x} data-reveal className="flex items-center gap-4 text-[18px] text-navy-900">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-shell-500"><Icons.check className="size-4 text-navy-950" aria-hidden /></span>{x}
                  </li>
                ))}
              </ul>
              <p className="mt-9 max-w-md text-[15px] leading-relaxed text-muted">Ecrãs da app na versão de pré-visualização. Traçado OpenStreetMap, altimetria Copernicus e serviços com fonte visível.</p>
            </div>
          </div>
        </section>

        {/* 3 · Exploração dos Caminhos */}
        <section id="caminhos" className="bg-navy-950 py-24 text-white lg:py-32">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="grid gap-8">
              <div className="max-w-2xl">
                <h2 data-reveal-heading className="text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.05] tracking-[-0.03em]">{routeSummary.name}</h2>
                <p className="mt-5 text-[17px] leading-relaxed text-white/75">
                  {nf.format(routeSummary.distanceKm)} km da Sé do Porto à Catedral de Santiago, em {routeSummary.stagesCount} etapas. Traçado da relação OpenStreetMap {routeSummary.relation} e altimetria Copernicus — selecione uma etapa.
                </p>
              </div>
              <ul className="flex flex-wrap gap-2 text-caption">
                {catalog.map((r) => (
                  <li key={r.id} className={`rounded-md px-2.5 py-1.5 ${r.status === "available" ? "bg-shell-500 font-semibold text-navy-950" : "border border-white/15 text-white/60"}`}>
                    {r.name}{r.status === "in_validation" ? " · em validação" : r.status === "planned" ? " · em breve" : ""}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-12 border-t border-white/15 pt-6">
              <RouteStrip towns={townsForMap} totalKm={routeSummary.distanceKm} stages={routeSummary.stagesCount} />
            </div>
            <div data-reveal className="mt-10"><RouteMap stages={stagesForMap} towns={townsForMap} /></div>
            <p className="mt-4 text-caption text-white/50">
              Mapa © OpenFreeMap · dados © colaboradores do <a className="underline" href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> (ODbL). Traçado mantido pela comunidade OSM — confirme sempre as setas amarelas no terreno.
            </p>
          </div>
        </section>

        {/* 4 · Planeador */}
        <section id="planeador" className="bg-warm-50 py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHead title="Quantos dias precisa? Experimente." body="O mesmo algoritmo da app, com as distâncias reais de cada etapa." />
            <div data-reveal className="mt-12"><Planner plans={plans} /></div>
          </div>
        </section>

        {/* 5 · Demonstração da aplicação */}
        <section id="app" className="overflow-hidden bg-navy-900 py-24 text-white lg:py-32">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="max-w-2xl">
              <h2 data-reveal-heading className="text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.05] tracking-[-0.03em] text-balance">Veja como funciona, ecrã a ecrã.</h2>
              <p className="mt-5 text-[17px] leading-relaxed text-white/75">Os principais ecrãs da app Camino+ (versão de pré-visualização), que funciona em iPhone, Android e no navegador.</p>
            </div>
            <figure className="mt-12 lg:mt-16">
              <Image data-zoom src="/app/mockup-iphones.webp" alt="Quatro ecrãs da app Camino+ em iPhone: Assistente IA, Início com a etapa de hoje, Mapa e Navegação, e Credencial digital" width={1468} height={1013} sizes="(min-width:1280px) 1216px, 100vw" loading="lazy" className="mx-auto h-auto w-full max-w-6xl drop-shadow-[0_40px_60px_rgb(0_0_0/0.35)]" />
              <figcaption className="mx-auto mt-10 grid max-w-6xl grid-cols-2 gap-x-6 gap-y-6 border-t border-white/10 pt-8 lg:grid-cols-4">
                {[
                  ["Assistente IA", "Respostas com fontes e grau de confiança."],
                  ["Início", "A etapa de hoje, o progresso e os atalhos."],
                  ["Mapa e navegação", "Traçado OSM, altimetria e GPS offline."],
                  ["Credencial digital", "QR e carimbos de parceiros."],
                ].map(([t, d]) => (
                  <div key={t} data-reveal><p className="font-semibold">{t}</p><p className="mt-1 text-caption text-white/60">{d}</p></div>
                ))}
              </figcaption>
            </figure>
          </div>
        </section>

        {/* 6 · Funcionalidades — agrupadas pelo momento da viagem */}
        <section id="funcionalidades" className="bg-canvas py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHead title="Feita para o Caminho, não adaptada a ele." body="Do primeiro plano à chegada à Praza do Obradoiro, a app acompanha cada fase da peregrinação." />
            <div className="mt-16 grid gap-x-12 gap-y-14 lg:grid-cols-3">
              {FEATURE_GROUPS.map((g) => (
                <div key={g.title} data-reveal>
                  <h3 className="border-b-2 border-navy-900 pb-3 text-h3 font-semibold text-navy-900">{g.title}</h3>
                  <ul className="divide-y divide-line">
                    {g.items.map(([Icon, t, d]) => (
                      <li key={t} className="grid grid-cols-[28px_minmax(0,1fr)] gap-3 py-5">
                        <Icon className="mt-0.5 size-5 text-blue-600" aria-hidden />
                        <div><p className="font-semibold text-navy-900">{t}</p><p className="mt-1 text-[15px] leading-relaxed text-muted">{d}</p></div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7 · Segurança e comunidade */}
        <section id="seguranca" className="relative isolate overflow-hidden bg-navy-950 py-24 text-white lg:py-32">
          <Image src={pilgrims.src} alt="" fill sizes="100vw" className="-z-10 object-cover opacity-25" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-navy-950 via-navy-950/95 to-navy-950/60" />
          <div className="mx-auto grid max-w-7xl gap-14 px-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center lg:px-8">
            <div>
              <h2 data-reveal-heading className="max-w-2xl text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.05] tracking-[-0.03em] text-balance">A emergência nunca está atrás de um pagamento.</h2>
              <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-white/80">Disponível sem conta, sem subscrição e sem ligação. Somos claros sobre os limites: a Camino+ não faz monitorização permanente nem tem serviço de resgate próprio.</p>
              <ul className="mt-10 divide-y divide-white/10 border-y border-white/10">
                {SAFETY.map(([Icon, t, d]) => (
                  <li key={t} data-reveal className="grid grid-cols-[32px_minmax(0,1fr)] gap-4 py-5 sm:grid-cols-[32px_200px_minmax(0,1fr)]">
                    <Icon className="mt-0.5 size-5 text-shell-500" aria-hidden />
                    <p className="font-semibold">{t}</p>
                    <p className="col-start-2 text-[15px] text-white/75 sm:col-start-3">{d}</p>
                  </li>
                ))}
              </ul>
              <PhotoCredit p={pilgrims} className="mt-8 text-white/65" />
            </div>
            <div id="comunidade" data-reveal className="rounded-2xl bg-warm-50 p-7 text-ink sm:p-9">
              <Icons.community className="size-9 text-navy-900" aria-hidden />
              <h3 className="mt-5 text-[clamp(1.5rem,2.4vw,1.9rem)] font-extrabold leading-tight tracking-[-0.02em] text-navy-900 text-balance">Caminhar acompanhado, sem expor onde está.</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">Grupos por etapa, rota e língua. Ser visto por peregrinos próximos é opcional e nunca mostra a localização exata — apenas a etapa.</p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {["Privacidade por omissão", "Bloquear e denunciar", "Sem publicidade com a sua localização", "Dados exportáveis e apagáveis"].map((x) => (
                  <li key={x} className="flex items-start gap-2.5 text-[14px] font-medium text-navy-900"><Icons.safety className="mt-0.5 size-[18px] shrink-0 text-blue-600" aria-hidden />{x}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 8 · Parceiros e instituições */}
        <section id="parceiros" className="bg-canvas py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHead title="Para quem recebe o peregrino." body="Comércio local, municípios e associações jacobeias — no mesmo ecossistema, com informação verificada." />
            <div className="mt-12 grid gap-5 lg:grid-cols-2">
              <Audience
                title="Negócios parceiros"
                body="Albergues, cafés, farmácias, lojas e transporte de mochilas, visíveis para quem está a poucos quilómetros."
                items={["Perfil verificado, com horários e serviços", "Carimbo digital com QR assinado", "Destaque sempre identificado como patrocinado"]}
                cta="Quero ser parceiro"
                kind="partner"
              />
              <Audience
                dark
                title="Municípios e associações"
                body="Avisos, património e dados agregados para decidir melhor — nunca dados individuais."
                items={INSTITUTIONAL.map(([, t, d]) => `${t}: ${d.charAt(0).toLowerCase()}${d.slice(1)}`).slice(0, 3)}
                cta="Fale connosco"
                kind="institution"
              />
            </div>
          </div>
        </section>

        {/* 9 · Planos */}
        <section id="planos" className="bg-warm-50 py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <SectionHead title="Essencial e emergência, sempre grátis." body="Preços de lançamento previstos. Os pagamentos ainda não estão ativos nesta pré-visualização." />
            <div className="mt-14 grid gap-5 lg:grid-cols-2">
              <Plan name="Peregrino" price="Grátis" note="para sempre" items={["Mapas e rotas", "Planeamento essencial", "Serviços e alojamentos", "Comunidade e diário", "Segurança e 112"]} />
              <Plan name="Peregrino Plus" price="9,90 €" note="por peregrinação" highlight items={["Planeamento avançado", "Assistente IA ampliado", "Relatórios personalizados", "Offline avançado", "Personalização da jornada"]} />
            </div>
            <h3 className="mt-16 text-h3 font-semibold text-navy-900">Para negócios</h3>
            <div className="mt-5 grid gap-5 md:grid-cols-3">
              <Plan small name="Partner Basic" price="19,90 €" note="/mês" items={["Perfil verificado", "Horários e serviços", "Carimbo digital"]} />
              <Plan small name="Partner Pro" price="29,90 €" note="/mês" items={["Tudo do Basic", "Fotografias e ofertas", "Estatísticas de visitas"]} />
              <Plan small name="Partner Premium" price="49,90 €" note="/mês" items={["Tudo do Pro", "Destaque patrocinado identificado", "Reservas integradas"]} />
            </div>
          </div>
        </section>

        {/* 10 · Perguntas frequentes */}
        <section id="faq" className="bg-canvas py-20 lg:py-24">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[1fr_1.6fr] lg:px-8">
            <SectionHead title="Perguntas antes de partir." />
            <div data-reveal className="divide-y divide-line rounded-xl border border-line bg-white">
              {FAQ.map(([q, a]) => (
                <AccordionItem key={q} question={q}>{a}</AccordionItem>
              ))}
            </div>
          </div>
        </section>

        {/* 11 · Call to action — instalação direta (banner do modelo) */}
        <section id="instalar" className="relative isolate overflow-hidden bg-navy-900 py-20 text-white lg:py-24">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <ShellMark aria-hidden data-spin="30" className="absolute -left-40 -top-24 -z-10 w-[560px] -rotate-[60deg] text-navy-700/50" />
            <div className="lg:pl-48">
              <h2 data-reveal-heading className="max-w-xl text-[clamp(2.2rem,4.6vw,3.6rem)] font-extrabold leading-[1.05] tracking-[-0.035em] text-balance">Pronto para o seu Caminho?</h2>
              <p className="mb-10 mt-4 max-w-xl text-[17px] text-white/75">Instale a Camino+ gratuitamente a partir deste site, em iPhone e Android — sem loja de aplicações e sem criar conta.</p>
              <InstallPanel appUrl={APP_URL} />
            </div>
          </div>
        </section>
      </main>

      {/* 12 · Footer */}
      <footer className="bg-navy-950 pb-10 pt-16 text-white/70">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid gap-10 border-b border-white/10 pb-12 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <Logo inverse />
              <p className="mt-4 max-w-sm text-[14px]">O seu companheiro digital no Caminho de Santiago. A credencial digital é complementar à oficial e não garante a emissão da Compostela.</p>
            </div>
            <nav aria-label="Rodapé">
              <p className="text-label font-semibold uppercase tracking-wider text-white">Explorar</p>
              <ul className="mt-4 space-y-2 text-[14px]">
                {[["#caminhos", "O Caminho"], ["#planeador", "Planear"], ["#app", "A app"], ["#funcionalidades", "Ferramentas"], ["#seguranca", "Segurança e comunidade"], ["#parceiros", "Parceiros"], ["#planos", "Planos"], ["#faq", "Perguntas frequentes"]].map(([h, l]) => <li key={h}><a className="hover:text-white" href={h}>{l}</a></li>)}
              </ul>
            </nav>
            <div>
              <p className="text-label font-semibold uppercase tracking-wider text-white">Dados abertos</p>
              <ul className="mt-4 space-y-2 text-[14px]">
                <li><a className="hover:text-white" href="https://www.openstreetmap.org/copyright">OpenStreetMap (ODbL)</a></li>
                <li><a className="hover:text-white" href={routeSummary.sourceUrl}>Waymarked Trails · relação {routeSummary.relation}</a></li>
                <li><a className="hover:text-white" href="https://open-meteo.com">Open-Meteo · Copernicus DEM</a></li>
                <li><a className="hover:text-white" href="https://openfreemap.org">OpenFreeMap</a></li>
              </ul>
            </div>
          </div>
          <details className="mt-8 text-caption">
            <summary className="cursor-pointer text-white/70 hover:text-white">Créditos fotográficos (Wikimedia Commons)</summary>
            <ul className="mt-3 grid gap-1 sm:grid-cols-2">
              {allPhotoCredits.map((c) => <li key={c.id}><a className="hover:text-white" href={c.sourceUrl}>{c.title.replace(/^File:/, "").replace(/\.[a-z]+$/i, "")}</a> — {c.author} · {c.license}</li>)}
            </ul>
          </details>
          <p className="mt-8 text-caption text-white/45">© Camino+ · Versão de pré-visualização.</p>
        </div>
      </footer>
      {/* Última no mesmo limite de hidratação da página: só anima depois de todo o HTML estar hidratado. */}
      <ScrollScenes />
    </>
  );
}

type Row = [typeof Icons.map, string, string];
const FEATURE_GROUPS: { title: string; items: Row[] }[] = [
  { title: "Antes de partir", items: [
    [Icons.planner, "Planeador inteligente", "Agrupa etapas pela sua distância diária e ritmo, com dias de descanso."],
    [Icons.accommodation, "Alojamentos", "Albergues, hostels e hotéis perto do fim da etapa, com filtros até 5 e 10 km."],
    [Icons.offline, "Mapas offline", "Descarregue as etapas antes de sair; percurso e emergência ficam no telemóvel."],
  ] },
  { title: "No caminho", items: [
    [Icons.map, "Navegação GPS", "Posição no traçado, quilómetros feitos e aviso a mais de 120 m do Caminho."],
    [Icons.water, "Água e serviços", "Fontes, farmácias, saúde, mercados e restaurantes ao longo do percurso."],
    [Icons.assistant, "Buen Camino AI", "Respostas sobre a sua etapa, com fontes e grau de confiança."],
  ] },
  { title: "Depois de cada etapa", items: [
    [Icons.journal, "A minha jornada", "Diário, estatísticas registadas e relatório final da peregrinação."],
    [Icons.credential, "Credencial digital", "Complementar à oficial, com carimbos de parceiros verificados."],
    [Icons.heritage, "Património", "O significado da concha, da seta amarela e do que ver em cada vila."],
  ] },
];
const SHORTCUTS: [typeof Icons.map, string, string][] = [
  [Icons.navigate, "Navegação por etapas", "#caminhos"],
  [Icons.place, "Planeamento da jornada", "#planeador"],
  [Icons.accommodation, "Alojamentos e serviços", "#funcionalidades"],
  [Icons.community, "Comunidade de peregrinos", "#comunidade"],
];
const SAFETY: Row[] = [
  [Icons.call, "112 a um toque", "Número europeu de emergência, em Portugal e em Espanha."],
  [Icons.place, "Coordenadas prontas", "Copiar e partilhar a sua posição por mensagem."],
  [Icons.checkIn, "Contactos e check-in", "Avise quem escolher de que chegou bem."],
  [Icons.offRoute, "Fora do traçado", "Alerta quando se afasta mais de 120 m do Caminho."],
];
const INSTITUTIONAL: Row[] = [
  [Icons.institution, "Camino Insights", "Fluxos agregados e anónimos por etapa e época — nunca dados individuais."],
  [Icons.heritage, "Património e cultura", "Conteúdos oficiais, horários de visita e eventos locais."],
  [Icons.weather, "Avisos e informação", "Desvios, obras e alertas publicados diretamente na app."],
  [Icons.community, "Associações", "Gestão de albergues e voluntariado ligada à comunidade."],
];

const FAQ: [string, string][] = [
  ["Preciso de descarregar a app de uma loja?", "Não. A Camino+ instala-se diretamente a partir deste site, em iPhone (Safari → Partilhar → Adicionar ao ecrã principal) e em Android (Chrome → Instalar app). As versões nas lojas chegarão mais tarde."],
  ["Funciona sem rede?", "Sim. O percurso, a informação de emergência e o diário ficam no telemóvel. Antes de partir, descarregue o mapa de cada etapa a partir do ecrã Mapa."],
  ["A credencial digital substitui a oficial?", "Não. É complementar à credencial oficial do peregrino e não garante a emissão da Compostela, que é atribuída pela Oficina do Peregrino em Santiago."],
  ["De onde vêm os dados?", "O traçado vem do OpenStreetMap (relação comunitária do Caminho Português Central), a altimetria do modelo Copernicus e a previsão do Open-Meteo. Cada ponto mostra a fonte e o estado de verificação."],
  ["A minha localização é partilhada?", "Não, por omissão. A localização é usada no seu dispositivo para o progresso e alertas. A visibilidade na comunidade é opcional e nunca mostra a posição exata. Nunca é usada para publicidade."],
];

function Audience({ title, body, items, cta, kind, dark }: { title: string; body: string; items: string[]; cta: string; kind: "partner" | "institution"; dark?: boolean }) {
  return (
    <div data-reveal className={`flex flex-col rounded-2xl p-7 sm:p-9 ${dark ? "bg-navy-900 text-white" : "border border-line bg-warm-50"}`}>
      <h3 className={`text-[1.6rem] font-extrabold tracking-[-0.02em] ${dark ? "" : "text-navy-900"}`}>{title}</h3>
      <p className={`mt-2 text-[15px] leading-relaxed ${dark ? "text-white/75" : "text-ink-soft"}`}>{body}</p>
      <ul className="mt-6 space-y-3">
        {items.map((x) => <li key={x} className={`flex gap-2.5 text-[15px] ${dark ? "text-white/90" : "text-navy-900"}`}><Icons.check className="mt-0.5 size-5 shrink-0 text-shell-500" aria-hidden />{x}</li>)}
      </ul>
      <Disclosure label={cta} buttonClassName={dark ? "bg-shell-500 text-navy-950 hover:bg-shell-600" : "bg-navy-900 text-white hover:bg-navy-800"}>
        <InterestForm kind={kind} />
      </Disclosure>
    </div>
  );
}

function SectionHead({ title, body }: { title: string; body?: string }) {
  return (
    <div className="max-w-2xl">
      <h2 data-reveal-heading className="text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.05] tracking-[-0.03em] text-navy-900 text-balance">{title}</h2>
      {body ? <p className="mt-5 text-[17px] leading-relaxed text-ink-soft">{body}</p> : null}
    </div>
  );
}

function PhotoCredit({ p, className = "" }: { p: { author: string; license: string; sourceUrl: string }; className?: string }) {
  return <p className={`text-[11px] ${className}`}>Foto: <a className="underline-offset-2 hover:underline" href={p.sourceUrl}>{p.author}</a> · {p.license} · Wikimedia Commons</p>;
}

function Plan({ name, price, note, items, highlight, small }: { name: string; price: string; note: string; items: string[]; highlight?: boolean; small?: boolean }) {
  return (
    <m.div data-reveal whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 300, damping: 22 }} className={`flex flex-col rounded-xl p-7 ${highlight ? "bg-navy-900 text-white shadow-raised" : "border border-line bg-white"}`}>
      <p className={`font-semibold ${highlight ? "text-shell-500" : "text-blue-600"}`}>{name}</p>
      <p className={`mt-3 ${small ? "text-h1" : "text-[2.75rem]"} tabular font-bold leading-none tracking-[-0.03em]`}>{price} <span className={`text-body font-medium ${highlight ? "text-white/70" : "text-muted"}`}>{note}</span></p>
      <ul className="mt-6 space-y-2.5 text-[15px]">
        {items.map((i) => <li key={i} className="flex gap-2.5"><Icons.check className={`mt-0.5 size-5 shrink-0 ${highlight ? "text-shell-500" : "text-success"}`} />{i}</li>)}
      </ul>
    </m.div>
  );
}
