"""Tekee jakokuvat (1200 x 630) kansioon public/jako/. Aja: npm run build && python3 src/jakokuvat.py [id ...]
Tarvitsee: pip install playwright ja Chromiumin. Ilman id:tä tehdään kaikki."""
import html
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

P = json.loads(Path("content/projektit.json").read_text())
E = json.loads(Path("content/esittelyt.json").read_text())
S = json.loads(Path("content/sovellukset.json").read_text())
JUURI = Path("dist").resolve().as_uri()
Path("public/jako").mkdir(exist_ok=True)

kuvat = [(p["id"], p["nimi"], p["kysymys"], E[p["id"]]["kortti"]["tiedosto"], "Home Assistant", "kortti") for p in P["integraatiot"]]
kuvat += [(s["id"], s["nimi"], S[s["id"]]["kysymys"], s["kuva"]["tiedosto"], "Maksuton puhelinsovellus", "puh") for s in P["sovellukset"]]
if sys.argv[1:]:
    kuvat = [k for k in kuvat if k[0] in sys.argv[1:]]

with sync_playwright() as pw:
    sivu = pw.chromium.launch().new_page(viewport={"width": 1200, "height": 630})
    pohja = Path("dist/jakopohja.html")
    for id_, nimi, kysymys, kuva, laji, luokka in kuvat:
        pohja.write_text(f"""<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="{JUURI}/tyyli.css"><style>
body{{width:1200px;height:630px;overflow:hidden;position:relative}}
.v{{position:absolute;left:64px;top:60px;bottom:60px;width:560px;display:flex;flex-direction:column;justify-content:space-between}}
h1{{font-size:64px;margin-top:20px}}.n{{font-size:30px;font-weight:500;color:#eaf1f8}}.l{{font-size:25px;margin-top:22px}}
.o{{position:absolute;right:0;top:0;width:510px;height:630px;background:#133355;overflow:hidden}}
.o svg{{position:absolute;width:780px;left:-135px;top:-75px;opacity:.6}}
.o img{{position:absolute;box-shadow:0 14px 44px rgb(0 0 0/.5)}}
.kortti img{{width:410px;left:50px;top:60px;border-radius:18px}}.puh img{{width:320px;left:86px;top:60px;border:9px solid #050a12;border-radius:42px}}
.logo{{font-size:26px}}</style>
<div class="v"><div><p class="n">{html.escape(nimi)}</p><h1>{html.escape(kysymys)}</h1><p class="l">{laji}</p></div>
<div class="logo"><img src="{JUURI}/logo.svg" width="54" height="54">KULPPA LABS</div></div>
<div class="o {luokka}"><svg viewBox="-320 -320 640 640"><g fill="none" stroke="#00D8C0" stroke-width="4"><circle r="150"/><circle r="230" stroke="#00A6FF"/><circle r="308"/></g></svg>
<img src="{JUURI}/kuvat/{kuva}"></div>""")
        sivu.goto(pohja.resolve().as_uri())
        sivu.evaluate("document.fonts.ready")
        sivu.wait_for_timeout(150)
        sivu.screenshot(path=f"public/jako/{id_}.jpg", type="jpeg", quality=84)
    pohja.unlink()
