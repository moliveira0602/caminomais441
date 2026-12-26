"""Secções da home entre o hero e o rodapé. Recebe o mapa e o "Um dia no Caminho" já gerados."""
import json

def shot(n, alt, cls=""):
    return f'<img class="{cls}" src="/home/tour/{n}.webp" alt="{alt}" width="600" height="1304" loading="lazy" decoding="async">'

def sections_html(ROOT, APP, MAP, tour):
    routes = [("frances", "Francês", "de Saint-Jean-Pied-de-Port", "#e5a600"), ("norte", "do Norte", "de Irún, junto ao mar", "#53634a"),
              ("portugues-central", "Português Central", "do Porto, por Barcelos e Tui", "#805739"), ("ingles", "Inglês", "de Ferrol", "#467a9b")]
    rows = ""
    for rid, name, start, color in routes:
        d = json.loads((ROOT / f"packages/data/data/{rid}.json").read_text())
        rows += (f'<li style="--route:{color}" data-route="{color}"><div><h3>{name}</h3><p>{start}</p></div>'
                 f'<p class="hs-fig"><strong>{d["distanceKm"]:.0f} km</strong>{len(d["stages"])} etapas</p></li>')
    paths = MAP.replace('viewBox="0 0 1300 613"', 'viewBox="205 40 615 440"')

    caminhos = f'''<section class="hs" id="o-que-fazemos"><div class="hs-wrap">
<header class="hs-head" data-reveal><h2>Quatro Caminhos, etapa a etapa.</h2><p>Traçado real, altimetria e pontos de apoio para planear do primeiro passo à Praza do Obradoiro. Descarregue a etapa e siga mesmo sem rede.</p></header>
<div class="hs-atlas" data-reveal><div class="hs-map">{paths}</div><ul class="hs-routes">{rows}</ul></div></div></section>'''

    features = f'''<section class="hs" id="funcionalidades"><div class="hs-wrap">
<header class="hs-head" data-reveal><h2>Feita para o Caminho, não adaptada a ele.</h2><p>Cada ferramenta responde a uma pergunta que o peregrino faz na estrada.</p></header>
<div class="hs-bento">
<article class="hs-card c7 row" data-reveal><div><h3>Um plano ao seu ritmo</h3><p>Distância por dia, dias de descanso, datas e exportação GPX. Muda os planos, o plano muda consigo.</p></div><figure>{shot("10", "Plano de 11 dias criado pela app")}</figure></article>
<article class="hs-card c5 dark" data-reveal><h3>Tio Santiago</h3><p>Pergunte pela água, pelo tempo ou onde dormir. Responde com fontes e grau de confiança.</p><figure>{shot("23", "Conversa sobre pontos de água")}</figure></article>
<article class="hs-card c12 row map" data-reveal><div><h3>Mapa que não precisa de rede</h3><p>GPS sobre o traçado, aviso se sair do Caminho e indicações a pé até albergues, água e farmácias. Vê os quilómetros feitos e o perfil que ainda falta subir.</p></div><figure>{shot("14", "Mapa da etapa com perfil de elevação")}</figure></article>
<article class="hs-card c4" data-reveal><h3>Onde dormir</h3><p>Albergues e hotéis perto do fim da etapa, com contacto quando existe.</p><figure>{shot("16", "Lista de alojamentos com filtros")}</figure></article>
<article class="hs-card c4" data-reveal><h3>Credencial digital</h3><p>Um código QR no bolso, complementar à credencial oficial em papel.</p><figure>{shot("28", "Credencial digital com código QR")}</figure></article>
<article class="hs-card c4" data-reveal><h3>Cuidados</h3><p>Água estimada para a etapa, pés, alimentação e o que levar na mochila.</p><figure>{shot("30", "Ecrã de cuidados com estimativa de água")}</figure></article>
</div></div></section>'''

    asks = [("Próximo ponto com água", "Água é vida, peregrino! Mostro as fontes à sua frente na etapa, com a distância a que está cada uma."),
            ("Previsão do tempo", "Vejo a previsão para o seu troço e sugiro a hora de saída e a água a levar."),
            ("Ajustar a minha etapa", "Diga quantos quilómetros quer fazer hoje e proponho onde terminar, perto de onde dormir.")]
    chips = "".join(f'<button type="button" class="hs-chip" data-answer="{a}" aria-pressed="{"true" if i == 0 else "false"}">{q}</button>' for i, (q, a) in enumerate(asks))
    tio = f'''<section class="hs hs-tio" id="tio-santiago" aria-labelledby="tio-title"><div class="hs-wrap"><div class="hs-tio-panel" data-reveal>
<img class="hs-tio-face" src="/home/img/tio-santiago.webp" alt="Tio Santiago, o guia da app Camino+" width="360" height="360" loading="lazy" decoding="async">
<div class="hs-tio-copy"><h2 id="tio-title">Dúvida a meio da etapa? Pergunte ao Tio Santiago.</h2>
<p>O guia que vai no seu bolso. Responde a partir dos dados do seu percurso e mostra de onde vem a informação.</p>
<a class="hs-btn dark" href="{APP}">Começar com o Tio Santiago</a>
<small>Grátis para começar. Numa urgência, ligue 112.</small></div>
<div class="hs-chat"><div class="hs-chips" role="group" aria-label="Exemplos de perguntas">{chips}</div>
<p class="hs-ask">{asks[0][0]}</p><p class="hs-reply" aria-live="polite">{asks[0][1]}</p><span>Exemplo de conversa</span></div>
</div></div></section>'''

    promises = f'''<section class="hs" id="vantagens"><div class="hs-wrap">
<header class="hs-head center" data-reveal><h2>Clara sobre o que faz. E sobre o que não faz.</h2></header>
<div class="hs-showcase" data-reveal><img src="/home/img/app-ecras.webp" alt="Ecrãs da app Camino+: Tio Santiago, início, mapa e credencial" width="1536" height="1024" loading="lazy" decoding="async"></div>
<div class="hs-trio" data-reveal>
<div><h3>Funciona sem rede</h3><p>O percurso, a emergência e o diário ficam no telemóvel. Guarde cada etapa antes de partir.</p></div>
<div><h3>Nada é inventado</h3><p>Traçado, altimetria e serviços vêm de fontes abertas e identificadas. Preços e horários só aparecem quando existem.</p></div>
<div><h3>Privacidade por omissão</h3><p>Sem publicidade com a sua localização. O diário fica no dispositivo, e pode exportar ou apagar tudo.</p></div>
</div></div></section>'''

    safety = '''<section class="hs dark" id="seguranca"><div class="hs-wrap hs-split">
<div data-reveal><h2>A emergência nunca está atrás de um pagamento.</h2><p class="hs-lead">E o seu corpo também faz o Caminho: a app ajuda a cuidar dele antes que algo corra mal.</p>
<div class="hs-sos"><strong>112</strong><p>Número europeu de emergência, a um toque, com as suas coordenadas prontas a copiar. Sem conta e sem subscrição.</p></div></div>
<ul class="hs-list" data-reveal>
<li><h3>Avise que chegou bem</h3><p>Partilhe a localização ou envie um check-in a quem escolher. Nada é partilhado sozinho.</p></li>
<li><h3>Alerta fora do traçado</h3><p>A app avisa quando se afasta do Caminho. Não faz vigilância permanente nem tem resgate próprio.</p></li>
<li><h3>Cuidados para o corpo</h3><p>Estimativa de água, conselhos para os pés e a alimentação, e a lista da mochila.</p></li>
<li><h3>Comunidade e parceiros <span>em breve</span></h3><p>Grupos por etapa e carimbos digitais estão em preparação. Ser visto será sempre opcional.</p></li>
</ul></div></section>'''

    faq = [("Preciso de uma loja de apps?", "Não. A Camino+ instala-se a partir do site: em iPhone, Partilhar → Adicionar ao ecrã principal; em Android, Instalar app."),
           ("Funciona sem rede?", "Sim. O percurso, a informação de emergência e o diário ficam no dispositivo. Antes de partir, descarregue o mapa de cada etapa."),
           ("Substitui a credencial oficial?", "Não. É complementar à credencial oficial do peregrino e não garante a emissão da Compostela, atribuída pela Oficina do Peregrino em Santiago."),
           ("De onde vêm os dados?", "Traçado do OpenStreetMap, altimetria do modelo Copernicus e previsão do Open-Meteo. Cada ponto mostra a fonte e o estado de verificação."),
           ("Quem vê a minha localização?", "Ninguém, a menos que a partilhe. Na comunidade, ser visto é opcional e sem localização exata."),
           ("Quanto custa?", "O essencial e a emergência são grátis. Está previsto o Peregrino Plus a 9,90 € por peregrinação e planos para negócios desde 19,90 € por mês. Os pagamentos ainda não estão ativos.")]
    items = "".join(f'<details name="faq"><summary>{q}</summary><p>{a}</p></details>' for q, a in faq)
    questions = f'''<section class="hs" id="perguntas"><div class="hs-wrap hs-split faq"><h2 data-reveal>Perguntas antes de partir.</h2><div data-reveal>{items}</div></div></section>'''

    cta = f'''<section class="hs-cta"><img src="/home/img/px-catedral.jpg" alt="" loading="lazy" decoding="async">
<div data-reveal><h2>Pronto para o seu Caminho?</h2><p>Grátis no iPhone e no Android, sem loja de aplicações e sem criar conta.</p><a class="hs-btn" href="{APP}">Abrir a app</a></div></section>'''

    return '<div class="hs-root">' + caminhos + tour + features + tio + promises + safety + questions + cta + '</div>'
