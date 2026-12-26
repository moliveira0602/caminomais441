"""Composição dos quatro telemóveis (secção Vantagens) a partir dos ecrãs atuais em telas-mockup."""
import pathlib
from PIL import Image, ImageDraw, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parents[3]
W, H = 1536, 1024

def mask(size, radius):
    big = Image.new("L", (size[0] * 4, size[1] * 4))
    ImageDraw.Draw(big).rounded_rectangle((0, 0, big.width - 1, big.height - 1), radius * 4, fill=255)
    return big.resize(size, Image.LANCZOS)

def phone(name, height):
    screen = Image.open(ROOT / "telas-mockup" / f"{name}.png").convert("RGBA")
    sh = height - 24
    sw = round(sh * screen.width / screen.height)
    body = Image.new("RGBA", (sw + 24, height))
    body.paste(Image.new("RGBA", body.size, "#4a5240"), (0, 0), mask(body.size, 62))
    inner = (body.width - 4, body.height - 4)
    body.paste(Image.new("RGBA", inner, "#0f110d"), (2, 2), mask(inner, 60))
    body.paste(screen.resize((sw, sh), Image.LANCZOS), (12, 12), mask((sw, sh), 50))
    return body

canvas = Image.new("RGBA", (W, H))
# (ecrã, centro x, topo, altura) — de trás para a frente
# Sobra margem em baixo para a sombra não ser cortada.
for name, cx, top, height in [("23-assistente-conversa", 300, 140, 760), ("28-credencial", 1236, 140, 760),
                              ("14-mapa", 934, 86, 840), ("11-inicio", 602, 30, 916)]:
    p = phone(name, height)
    pos = (cx - p.width // 2, top)
    shadow = Image.new("RGBA", (W, H))
    shadow.paste(Image.new("RGBA", p.size, (20, 23, 18, 115)), (pos[0], pos[1] + 14), p.getchannel("A"))
    canvas.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(22)))
    canvas.alpha_composite(p, pos)
canvas.save(ROOT / "apps/web/public/home/img/app-ecras.webp", quality=90)
