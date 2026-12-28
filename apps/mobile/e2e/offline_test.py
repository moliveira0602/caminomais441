"""Prova no browser que a app instalada abre todos os ecrãs sem rede.

Uso: npm run build:web && npm run test:offline
Requer: pip install playwright && playwright install chromium
"""
import http.server, json, os, tempfile, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

DIST = Path(__file__).resolve().parents[1] / "dist"
PORT = 8765
BASE = f"http://localhost:{PORT}"
SCREENS = ["/", "/caminho", "/mapa", "/diario", "/perfil", "/sos", "/assistente", "/descobrir", "/alojamentos",
           "/servicos", "/credencial", "/comunidade", "/cuidados", "/patrimonio", "/relatorio", "/etapa/1"]
STATE = {"version": 2, "state": {"profile": {"name": "Teste", "locale": "pt", "routeId": "portugues-central", "startDate": None,
         "experience": None, "dailyKm": 22, "pace": "moderate", "lodging": [], "accessibility": [], "onboarded": True,
         "photo": None, "demoMode": False}}}
PORTO = {"latitude": 41.1496, "longitude": -8.6109, "accuracy": 10}


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=str(DIST), **k)

    def log_message(self, *a):
        pass

    def send_head(self):
        if not os.path.exists(self.translate_path(self.path)):
            self.path = "/index.html"
        return super().send_head()


def open_browser(p, profile, *args):
    ctx = p.chromium.launch_persistent_context(profile, args=list(args), viewport={"width": 390, "height": 844},
                                               geolocation=PORTO, permissions=["geolocation"])
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(f"{page.url}: {str(e)[:200]}"))
    return ctx, page, errors


assert (DIST / "sw.js").read_text().find('const VERSION = "dev"') < 0, "falta npm run build:web"
server = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=server.serve_forever, daemon=True).start()

with sync_playwright() as p, tempfile.TemporaryDirectory() as profile:
    # 1. Com rede: só a primeira página, como quem instala e não abre mais nada.
    ctx, page, errors = open_browser(p, profile)
    page.add_init_script("localStorage.getItem('camino-plus/pilgrim/v1') || localStorage.setItem('camino-plus/pilgrim/v1', %s)" % json.dumps(json.dumps(STATE)))
    page.goto(BASE + "/")
    page.evaluate("navigator.serviceWorker.ready.then(() => 1)")
    assert not errors, errors
    ctx.close()
    server.shutdown()
    server.server_close()

    # 2. Sem servidor e sem DNS: todos os ecrãs têm de abrir.
    ctx, page, errors = open_browser(p, profile, "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost")
    for path in SCREENS:
        page.goto(BASE + path)
        page.wait_for_function("!document.querySelector('#preloader:not(.done)') && document.querySelector('#root').innerText.trim().length > 30", timeout=30000)
        page.wait_for_timeout(700)
        print("ok sem rede", path)
    page.goto(BASE + "/sos")
    page.get_by_text("Ligar 112").first.wait_for()
    page.goto(BASE + "/assistente")
    box = page.get_by_role("textbox")
    box.fill("o meu amigo desmaiou")
    box.press("Enter")
    page.get_by_text("Isto parece sério").wait_for(timeout=10000)
    print("ok emergência no assistente")
    page.goto(BASE + "/descobrir")
    page.get_by_role("button", name="Usar a minha localização").click()
    page.get_by_text("Caminho Francês").first.wait_for(timeout=30000)
    print("ok descobrir por GPS")
    assert not errors, errors
    ctx.close()
