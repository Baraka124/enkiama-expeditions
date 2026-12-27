"""Write the pictures into album.html from data/album.json and data/photos.json.

  python3 scripts/build_album.py          write them
  python3 scripts/build_album.py --check  fail if the page is out of date

To add one: save a large copy (1700 px) and a small one (700 px, -s) in assets/images/album/, add it to
data/photos.json (what it shows, who took it, licence) and to data/album.json, then run this and build_credits.py.
"""
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / "album.html"
CREDITS = json.loads((ROOT / "data/photos.json").read_text(encoding="utf-8"))["photos"]
ORDER = ["seren", "kili", "crater", "rift", "west", "coast", "towns"]
photos = json.loads((ROOT / "data/album.json").read_text(encoding="utf-8"))["photos"]


def credit(p):
    if p["origin"] == "enkiama":
        return "Photograph by our travellers."
    if p["origin"] == "licensed":
        by = f'Photograph by <a href="{html.escape(p["source"])}" rel="noopener">{html.escape(p["by"])}</a>'
        return f'{by}, <a href="{html.escape(p.get("licenseUrl", "https://unsplash.com/license"))}" rel="noopener">{p["license"]}</a>, {p.get("changes", "resized, colour adjusted")}.'
    return f'Photograph by {html.escape(p["by"])}.' if p.get("by") else ""


def tile(p, n):
    big = p.get("f") or f'assets/images/album/{p["id"]}.webp'
    w, h = p["t"]
    say = html.escape(p["say"], quote=True)
    return (f'<li style="--r:{w / h:.3f};--n:{w}" data-g="{p["g"]}" data-light="{p["light"]}">'
            f'<a href="{big}" data-page="{p["page"]}.html" data-size="{p["w"]}x{p["h"]}">'
            f'<img src="{p["s"]}" width="{w}" height="{h}" alt="{say}" {"" if n < 4 else "loading=lazy "}decoding="async"></a>'
            f'<template>{credit(CREDITS[big])}</template></li>')


main = sorted((p for p in photos if not p.get("small")), key=lambda p: ORDER.index(p["g"]))
# weave the places together, so the wall never shows the same thing twice in a row
lanes = [[p for p in main if p["g"] == g] for g in ORDER]
slots = sorted((((i + .5) / len(lane), k, i) for k, lane in enumerate(lanes) for i in range(len(lane))))
woven = [lanes[k][i] for _, k, i in slots]
small = [p for p in photos if p.get("small")]
text = PAGE.read_text(encoding="utf-8")
new = text
for mark, group in (("WALL", woven), ("SMALL", small)):
    new = re.sub(rf"(<!-- {mark}_START -->).*?(<!-- {mark}_END -->)", lambda m: m[1] + "\n".join(tile(p, i if mark == "WALL" else 99) for i, p in enumerate(group)) + m[2], new, flags=re.S)
if "--check" in sys.argv:
    sys.exit("album.html is out of date: run scripts/build_album.py" if new != text else print(f"Album OK: {len(photos)} photographs."))
PAGE.write_text(new, encoding="utf-8")
print(f"Album written: {len(photos)} photographs.")
