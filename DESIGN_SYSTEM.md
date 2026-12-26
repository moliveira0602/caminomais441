# Camino+ — Design System

**Heritage meets Technology.** A tecnologia ao serviço de uma jornada milenar.

- **Fonte única:** `apps/mobile/src/theme.ts` (app iOS, Android e PWA).
- **Espelho no site:** `apps/web/src/app/globals.css`, com os mesmos valores em classes Tailwind (`bg-gold`, `text-ink`, `bg-soft`…).
- **Regra:** nenhum componente tem cores fixas. Se faltar um tom, cria-se um token. Para transparências usa-se `alpha(color.x, 0.5)`.

## Cor

| Papel | Token (app) | Site | Valor |
|---|---|---|---|
| Ação principal | `primary`, `primaryHover`, `primaryForeground` | `gold`, `gold-hover`, `forest` | #FFB800, #E5A600, #262B24 |
| Destaque suave | `primarySoft`, `primaryInk` | `gold-soft`, `gold-ink` | #FFF1CC, #6E4F00 |
| Percurso e secundário | `secondary`, `secondaryStrong` | `green`, `green-strong` | #53634A, #3F4C38 |
| Tio Santiago e património | `earth`, `earthSoft` | `earth`, `earth-soft` | #805739, #F3E9DF |
| Fundo | `background` | `canvas` | #F5F1E8 |
| Superfícies | `surface`, `surfaceSecondary`, `surfaceMuted` | `surface`, `soft`, `sunken` | #FFFFFF, #E3E7DC, #F4F3EC |
| Superfícies escuras | `surfaceDark`, `surfaceDarkRaised` | `forest`, `forest-raised` | #262B24, #363E32 |
| Texto | `textPrimary`, `textSecondary`, `textPlaceholder` | `ink`, `muted`, `placeholder` | #262B24, #65665E, #74756C |
| Texto sobre escuro | `onDark`, `onDarkMuted`, `white` | `white` | #F5F1E8, #B5BCAF, #FFFFFF |
| Contornos | `border`, `borderStrong` | `line`, `line-strong` | #DDDCD3, #8A8B80 |
| Estado | `success`, `warning`, `danger`, `info` | iguais | #398052, #D99024, #C44747, #467A9B |

Cada estado tem `…Text` (no site `…-ink`) para texto, `…Bg` para fundo e, no app, `…Border` para contorno.

### Onde usar

- **Camino Gold:** um botão principal por bloco, aba ativa, progresso, conquistas e marca. O texto por cima é sempre Forest Black.
- **Pilgrim Green:** traçado da etapa, filtros ativos, ícones de lista e ligações.
- **Earth Brown:** Tio Santiago e património. Nunca como fundo de ecrã.
- **Vermelho:** só emergência, erro e ações destrutivas.

### Contrastes medidos (WCAG 2.2 AA: 4,5:1 texto, 3:1 texto grande e controlos)

| Combinação | Rácio | |
|---|---|---|
| Forest Black sobre Camino Gold | 8,3 | ✓ |
| Camino Gold sobre branco | 1,7 | ✗ nunca usar em texto ou ícones |
| Branco sobre Pilgrim Green | 6,5 | ✓ |
| Texto secundário sobre Stone Cream | 5,2 | ✓ |
| Texto secundário sobre `surfaceSecondary` | 4,6 | ✓ |
| `warning` sobre branco | 2,6 | ✗ em texto usar `warningText` (6,5) |
| `success`, `danger`, `info` sobre Stone Cream | 4,1 a 4,3 | ✗ em texto usar a variante `…Text` |

### Mapa e categorias

`categoryColor` dá a cor de cada tipo de ponto no mapa, nos serviços e nas listas. `MAP_COLORS` (`components/map/map-script.ts`) trata dos elementos do mapa: etapa atual em verde-floresta, etapas feitas em dourado, posição em Forest Black com halo dourado. Todas as linhas têm contorno branco.

## Tipografia

Atkinson Hyperlegible Next em toda a interface, pela legibilidade ao sol e em movimento. Source Serif 4 só em texto editorial. A palavra «Camino+» mantém a fonte original da marca. Usar sempre `<Text variant="…">`; o corpo tem 17 px.

## Forma

- **Raio:** `md` 12 em botões, campos e filtros; `lg` 16 em cartões; `xl` 22 em painéis.
- **Sombra:** `card`, `raised` e `sheet`, sempre discretas.
- **Toque:** 44 px em ícones, 48 px em botões, 56 px nas ações principais.
- **Movimento:** `src/motion`, que respeita «reduzir movimento».

## Componentes (`src/components/ui.tsx`)

- **`Button`:** `primary`, `secondary`, `outline`, `ghost`, `danger`, `shell` (igual a `primary`), `inverse` e `glass` (sobre fotografia).
- **`Badge`:** `neutral`, `brand`, `success`, `warning`, `danger`, `shell`, `demo`.
- **`Notice`:** `brand`, `neutral`, `warning`, `danger`, `demo`.
- **`ProgressBar`:** usar `inverse` em painéis escuros, para 0 % não parecer cheio.

## Tio Santiago

Nome oficial: **Tio Santiago**. Assinatura: «O teu companheiro de Caminho.» Usar só os ficheiros oficiais em `assets/images` (`tio-santiago-avatar`, `mascote-trilha`, `tio-santiago-logo`). O logótipo tem texto escuro, por isso só assenta em fundos claros. Aparece no fim do onboarding, na Início, no chat e em «Sobre».

## Tema escuro

Não existe seletor e o app declara `userInterfaceStyle: "light"`. Os valores estão preparados em `colorDark`.
