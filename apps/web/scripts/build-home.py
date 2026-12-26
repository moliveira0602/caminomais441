#!/usr/bin/env python3
"""Gera public/home/index.html a partir de camino-template/index.html (export Framer).

A estrutura e o CSS do template ficam intactos: só mudam textos, imagens, ligações e cores.
O runtime do Framer é removido (reporia os textos originais) e substituído por home.js.
Uso: python3 apps/web/scripts/build-home.py
"""
import html, json, pathlib, re, shutil, subprocess, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[3]
OUT = ROOT / "apps/web/public/home"
APP = "https://camino-plus.expo.app"
OSM = "https://www.openstreetmap.org/copyright"

src = (ROOT / "camino-template/index.html").read_text()

# 1. Sem scripts (inclui o Google Analytics do template), crachá Framer nem metadados do template.
src = re.sub(r"<script\b.*?</script>", "", src, flags=re.S)
src = re.sub(r"<!--.*?-->", "", src, flags=re.S)  # comentários do Framer
src = re.sub(r'<div id="__framer-badge-container".*?(?=</body>)', "", src, flags=re.S)
src = re.sub(r'<link[^>]*(?:modulepreload|rel="canonical"|rel="icon"|apple-touch-icon)[^>]*>', "", src)
src = re.sub(r'<meta[^>]*(?:og:|twitter:|framer-|name="generator"|name="description")[^>]*>', "", src)
src = re.sub(r"<title>.*?</title>", "", src, flags=re.S)
src = src.replace('lang="en"', 'lang="pt-PT"', 1).replace(' data-redirect-timezone="1"', "")

# 2. Textos (nó de texto exato → novo texto).
FAQ = [
    ("Preciso de uma loja de apps?", "Instalação direta", "Não. A Camino+ instala-se a partir do site: em iPhone, no Safari, Partilhar → Adicionar ao ecrã principal; em Android, no Chrome, Instalar app."),
    ("Funciona sem rede?", "No caminho", "Sim. O percurso, a informação de emergência e o diário ficam no telemóvel. Antes de partir, descarregue o mapa de cada etapa no ecrã Mapa."),
    ("Substitui a credencial oficial?", "Credencial digital", "Não. É complementar à credencial oficial do peregrino e não garante a emissão da Compostela, atribuída pela Oficina do Peregrino em Santiago."),
    ("De onde vêm os dados?", "Fontes visíveis", "Traçado do OpenStreetMap, altimetria do modelo Copernicus e previsão do Open-Meteo. Cada ponto mostra a fonte e o estado de verificação."),
    ("A minha localização é partilhada?", "Privacidade", "Não, por omissão. A localização é usada no seu dispositivo para o progresso e os alertas. A visibilidade na comunidade é opcional e nunca é exata."),
    ("Quanto custa?", "Planos", "O essencial e a emergência são grátis. Está previsto o Peregrino Plus a 9,90 € por peregrinação e planos para negócios desde 19,90 € por mês. Os pagamentos ainda não estão ativos."),
]
T = {
    "About us": "Como funciona", "Projects": "Funcionalidades", "Services": "Vantagens", "Blog": "Segurança", "All pages": "Perguntas",
    "Contact us": "Abrir a app",
    "Embrace the wind,": "O Caminho inteiro,",
    "embrace your power.": "no\u00a0seu\u00a0bolso.",
    "Our innovative solutions, including solar, wind, and energy storage systems, are designed to reduce carbon footprints and provide cost-effective power for homes and businesses.":
        "Planeie ao seu ritmo, navegue etapa a etapa, pergunte ao Tio Santiago e chegue a Santiago com a jornada registada. Quatro Caminhos, numa só app, que continua consigo quando a rede falha.",
    "Get started": "Começar agora",
    "What we do": "O que é a Camino+",
    "We are dedicated to making clean power accessible, affordable, and effective.": "Mais do que chegar ao destino. Viver cada passo.",
    "About Company": "Ver como funciona",
    "Sunergy was founded with a vision to drive sustainable energy solutions that empower individuals, businesses, and communities.":
        "Um só lugar para planear, navegar, cuidar de si e guardar memórias, do primeiro dia à Praza do Obradoiro.",
    "Learn more": "Saber mais",
    "70%": "4", "Savings on Energy Bills": "Caminhos disponíveis",
    "100%": "1965 km", "Renewable Energy": "De traçados na app",
    "50K+": "84", "Homes Powered": "Etapas com altimetria",
    "30%": "0 €", "Increase in Home Value": "Para o essencial",
    "$31M": "3", "Worth of savings": "Idiomas na app",
    "10M+": "112", "Tons of CO₂ Avoided": "Emergência a um toque",
    "Our Services": "Funcionalidades",
    "Our solutions, your sustainable future.": "Feita para o Caminho, não adaptada a ele.",
    "View all": "Ver tudo",
    "Custom Solar Solutions": "Planeador inteligente",
    "Harness the power of the sun with our solar installations, designed to maximize efficiency and reduce costs for homes and businesses.":
        "Cria o plano a partir da sua distância diária e ritmo, com dias de descanso. Exporta para GPX e mostra onde dormir perto do fim de cada etapa.",
    "Wind Energy Systems": "Mapas e navegação",
    "Our wind energy solutions provide reliable power that works with other systems, helping clients achieve independence.":
        "GPS sobre o traçado, quilómetros feitos, aviso fora do Caminho e indicações a pé até albergues, água e farmácias.",
    "Advanced Energy Storage": "Tio Santiago",
    "Store energy with our advanced battery systems, ensuring uninterrupted power and optimized usage during peak demand.":
        "O guia que responde sobre a sua etapa, o tempo, a água e o património, com fontes e grau de confiança.",
    "Green Solutions": "Cuidados e água", "Energy Storage": "Alojamentos", "Solar Power": "Credencial digital",
    "Our benefits": "Porquê a Camino+",
    "Benefits of": "Vantagens da", "Sunergy": "Camino+",
    "Lower energy costs": "Funciona sem rede",
    "Environmental stewardship": "Nada é inventado",
    "Boosted property value": "Emergência sempre grátis",
    "Our commitment to sustainability and cutting-edge technology ensures you’ll enjoy energy that’s not only reliable but also beneficial in multiple ways.":
        "Somos claros sobre o que a app faz e o que não faz: informação com fonte visível, sem publicidade com a sua localização.",
    "Our approach": "Ver a app",
    "Our achievements": "Segurança e cuidados",
    "We’re proud to advance renewable innovation, making a real impact on communities and the environment.":
        "A emergência nunca está atrás de um pagamento, e o seu corpo também faz o Caminho.",
    "Over 100,000 Homes Powered": "112 a um toque",
    "We’ve successfully installed solar and wind systems in thousands of homes, helping families consistently save on energy and gain true independence.":
        "Número europeu de emergência, coordenadas prontas a copiar e check-in para avisar quem escolher. Sem conta e sem subscrição.",
    "15M+ Tons of CO₂ Prevented": "Alerta fora do traçado",
    "Our renewable installations have already prevented millions of tons of emissions, driving real, measurable progress against climate change.":
        "A app avisa quando se afasta do Caminho. Não faz monitorização permanente nem tem serviço de resgate próprio.",
    "Industry Recognition": "Cuidados para o corpo",
    "Sunergy has been recognized as a leader in renewable energy by multiple industry organizations, a testament to our dedication to quality and innovation.":
        "Estimativa de água para a etapa, conselhos de alimentação e de pés, e a lista do que levar na mochila.",
    "Strong Partnerships": "Comunidade e parceiros · em breve",
    "We’ve strategically partnered with governments, environmental groups, and tech leaders to expand our reach and significantly boost impact.":
        "Grupos por etapa e carimbos digitais de parceiros estão em preparação. Ser visto será sempre opcional, sem localização exata.",
    "Let’s get started": "Começar agora",
    "Testimonials": "Perguntas frequentes",
    "What customers say.": "Perguntas antes de partir.",
    "Join the renewable energy movement with Sunergy.": "Pronto para o seu Caminho?",
    "Discover sustainable solutions that reduce costs and environmental impact. Take the first step today!":
        "Instale a Camino+ gratuitamente, em iPhone e Android, sem loja de aplicações e sem criar conta.",
    "Get a free consultation": "Abrir a app",
}

# Cartões de testemunhos → perguntas frequentes (não se inventam testemunhos).
PEOPLE = ["Emily Carter", "James Nolan", "Daniel Reyes", "Liam Turner", "Sophia Bennett", "Ethan Brooks"]
ROLES = ["CEO of ACD Solution", "Architect Designer", "Project Manager", "Architect Designer", "CEO of ACD Solution", "Project Manager"]
QUOTE_STARTS = ["Choosing ", "Working with Sunergy", "We were initially", "Sunergy made going", "I did a lot", "Sunergy was professional"]

unmapped, card = set(), 0
def text(node):
    global card
    raw = html.unescape(node)
    key = raw.strip()
    if not key:
        return node
    if key in PEOPLE:
        card = PEOPLE.index(key)
        new = FAQ[card][0]
    elif key in ROLES:
        new = FAQ[card][1]
    elif any(key.startswith(q) for q in QUOTE_STARTS):
        new = FAQ[card][2]
    elif key in T:
        new = T[key]
    else:
        unmapped.add(key)
        return node
    return html.escape(raw.replace(key, new), quote=False)

# O rodapé do template é substituído pelo rodapé próprio (ver home-footer.html).
FOOT = "<!--rodape-->"
# Fica fora das variantes por breakpoint, senão só apareceria no desktop.
at = src.rfind('<div class="ssr-variant', 0, src.index("<footer"))
src = re.sub(r"<footer\b.*?</footer>", "", src[:at] + FOOT + src[at:], flags=re.S)
parts, skip = re.split(r"(<[^>]+>)", src), False
for i, part in enumerate(parts):
    if part.startswith("<"):
        if re.match(r"<(style|svg)\b", part): skip = not part.endswith("/>")
        elif re.match(r"</(style|svg)>", part): skip = False
    elif not skip:
        parts[i] = text(part)
src = "".join(parts)

# 3. Ligações (pela página de destino no template).
LINKS = {
    "about-us.html": "#um-dia", "projects.html": APP, "services.html": "#funcionalidades", "blog.html": "#perguntas",
    "contact-us.html": APP, "how-we-work.html": "#um-dia", "index.html": "#topo",
    "services/custom-solar-solutions.html": "#funcionalidades", "services/wind-energy-systems.html": "#funcionalidades",
    "services/advanced-energy-storage.html": "#funcionalidades",
}
src = re.sub(r'href="([^"]*)"', lambda m: f'href="{LINKS[m.group(1)]}"' if m.group(1) in LINKS else m.group(0), src)
# O menu usa as mesmas páginas do template com destinos próprios, sem repetições.
for label, anchor in [("Funcionalidades", "#funcionalidades"), ("Vantagens", "#vantagens"), ("Segurança", "#seguranca"), ("Perguntas", "#perguntas")]:
    src = re.sub(rf'href="[^"]*"([^>]*)>{label}</a>', rf'href="{anchor}"\1>{label}</a>', src)

# 4. Imagens: nome do ficheiro no template → (ficheiro local, texto alternativo).
IMG = {
    "axh6uBVzfcWemJ09UA0Xht6Wv8.jpg": ("caminho-entardecer.webp", "Ilustração: peregrinos num caminho de pedra ao entardecer"),
    "3S50tAV2rPz1CBehjzWS8Whbk4c.jpg": ("px-peregrinos.jpg", "Peregrinos num trilho de floresta"),
    "oOEwEG6Y9xRXDwmKHVA6ETbOBo.jpg": ("app-ecras.webp", "Ecrãs da app Camino+: assistente, etapa de hoje, mapa e credencial"),
    "I63aDOGkxJKmUUtuNtByyqTZAHU.jpg": ("px-catedral.jpg", "Catedral de Santiago de Compostela"),
    "nfgSPqsGj213F4PIFCsjA3aYUZU.jpg": ("px-marco.jpg", "Marco do Caminho com a concha e a seta amarela"),
    "OaYngPEQ27DzmqBL1PvPjOYwB0.jpg": ("px-botas.jpg", "Botas de caminhada no trilho"),
    "GKRd3yeXTmQdgJuBafCI0xQljPI.jpg": ("px-bordoes.jpg", "Bordões de peregrino com conchas"),
    "IcGscMsDgeYaNJq93IPudkHZlI.jpg": ("px-porto.jpg", "Porto visto do rio Douro"),
    "7V7QQJNd3TOGvCfYlKKuCRjl60.jpg": ("px-santiago.jpg", "Catedral de Santiago"),
    "QO3UaBl1GWH4tT921xBY1K4koE.jpg": ("px-concha.jpg", "Concha de vieira"),
}
def img(m):
    tag = m.group(0)
    name = re.search(r'\ssrc="[^"]*/images/([^"?]+)', tag)
    if not name or name.group(1) not in IMG: return tag
    file, alt = IMG[name.group(1)]
    tag = re.sub(r'\s(?:srcset|sizes|alt|src)="[^"]*"', "", tag)
    fit = ";object-fit:contain" if file.startswith("app-") else ""
    if fit: tag = re.sub(r"object-fit:\s*cover", "object-fit:contain", tag)
    return tag.replace("<img", f'<img src="/home/img/{file}" alt="{html.escape(alt)}" data-photo="{file}"', 1)
src = re.sub(r"<img\b[^>]*>", img, src)

# 5. Vídeo do hero (Pexels).
src = re.sub(r'https://videos\.pexels\.com/video-files/9136347/[^"]+', "/home/img/hero.mp4", src)
src = re.sub(r"<video\b", '<video poster="/home/img/hero.jpg"', src)

# 6. Campo de telefone → endereço da app; o botão abre-a.
src = re.sub(r'<input\b[^>]*name="Phone number"[^>]*>', lambda m: re.sub(r'\s(?:type|placeholder|name|required|value)(?:="[^"]*")?', "", m.group(0)).replace("<input", f'<input type="url" name="app" readonly aria-label="Endereço da app" value="{APP}"', 1), src)

# 7. Elementos que o Framer animava: ficam visíveis sem JS e marcados para home.js.
def reveal(m):
    style = m.group(1)
    if not re.search(r"opacity:0(\.001)?(;|$)", style): return m.group(0)
    style = re.sub(r"opacity:0(\.001)?(?=;|$)", "opacity:1", style)
    style = re.sub(r"transform:(translateY\(\d+px\)|scale\(0\.9\))", "transform:none", style)
    return f'data-reveal style="{style}"'
src = re.sub(r'style="([^"]*)"', reveal, src)

# 8. Âncoras das secções.
for name, anchor in [("Hero Banner", "topo"), ("What We Do", "o-que-fazemos"), ("Services", "funcionalidades"),
                     ("Our Benefits", "vantagens"), ("Our Achievements", "seguranca"), ("Testimonials", "perguntas")]:
    src, n = re.subn(rf'(<section\b[^>]*data-framer-name="{name} Section")', rf'\1 id="{anchor}"', src, count=1)
    assert n, name

# 9. Cores da marca (verde-floresta e dourado Camino) e SVG do template recolorido.
COLORS = [("#1d3d3e", "#262b24"), ("rgb(29, 61, 62)", "rgb(38, 43, 36)"), ("rgba(29, 61, 62", "rgba(38, 43, 36"),
          ("#2b5254", "#363e32"), ("rgb(43, 82, 84)", "rgb(54, 62, 50)"), ("rgba(43, 82, 84", "rgba(54, 62, 50"),
          ("#666666", "#65665e"), ("rgb(102, 102, 102)", "rgb(101, 102, 94)"), ("#666;", "#65665e;"), ("#666)", "#65665e)"), ("#a6ff79", "#ffb800"), ("rgb(166, 255, 121)", "rgb(255, 184, 0)"), ("rgba(166, 255, 121", "rgba(255, 184, 0")]
def recolor(s):
    for a, b in COLORS:
        s = re.sub(re.escape(a), b, s, flags=re.I)
    return s
src = recolor(src)

(OUT / "img").mkdir(parents=True, exist_ok=True)
shell_path = re.search(r' d="([^"]+)"', (ROOT / "apps/web/public/shell.svg").read_text()).group(1)
def shell(fill, w=1105, h=1105):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 1105 1105"><path fill="{fill}" fill-rule="evenodd" d="{shell_path}"/></svg>'
# Logótipo oficial (versão para fundos escuros, igual à da app).
BRAND = ROOT / "telas-mockup/logo"
LOGO = re.sub(r'width="[\d.]+" height="[\d.]+"', 'width="111" height="26"', (BRAND / "logo-fundo-escuro.svg").read_text(), count=1)
# Ícones da app (Solar, via @camino/data): mesmo glifo, mesmo peso.
GLYPHS = (ROOT / "packages/data/src/icon-glyphs.ts").read_text()
def icon(name, weight, color, w=24, h=24, box="0 0 24 24"):
    block = re.search(rf'"{name}": \[\s*("(?:[^"\\]|\\.)*"),\s*("(?:[^"\\]|\\.)*"),\s*("(?:[^"\\]|\\.)*")', GLYPHS)
    body = json.loads(block.group(("linear", "fill", "duotone").index(weight) + 1)).replace("currentColor", color)
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{box}">{body}</svg>'
GOLD, INK, CREAM = "#ffb800", "#262b24", "#f5f1e8"
OWN = {"hrFdQEZRERoRwcv2H5o9Ya5zHI": LOGO,
       "nItVrcBrKahksffWvgmzCoGypcM": shell(INK, 46, 46), "1OuiTsbNDDtowen4iBXVQMU6BKE": shell(INK, 46, 46),
       "gj55tDEpLg9efRo4aCcQqQFns": shell("#363e32", 389, 389),
       "S7oZ7WyrdQ3usqZUCQlgY0KoI": icon("planner", "duotone", INK), "K6WUIXG85uFCIY8V5J78hSRR2g": icon("map", "duotone", INK),
       "Ev0BltltxgQLIzpYaTqg5cCu9s": icon("assistant", "duotone", INK),
       "0VMa9Qb0vTNIrPOdrXPGRxdXSSc": icon("menu", "linear", CREAM, 24, 24),
       "gClqrWj2te6kgs4RVNgS4kzfWN0": icon("forward", "linear", GOLD, 18, 18, "3 3 18 18").replace('stroke-width="1.5"', 'stroke-width="2.2"'),
       "j4r7CSpZD8g9m0WJYNBdaQI40g": icon("chevronDown", "linear", GOLD, 18, 18, "3 3 18 18").replace('stroke-width="1.5"', 'stroke-width="2.2"')}
def svg(m):
    name = m.group(1)
    file = OUT / "img" / f"{name}.svg"
    if name in OWN: file.write_text(OWN[name])
    elif not file.exists():
        file.write_text(recolor(urllib.request.urlopen(m.group(0), timeout=30).read().decode()))
    return f"/home/img/{name}.svg"
src = re.sub(r"https://framerusercontent\.com/images/([A-Za-z0-9]+)\.svg", svg, src)
shutil.copy(BRAND / "icone-app.svg", OUT / "img/favicon.svg")
# Mapa de "O que fazemos": a Península em pontos (contorno simplificado) com os 4 Caminhos reais.
IBERIA = [(-9.27,42.9),(-8.4,43.37),(-7.87,43.77),(-7.04,43.56),(-5.85,43.66),(-3.8,43.48),(-3.05,43.38),(-2.0,43.32),(-1.56,43.48),
    (-1.3,44.05),(3.9,44.05),(3.9,43.55),(3.05,43.1),(3.32,42.32),(2.17,41.38),(1.25,41.1),(0.87,40.7),(0.05,39.97),(-0.33,39.47),
    (0.23,38.73),(-0.48,38.34),(-0.69,37.63),(-0.98,37.6),(-2.19,36.72),(-4.42,36.72),(-5.35,36.12),(-5.6,36.0),(-6.29,36.53),
    (-6.95,37.2),(-7.93,37.0),(-9.0,37.02),(-8.87,37.95),(-9.21,38.41),(-9.5,38.78),(-9.38,39.36),(-8.86,40.15),(-8.68,41.15),
    (-8.87,41.7),(-8.85,42.2),(-9.1,42.75)]
def xy(lon, lat):  # mesmo referencial 1300 x 613 da caixa do template
    return (270 + (lon + 9.6) * 0.766 * 52, 58 + (44.05 - lat) * 52)
def inside(x, y, poly):
    hit = False
    for (x1, y1), (x2, y2) in zip(poly, poly[1:] + poly[:1]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            hit = not hit
    return hit
poly = [xy(*p) for p in IBERIA]
dots = "".join(f"M{x} {y}h0" for x in range(263, 817, 9) for y in range(52, 478, 9) if inside(x, y, poly))
ROUTES = [("frances", "Francês", "#e5a600"), ("norte", "do Norte", "#53634a"), ("portugues-central", "Português", "#805739"), ("ingles", "Inglês", "#467a9b")]
lines, legend = "", ""
for i, (rid, name, color) in enumerate(ROUTES):
    data = json.loads((ROOT / f"packages/data/data/{rid}.json").read_text())
    pts = [p for stage in data["stages"] for p in stage["geometry"]]
    step = max(1, len(pts) // 160)
    d = "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in (xy(p[0], p[1]) for p in pts[::step] + [pts[-1]]))
    sx, sy = xy(pts[0][0], pts[0][1])
    lines += (f'<g style="--route:{color}"><path class="home-route-base" d="{d}"/><path class="home-route" d="{d}" pathLength="1"/>'
              f'<circle class="home-origin" cx="{sx:.1f}" cy="{sy:.1f}" r="4.5"/><circle class="home-walker" cx="{sx:.1f}" cy="{sy:.1f}" r="5.5"/></g>')
    ly = 298 + i * 30
    legend += f'<path d="M417 {ly}h26" stroke="{color}" stroke-width="5"/><text x="455" y="{ly + 6}">{name} · {data["distanceKm"]:.0f} km</text>'
def city(name, lon, lat, dx, dy, anchor="middle"):
    x, y = xy(lon, lat)
    return f'<text class="home-city" x="{x + dx:.0f}" y="{y + dy:.0f}" text-anchor="{anchor}">{name}</text>'
cities = (city("Ferrol", -8.24, 43.48, -4, -12) + city("Irún", -1.79, 43.34, 0, -13) + city("Saint-Jean", -1.24, 43.16, 12, 20, "start")
          + city("Porto", -8.61, 41.14, 12, 5, "start"))
gx, gy = xy(-8.545, 42.88)
MAP = (f'<svg class="home-routes" viewBox="0 0 1300 613" role="img" aria-label="Mapa da Península Ibérica com os Caminhos Francês, do Norte, Português Central e Inglês até Santiago de Compostela">'
       f'<path class="home-land" d="{dots}"/>{lines}'
       f'<circle class="home-pulse" cx="{gx:.1f}" cy="{gy:.1f}" r="9"/><circle class="home-goal" cx="{gx:.1f}" cy="{gy:.1f}" r="8"/>'
       f'<text class="home-santiago" x="{gx - 14:.0f}" y="{gy + 5:.0f}" text-anchor="end">Santiago</text>{cities}<g class="home-legend">{legend}</g></svg>')
# Desktop (>= 992px): no lugar do mapa do template. Abaixo disso: bloco próprio acima dos números.
def place(m):
    return MAP if 'data-framer-name="Map Image"' in src[:m.start()][-600:] else ""
src, n = re.subn(r"<img\b[^>]*H9uRg9OcPpfpk6YCqCbyyTkAN14[^>]*>", place, src)
assert n, "mapa"
compact = MAP.replace('viewBox="0 0 1300 613"', 'viewBox="180 30 640 440"')
src, n = re.subn(r'(<div[^>]*data-framer-name="Statistics Wrapper")', lambda m: f'<div class="home-map-compact">{compact}</div>' + m.group(1), src, count=1)
assert n, "estatísticas"

# 10. Rodapé próprio: a rota real, etapa a etapa.
route = json.loads((ROOT / "packages/data/data/portugues-central.json").read_text())
total = route["distanceKm"]
def km(v): return f"{v:.0f}"
stops = "".join(
    f'<li style="--at:{t["km"] / total:.4f}"><span class="hf-dot"></span><span class="hf-town">{html.escape(t["name"])}</span>'
    f'<span class="hf-km">km {km(t["km"])}</span></li>' for t in route["towns"])
qr = subprocess.run(["node", "-e", f"require('qrcode').toString('{APP}',{{type:'svg',margin:0,color:{{dark:'#262b24',light:'#0000'}}}}).then(s=>process.stdout.write(s))"],
                    cwd=ROOT / "apps/web", capture_output=True, text=True, check=True).stdout
footer_html = (ROOT / "apps/web/scripts/home-footer.html").read_text()
for k, v in {"APP": APP, "OSM": route["source"]["url"], "STOPS": stops, "QR": qr, "KM": km(total),
             "STAGES": str(len(route["stages"])), "LOGO": LOGO}.items():
    footer_html = footer_html.replace("{{" + k + "}}", v)
src = src.replace(FOOT, footer_html)

(OUT / "fonts").mkdir(exist_ok=True)
FONTS = ROOT / "apps/mobile/node_modules/@expo-google-fonts"
for name in ["400Regular", "500Medium", "600SemiBold", "700Bold", "800ExtraBold"]:
    shutil.copy(FONTS / f"atkinson-hyperlegible-next/{name}/AtkinsonHyperlegibleNext_{name}.ttf", OUT / "fonts" / f"atkinson-{name[:3]}.ttf")
# 11. "Um dia no Caminho", antes das funcionalidades.
import runpy
tour = runpy.run_path(str(ROOT / "apps/web/scripts/build-tour.py"))["tour_html"]()
# 12. As secções entre o hero e o rodapé são próprias; do template ficam o hero e o cabeçalho.
def block(tag, opening):
    """(início, fim) do elemento cuja tag de abertura corresponde, contando aninhamentos."""
    start = re.search(opening, src).start()
    depth = 0
    for m in re.finditer(rf"<(/?){tag}\b", src[start:]):
        depth += -1 if m.group(1) else 1
        if not depth:
            return start, src.index(">", start + m.start()) + 1
    raise SystemExit(f"sem fecho: {opening}")
body = runpy.run_path(str(ROOT / "apps/web/scripts/build-sections.py"))["sections_html"](ROOT, APP, MAP, tour)
a, _ = block("section", r'<section\b[^>]*data-framer-name="What We Do Section"')
_, b = block("section", r'<section\b[^>]*data-framer-name="Testimonials Section"')
src = src[:a] + body + src[b:]
a, b = block("div", r'<div class="framer-12791c-container"')
src = src[:a] + src[b:]

(OUT / "vendor").mkdir(exist_ok=True)
MODULES = ROOT / "apps/web/node_modules"
VENDOR = ["gsap/dist/gsap.min.js", "gsap/dist/ScrollTrigger.min.js", "motion/dist/motion.js"]
for f in VENDOR:
    shutil.copy(MODULES / f, OUT / "vendor" / pathlib.Path(f).name)
SCRIPTS = "".join(f'<script src="/home/vendor/{pathlib.Path(f).name}" defer></script>' for f in VENDOR)

TITLE = "Camino+ — O seu companheiro digital no Caminho de Santiago"
DESC = "Planeie, navegue e viva cada etapa do Caminho de Santiago com mapas offline, alojamentos, serviços, segurança e um assistente inteligente."
head = (f'<title>{TITLE}</title><meta name="description" content="{DESC}">'
        f'<meta property="og:title" content="{TITLE}"><meta property="og:description" content="{DESC}">'
        '<meta property="og:image" content="/photos/caminho-galicia.jpg"><link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" type="image/svg+xml" href="/home/img/favicon.svg"><link rel="icon" type="image/png" sizes="32x32" href="/home/img/favicon-32.png"><link rel="apple-touch-icon" href="/home/img/apple-touch-icon.png">'
        '<link rel="preload" href="/home/fonts/atkinson-400.ttf" as="font" type="font/ttf" crossorigin>'
        '<link rel="preload" href="/home/fonts/atkinson-700.ttf" as="font" type="font/ttf" crossorigin>'
        '<link rel="preload" href="/home/img/tio-santiago.webp" as="image">'
        '<link rel="stylesheet" href="/home/home.css">')
src = src.replace("</head>", head + "</head>").replace("</body>", SCRIPTS + '<script src="/home/home.js" defer></script></body>')
# 13. Preloader: o Tio Santiago surge no círculo, com o logótipo por baixo.
loader = ('<div class="pl" role="status" aria-label="A carregar a Camino+"><div class="pl-circle"><img src="/home/img/tio-santiago.webp" alt="" width="360" height="360" fetchpriority="high"></div>'
          f'<div class="pl-logo" aria-hidden="true">{LOGO}</div></div>')
src, n = re.subn(r"<body\b[^>]*>", lambda m: m.group(0) + loader, src, count=1)
assert n, "body"
(OUT / "index.html").write_text(src)
print("textos sem correspondência:", sorted(unmapped))
