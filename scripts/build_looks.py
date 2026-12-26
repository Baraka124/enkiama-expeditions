"""Write the photographs you explore (data/looks.json) into the place pages.

  python3 scripts/build_looks.py          write them, between LOOK_START and LOOK_END
  python3 scripts/build_looks.py --check  fail if a page is out of date
"""
import json
import re
import sys
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MARK = re.compile(r"<!-- LOOK_START.*?<!-- LOOK_END -->\n?", re.S)
CSS = '<link rel="stylesheet" href="assets/css/place-look.css">\n'
JS = '<script src="assets/js/place-look.js" defer></script>\n'


def srcset(image, width):
    small = re.sub(r"\.webp$", "-1100.webp", image)
    return f' srcset="{small} 1100w, {image} {width}w" sizes="(max-width:860px) 170vw, 100vw"' if (ROOT / small).exists() else ""


def section(d):
    e = lambda t: escape(t, quote=True)
    points = "".join(f'<li style="--x:{x}%;--y:{y}%"><button type="button"><i></i><span>{e(name)}</span></button><p>{e(text)}</p></li>' for x, y, name, text in d["points"])
    return (f'<!-- LOOK_START (scripts/build_looks.py) -->\n<section class="lk" aria-labelledby="lkTitle">\n'
            f'  <div class="lk-head"><h2 id="lkTitle">{e(d["title"])}</h2><p>{e(d["text"])}</p></div>\n'
            f'  <div class="lk-pan" tabindex="-1"><div class="lk-frame" style="--w:{d["w"]};--h:{d["h"]}"><img src="{d["image"]}"{srcset(d["image"], d["w"])} width="{d["w"]}" height="{d["h"]}" alt="{e(d["alt"])}" loading="lazy" decoding="async"><ol class="lk-points">{points}</ol></div></div>\n'
            f'  <div class="lk-say" data-first="{e(d["first"])}"><p class="lk-name" aria-live="polite">{e(d["first"])}</p><p class="lk-text"></p><a class="sm-ask" href="begin.html" data-talk data-talk-topic="{e(d["topic"])}">{e(d["ask"])}</a></div>\n'
            f"</section>\n<!-- LOOK_END -->\n")


def main():
    data, stale = json.loads((ROOT / "data/looks.json").read_text(encoding="utf-8")), []
    for page, d in data.items():
        if page == "about":
            continue
        path = ROOT / f"{page}.html"
        old = path.read_text(encoding="utf-8")
        new = MARK.sub("", old)
        intro = re.search(r'<section class="pl-intro">.*?</section>\n', new, re.S)
        new = new[:intro.end()] + section(d) + new[intro.end():]
        if CSS not in new:
            new = new.replace("</head>", CSS + "</head>", 1)
        if JS not in new:
            new = new.replace("</body>", JS + "</body>", 1)
        if new != old:
            stale.append(page)
            if "--check" not in sys.argv:
                path.write_text(new, encoding="utf-8")
    if "--check" in sys.argv and stale:
        sys.exit("Out of date: " + ", ".join(stale) + ". Run scripts/build_looks.py")
    print(f"Looks {'checked' if '--check' in sys.argv else 'written'}: {len(stale)} page(s) changed.")


if __name__ == "__main__":
    main()
