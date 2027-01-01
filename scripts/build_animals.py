"""Write the animals into animals.html, and a few of them into each place page, from data/animals.json.

  python3 scripts/build_animals.py          write them
  python3 scripts/build_animals.py --check  fail if a page is out of date

To add one: a large copy (1700 px) and a small one (800 px, -s) in assets/images/wild/, a line in data/photos.json
(who took it, licence) and in data/animals.json, then run this, build_credits.py and build_es.py.
"""
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ALL = json.loads((ROOT / "data/animals.json").read_text(encoding="utf-8"))["animals"]
BY = {a["id"]: a for a in ALL}
CREDITS = json.loads((ROOT / "data/photos.json").read_text(encoding="utf-8"))["photos"]
PLACE = {"serengeti": "Serengeti", "ngorongoro": "Ngorongoro", "ruaha": "Ruaha", "arusha": "Arusha", "tarangire": "Tarangire", "nyerere": "Nyerere",
         "manyara": "Lake Manyara", "mahale": "Mahale", "zanzibar": "Zanzibar", "great-rift": "The Great Rift", "kilimanjaro": "Kilimanjaro"}
# the picture that opens each part of the page, and the few that stand on each place page
OPEN = {1: "buffalo", 2: "hyena", 3: "wild-dog"}
# and one that closes a part, so that no row is left with a single picture
CLOSE = {2: "vulture"}
HERE = {"serengeti": ["serval", "topi", "fox", "secretary"], "ngorongoro": ["hyena", "crane", "jackal", "eland"], "tarangire": ["roller", "waterbuck", "oryx", "vulture"],
        "manyara": ["lion", "baboon", "eagle", "hippo"], "ruaha": ["wild-dog", "kudu", "buffalo", "roller"], "nyerere": ["crocodile", "wild-dog", "eagle", "waterbuck"],
        "mahale": ["chimpanzee", "eagle", "crocodile"], "zanzibar": ["red-colobus", "turtle", "dolphin"], "arusha": ["colobus", "giraffe", "buffalo", "waterbuck"],
        "great-rift": ["flamingo", "gerenuk", "oryx", "ostrich"]}
# where a place has its own picture of one
OWN = {("manyara", "lion"): {"large": ["assets/images/wild/lion-manyara.webp", 1700, 1124], "small": ["assets/images/wild/lion-manyara-s.webp", 800, 529], "focus": "50% 40%"}}
RING = '<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M14 8C34 1 74 0 90 9C103 18 97 33 72 37C46 41 9 39 4 25C0 12 22 3 58 3"/></svg>'
esc = lambda s: html.escape(s, quote=True)


def image(a, sizes):
    (big, w, h), (small, sw, _) = a["large"], a["small"]
    return (f'<img src="{small}" srcset="{small} {sw}w, {big} {w}w" sizes="{sizes}" width="{w}" height="{h}" alt="{esc(a["en"])}" '
            f'style="object-position:{a["focus"]}" loading="lazy" decoding="async">')


def credit(a):
    c, out = CREDITS[a["large"][0]], []
    if c["origin"] == "licensed":
        out.append(f'<span><a href="{esc(c["source"])}" rel="noopener">{esc(c["by"])}</a>, <a href="{esc(c.get("licenseUrl", "https://unsplash.com/license"))}" rel="noopener">{esc(c["license"])}</a></span>')
    if a["taken"]:
        out.insert(0, f'<span>Photographed in {esc(a["taken"])}</span>')
    return f'<small>{" ".join(out)}</small>' if out else ""


def plate(a, tag="li", sizes="(max-width:700px) 100vw, (max-width:1100px) 50vw, 33vw"):
    places = " ".join(f'<a href="{p}.html">{PLACE[p]}</a>' for p in a["places"])
    return (f'<{tag} class="an-one" id="{a["id"]}" data-places="{" ".join(a["places"])}"><label>{image(a, sizes)}'
            f'<input type="checkbox" value="{a["id"]}"><span class="an-name"><b>{esc(a["en"])}</b>{RING}</span></label>'
            f'<div><p>{esc(a["line"])}</p><p class="an-where">{places}</p>{credit(a)}</div></{tag}>')


def part(n):
    rest = "\n".join(plate(a) for a in ALL if a["odds"] == n and a["id"] not in (OPEN[n], CLOSE.get(n)))
    wide = lambda i: plate(BY[i], "div", "100vw").replace('class="an-one"', 'class="an-one an-open"', 1)
    return wide(OPEN[n]) + f'\n<ul class="an-wall">{rest}</ul>' + ("\n" + wide(CLOSE[n]) if n in CLOSE else "")


def taken(page, i):
    t = "" if (page, i) in OWN else BY[i]["taken"]
    return f'<small>Photographed in {esc(t)}</small>' if t else ""


def strip(page):
    few = "".join(f'<li><a href="animals.html#{i}">{image({**BY[i], **OWN.get((page, i), {})}, "(max-width:700px) 62vw, 25vw")}<b>{esc(BY[i]["en"])}</b>{taken(page, i)}</a></li>' for i in HERE[page])
    return f'<section class="an-here"><div><h2>Who lives here.</h2><p><a href="animals.html">All the animals, and how likely each one is</a></p></div><ul>{few}</ul></section>'


stale = []
for page in ["animals", *HERE]:
    path = ROOT / f"{page}.html"
    text = new = path.read_text(encoding="utf-8")
    if page == "animals":
        for n in OPEN:
            new = re.sub(rf"(<!-- ODDS{n}_START -->).*?(<!-- ODDS{n}_END -->)", lambda m, n=n: m[1] + part(n) + m[2], new, flags=re.S)
    else:
        block = f"<!-- ANIMALS_START -->{strip(page)}<!-- ANIMALS_END -->"
        if "<!-- ANIMALS_START -->" in new:
            new = re.sub(r"<!-- ANIMALS_START -->.*?<!-- ANIMALS_END -->", lambda m: block, new, flags=re.S)
        else:
            at = new.rindex('<section class="end ')
            new = new[:at] + block + "\n\n" + new[at:]
        if "assets/css/animals.css" not in new:
            new = new.replace("</head>", '<link rel="stylesheet" href="assets/css/animals.css">\n</head>', 1)
    if new != text:
        stale.append(page)
        if "--check" not in sys.argv:
            path.write_text(new, encoding="utf-8")
if "--check" in sys.argv and stale:
    sys.exit("Animals out of date in: " + ", ".join(stale) + ". Run scripts/build_animals.py")
print(f"Animals OK: {len(ALL)}, {len(stale)} page(s) changed.")
