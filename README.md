<p align="center">
  <img src="%C3%8Dcone%20Amarelo%20de%20Concha%20do%20Caminho.png" alt="Camino+" width="96" />
</p>

<h1 align="center">Camino+</h1>

<p align="center">
  <strong>O companheiro digital do peregrino no Caminho de Santiago.</strong><br />
  Planear, navegar, registar e viver cada etapa — com informação verificada e fontes visíveis.
</p>

<p align="center">
  <a href="https://camino-plus.vercel.app">Site</a> ·
  <a href="https://camino-plus.expo.app">App (instalar sem loja)</a>
</p>

---

## Visão geral

O Camino+ é um ecossistema para peregrinos, comércio local e entidades do Caminho de Santiago, composto por:

- **App móvel** para iPhone e Android, instalável diretamente a partir do site como PWA — sem App Store nem Google Play — e também executável de forma nativa com Expo.
- **Site institucional** com o percurso real num mapa interativo, um planeador de etapas e a instalação da app por QR.
- **Camada de dados partilhada** com o traçado, as etapas e os serviços de três rotas — Português Central, Francês e Inglês —, obtidos de fontes abertas e verificáveis.

> **Estado:** versão de pré-visualização. A app e o site funcionam com dados reais; contas, pagamentos e a persistência de contactos de parceiros ainda não estão ativos (ver [Roteiro](#roteiro)).

## Princípios

- **Só dados reais.** Percurso, distâncias, altimetria e serviços vêm de fontes abertas, com a fonte indicada. Nunca se inventam preços, horários, disponibilidade ou contactos.
- **Emergência nunca é paga.** O botão 112, as coordenadas, os contactos de emergência e o check-in estão sempre disponíveis, sem conta e sem subscrição.
- **Privacidade por omissão.** Perfil, diário, foto e localização ficam no dispositivo. A visibilidade na comunidade é opcional e nunca mostra a posição exata.
- **Funciona sem rede.** Percurso e informação de emergência ficam disponíveis offline.
- **Credencial honesta.** A credencial digital é complementar à oficial e não garante a emissão da Compostela.

## Funcionalidades

### App

| Área | O que faz |
|---|---|
| Início | Etapa atual, progresso até Santiago e atalhos para as áreas principais |
| O meu Caminho | Etapas da rota escolhida (Português Central, Francês ou Inglês) com distância, desnível e dificuldade; o progresso é guardado por rota |
| Mapa e navegação | Traçado OSM, perfil de altimetria, posição GPS e aviso a mais de 120 m do percurso |
| Alojamentos e serviços | Albergues, água, farmácias, saúde, restaurantes e lojas ao longo do percurso (OpenStreetMap) |
| Assistente | Respostas sobre a etapa com fonte e grau de confiança; deteta urgências e encaminha para o 112 |
| Segurança (SOS) | 112 a um toque, coordenadas para copiar e partilhar, contactos e check-in |
| Credencial digital | QR do peregrino e histórico de carimbos de parceiros |
| Diário e relatório | Entradas por etapa e relatório final construído apenas com dados registados |
| Património | Significado da concha, da seta amarela e pontos de interesse histórico por etapa |
| Perfil | Ritmo, distância diária, língua, foto de perfil, exportação e eliminação de dados |

Línguas: português, espanhol e inglês completos; francês, alemão e italiano parciais (as chaves em falta recorrem ao inglês).

### Site

- Hero, apresentação da app e mockups reais dos ecrãs
- Mapa interativo do percurso com seleção de etapa (MapLibre + OpenFreeMap)
- Planeador de dias por distância diária e ritmo, com o mesmo algoritmo da app
- Secções de segurança, comunidade, parceiros, instituições, planos e perguntas frequentes
- Instalação direta da app (instruções para iOS e Android, QR no computador)
- Animações de scroll (GSAP + ScrollTrigger) e microinterações (Motion), respeitando *reduzir movimento*

## Arquitetura

```
camino+/
├── apps/
│   ├── mobile/        App Expo (iOS, Android e web/PWA)
│   └── web/           Site institucional Next.js
├── packages/
│   └── data/          Percurso, etapas, POIs, fotografias, marca e biblioteca de ícones
└── scripts/           Importação de dados, fotografias e verificação de ícones
```

O repositório não usa workspaces npm: cada app tem as suas dependências e importa `@camino/data` diretamente do código-fonte (caminhos TypeScript, Metro e Turbopack).

### Tecnologias

| Camada | Stack |
|---|---|
| App | Expo SDK 58, React Native 0.88, Expo Router, Zustand, MapLibre GL (WebView), ícones Solar (Iconify), Plus Jakarta Sans + Fraunces |
| Site | Next.js 16 (App Router, Cache Components), React 19, Tailwind CSS 4, GSAP, Motion, MapLibre GL |
| Dados | OpenStreetMap, Copernicus DEM (via Open-Meteo), Wikimedia Commons |
| Alojamento | EAS Hosting (app web) · Vercel (site) |

## Dados e fontes

| Dado | Fonte | Licença |
|---|---|---|
| Traçado e etapas | Relações OSM via Waymarked Trails: Central [12786090](https://www.openstreetmap.org/relation/12786090), Francês [2163573](https://www.openstreetmap.org/relation/2163573), Norte [19001007](https://www.openstreetmap.org/relation/19001007), Inglês [1102966](https://www.openstreetmap.org/relation/1102966) | ODbL |
| Pontos de interesse (2 171) | OpenStreetMap (espelhos Overpass) | ODbL |
| Altimetria | Copernicus DEM via Open-Meteo | CC BY 4.0 |
| Previsão do tempo | Open-Meteo | CC BY 4.0 |
| Mapa base | OpenFreeMap | ODbL / OpenMapTiles |
| Ícones | [Solar](https://icones.js.org/collection/solar) © 480 Design (via Iconify) | CC BY 4.0 |
| Fotografias | Wikimedia Commons (autor e licença indicados em cada imagem) | CC BY / CC BY-SA |

Os dados são gerados por `scripts/import-camino.mjs` e versionados em `packages/data/data`. A imagem da hero do site é uma ilustração e está identificada como tal.

## Começar

Requisitos: Node.js 22+ e npm. Para testar no telemóvel, a app Expo Go.

```bash
# App — Expo Go no telemóvel (mesma rede) ou web em http://localhost:8081
cd apps/mobile
npm install
npx expo start --lan

# Site — http://localhost:3200
cd apps/web
npm install
npm run dev
```

### Variáveis de ambiente do site

| Variável | Uso |
|---|---|
| `NEXT_PUBLIC_APP_URL` | Endereço da app — botão «Abrir a app» e QR de instalação |
| `NEXT_PUBLIC_SITE_URL` | Endereço público do site (metadados e partilha) |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Formulário de contacto. Sem elas, o formulário informa que não está ativo e não guarda nada |

As chaves privadas nunca são expostas ao cliente. Use `.env.local` (ignorado pelo Git).

## Apps para iPhone e Android

O seguimento com o ecrã bloqueado e o aviso de desvio só existem nas apps compiladas (não no Expo Go nem na web).

```bash
cd apps/mobile
npx eas-cli build --profile preview --platform android   # APK para testar
npx eas-cli build --profile production --platform all    # para as lojas
npx eas-cli submit --profile production --platform all
```

São precisas contas de programador na Apple e na Google.

## Verificação

```bash
cd apps/web    && npm run typecheck && npm run lint && npm run check:icons
cd apps/mobile && npx tsc --noEmit && npm test && npm run check:icons
```

`check:icons` garante que a app e o site usam a mesma biblioteca semântica de ícones (`packages/data/src/icons.ts`) e que nenhum ecrã importa o pacote de ícones diretamente.

## Publicação

| Destino | Comando | Produção |
|---|---|---|
| App (PWA) — EAS Hosting | `cd apps/mobile && npm run build:web && npx eas-cli deploy --prod` | https://camino-plus.expo.app |
| Site — Vercel | `npx vercel deploy --prod` (a partir da raiz; projeto com Root Directory `apps/web`) | https://camino-plus.vercel.app |

## Roteiro

- [x] App com percurso real, mapa, serviços, assistente, SOS, credencial, diário e perfil
- [x] Instalação direta como PWA, sem loja
- [x] Site institucional com mapa, planeador e instalação
- [ ] Contas e sincronização (Supabase com PostGIS e RLS)
- [ ] Persistência dos pedidos de parceiros e instituições
- [ ] Assistente com modelo de linguagem e ferramentas (atualmente responde com dados verificados locais)
- [ ] Pagamentos (Stripe) para planos Peregrino Plus e parceiros
- [ ] Portais de Parceiros, Insights e Administração
- [x] Rotas Francesa e Inglesa (dados OSM; traçado comunitário, não certificado)
- [ ] Caminho do Norte — traçado importado, mas sem altimetria nem pontos de interesse; escondido até os ter
- [ ] Rotas adicionais (Português da Costa, Interior, Primitivo, Via de la Plata), apenas depois de verificadas — a da Costa aguarda um traçado completo Porto → Viana no OSM
- [x] GPS com o ecrã bloqueado, aviso de desvio e mapa offline nas apps (testado em emulador Android; falta iPhone)
- [ ] Publicação na App Store e no Google Play

## Licença

Todos os direitos reservados. Os dados e as fotografias de terceiros mantêm as respetivas licenças, indicadas acima e junto de cada imagem.
