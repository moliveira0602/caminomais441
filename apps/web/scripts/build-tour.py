"""Secção "Um dia no Caminho": a app contada ao longo de um dia, com os ecrãs reais (telas-mockup)."""
import html

STEPS = [  # (momento, título, texto, ecrã, descrição do ecrã)
    ("Antes de partir", "Um plano feito à sua medida.",
     "Diga quantos quilómetros quer andar por dia, o seu ritmo, onde prefere dormir e se tem alguma necessidade especial. A app divide o Caminho em dias, com datas.",
     "10", "Plano pronto: 11 dias de Porto a Santiago, etapa a etapa"),
    ("Onde começar", "Não sabe por onde entrar? A app diz.",
     "Indique onde está. Vê o Caminho mais próximo, o ponto de entrada, os quilómetros até Santiago e se chegam aos últimos 100 exigidos para a Compostela.",
     "21", "Ecrã Encontrar o meu Caminho"),
    ("06:30", "Saiba o dia antes de o andar.",
     "Distância, tempo estimado, subida, descida e perfil de elevação. Com a previsão do tempo, a app sugere a hora de saída e quanta água levar.",
     "13", "Detalhe da etapa Redondela a Pontevedra com perfil de elevação"),
    ("11:00", "Siga a seta. E o GPS.",
     "O traçado fica no telemóvel, com aviso se se afastar mais de 120 metros. Precisa de um albergue ou de uma farmácia? Tem indicações a pé, curva a curva.",
     "15", "Navegação a pé até um albergue, com a próxima curva"),
    ("14:00", "Pergunte ao Tio Santiago.",
     "Água, farmácias, onde dormir, o que visitar. Responde a partir dos dados do seu percurso, mostra as fontes e o grau de confiança, e reconhece uma urgência.",
     "23", "Conversa com o Tio Santiago sobre pontos de água"),
    ("Se algo correr mal", "Ajuda a um toque, sem pagar nada.",
     "Ligar 112, copiar as suas coordenadas, partilhar a localização com quem escolher e avisar que chegou bem. Sem conta e sem subscrição.",
     "32", "Ecrã de segurança com botão 112 e coordenadas"),
    ("Ao chegar", "O seu Caminho fica consigo.",
     "Diário por etapa, estatísticas e um relatório final feito apenas com o que registou. Fica no seu dispositivo, e pode exportar ou apagar quando quiser.",
     "27", "Relatório da peregrinação"),
]

def img(screen, alt, extra=""):
    return f'<img src="/home/tour/{screen}.webp" alt="{html.escape(alt)}" width="600" height="1304" loading="lazy" decoding="async"{extra}>'

def tour_html():
    steps = "".join(
        f'<li class="ht-step{" is-active" if i == 0 else ""}"><p class="ht-when">{when}</p><h3>{title}</h3><p>{body}</p>'
        f'<div class="ht-phone ht-inline">{img(s, alt)}</div></li>'
        for i, (when, title, body, s, alt) in enumerate(STEPS))
    screens = "".join(img(s, "", ' class="is-active"' if i == 0 else "") for i, (*_, s, _a) in enumerate(STEPS))
    return ('<section class="ht" id="um-dia" aria-labelledby="ht-title"><div class="ht-wrap">'
            '<header class="ht-head"><h2 id="ht-title">Um dia no Caminho, do primeiro plano à chegada.</h2>'
            '<p>Não é um mapa com extras. É um companheiro que muda consigo ao longo do dia.</p></header>'
            f'<div class="ht-body"><ol class="ht-steps" tabindex="0" aria-label="Momentos do dia">{steps}</ol>'
            f'<p class="ht-hint">Deslize para acompanhar o dia →</p><div class="ht-stage" aria-hidden="true"><div class="ht-phone ht-screens">{screens}</div><p>Ecrãs da app, com dados de exemplo.</p></div></div></div></section>')
