"""Gera os cards em PNG (1080x1350) a partir de data/imoveis.json.

Uso:
    python scripts/render.py                 # todos os modelos, todos os imóveis
    python scripts/render.py modelo-02       # só um modelo
    python scripts/render.py modelo-02 18999 # um modelo, um imóvel
"""
import html
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
TEMPLATES = ROOT / "templates"
OUTPUT = ROOT / "output"


def fill(template: str, dados: dict) -> str:
    for chave, valor in dados.items():
        if chave.startswith("foto"):
            valor = (ROOT / valor).as_uri()
        else:
            valor = html.escape(str(valor))
        template = template.replace("{{" + chave + "}}", valor)
    return template


def main() -> None:
    modelo = sys.argv[1] if len(sys.argv) > 1 else None
    codigo = sys.argv[2] if len(sys.argv) > 2 else None
    imoveis = json.loads((ROOT / "data" / "imoveis.json").read_text(encoding="utf-8"))
    modelos = [TEMPLATES / f"{modelo}.html"] if modelo else sorted(TEMPLATES.glob("*.html"))
    OUTPUT.mkdir(exist_ok=True)

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1080, "height": 1350})
        for tpl in modelos:
            for imovel in imoveis:
                if codigo and imovel["codigo"] != codigo:
                    continue
                tmp = OUTPUT / f".{tpl.stem}-{imovel['codigo']}.html"
                tmp.write_text(fill(tpl.read_text(encoding="utf-8"), imovel), encoding="utf-8")
                page.goto(tmp.as_uri())
                page.wait_for_load_state("networkidle")
                destino = OUTPUT / f"{imovel['codigo']} - {tpl.stem}.png"
                page.locator(".card").screenshot(path=str(destino))
                tmp.unlink()
                print(destino.relative_to(ROOT))
        browser.close()


if __name__ == "__main__":
    main()
