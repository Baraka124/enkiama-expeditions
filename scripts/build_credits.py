"""Write the list in photographs.html from data/photos.json: every licensed photograph, who took it, and the licence.

  python3 scripts/build_credits.py          write it
  python3 scripts/build_credits.py --check  fail if it is out of date
"""
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / "photographs.html"
seen, rows = set(), []
for path, p in json.loads((ROOT / "data/photos.json").read_text(encoding="utf-8"))["photos"].items():
    if p["origin"] != "licensed" or p["source"] in seen:
        continue
    seen.add(p["source"])
    e = {k: html.escape(str(v), quote=True) for k, v in p.items()}
    licence = f'<a href="{e.get("licenseUrl", "https://unsplash.com/license")}" rel="noopener">{e["license"]}</a>'
    rows.append(f'<li><h3>{e["shows"]}</h3><div><p><a href="{e["source"]}" rel="noopener">{e["by"]}</a>, {licence}, {e.get("changes", "resized, colour adjusted")}.</p></div></li>')
text = PAGE.read_text(encoding="utf-8")
new = re.sub(r"(<!-- CREDITS_START -->).*?(<!-- CREDITS_END -->)", lambda m: m[1] + "".join(sorted(rows)) + m[2], text, flags=re.S)
if "--check" in sys.argv:
    sys.exit("photographs.html is out of date: run scripts/build_credits.py" if new != text else print(f"Credits OK: {len(rows)} photographs."))
PAGE.write_text(new, encoding="utf-8")
print(f"Credits written: {len(rows)} photographs.")
