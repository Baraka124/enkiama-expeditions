"""The photo system.

  python3 scripts/build_photos.py          make light copies and point the pages at them
  python3 scripts/build_photos.py --check  fail if a page sends a heavy or uncatalogued photo

data/photos.json lists every photograph used on a page: what it shows, where, and where it came
from. To add one: put the original in assets/images/, add a line there, use it in a page as
<img src="assets/images/name.jpg" alt="...">, and run this script.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets/images/w"
WIDTHS = (700, 1400)
CATALOGUE = json.loads((ROOT / "data/photos.json").read_text(encoding="utf-8"))["photos"]
SKIP = {"admin.html", "desk.html", "trip.html", "journey.html", "booklet.html", "guide.html", "reflections.html", "parks.html"}
IMG = re.compile(r"<img\b[^>]*>", re.S)
RASTER = re.compile(r"assets/[\w/.-]+\.(?:jpe?g|png|webp)")
CHECK = "--check" in sys.argv


def stem(path):
    folder = "" if path.startswith("assets/images/") else "a-"
    return folder + Path(path).stem


def make(path):
    from PIL import Image, ImageOps

    image = ImageOps.exif_transpose(Image.open(ROOT / path)).convert("RGB")
    OUT.mkdir(exist_ok=True)
    made = []
    for width in WIDTHS:
        if width > image.width and made:
            break
        w = min(width, image.width)
        target = OUT / f"{stem(path)}-{width}.webp"
        if not target.exists():
            image.resize((w, round(image.height * w / image.width)), Image.LANCZOS).save(target, quality=74, method=6)
        made.append((f"assets/images/w/{target.name}", w))
    return made, image.size


def rewrite(text):
    def tag(match):
        t = match[0]
        src = re.search(r'(?<![-\w])src="([^"]+)"', t)
        if not src or src[1] not in CATALOGUE or "srcset" in t:
            return t
        made, (w, h) = make(src[1])
        t = t.replace(src[0], f'src="{made[-1][0]}" srcset="{", ".join(f"{p} {n}w" for p, n in made)}" sizes="(max-width:860px) 100vw, 60vw"')
        extra = "" if re.search(r'\bwidth="', t) else f' width="{w}" height="{h}"'
        extra += "" if "loading=" in t or "fetchpriority" in t else ' loading="lazy"'
        extra += "" if "decoding=" in t else ' decoding="async"'
        return t[:-1].rstrip("/ ") + extra + ">"

    text = IMG.sub(tag, text)

    def background(match):
        path = match[2]
        return f"{match[1]}{make(path)[0][-1][0]}{match[3]}" if path in CATALOGUE else match[0]

    text = re.sub(r"(url\(['\"]?)(assets/[^'\")]+)(['\"]?\))", background, text)
    # the menu shows photographs in a small window
    return re.sub(r'(class="mn-img[^>]*data-href=")(assets/[^"]+)(")',
                  lambda m: f"{m[1]}{make(m[2])[0][0][0]}{m[3]}" if m[2] in CATALOGUE else m[0], text)


def check(name, text):
    problems = []
    for t in IMG.findall(text):
        src = re.search(r'(?<![-\w])src="([^"]+)"', t)
        if src and RASTER.fullmatch(src[1]) and "logo" not in src[1] and not src[1].endswith("-s.webp") and (ROOT / src[1]).stat().st_size > 90_000 and "srcset" not in t:
            problems.append(f"{name}: {src[1]} has no light version")
    for path in set(re.findall(r"url\(['\"]?(assets/[^'\")]+\.(?:jpe?g|png))", text)):
        problems.append(f"{name}: background {path} is an original, not a light version")
    return problems


def main():
    pages = [p for p in sorted(ROOT.glob("*.html")) if p.name not in SKIP] + [ROOT / "scripts/menu.partial"]
    problems = [f"data/photos.json: missing file {p}" for p in CATALOGUE if not (ROOT / p).exists()]
    problems += [f"data/photos.json: {p} needs 'shows' and 'origin'" for p, d in CATALOGUE.items() if not d.get("shows") or not d.get("origin")]
    changed = 0
    for page in pages:
        text = page.read_text(encoding="utf-8")
        if CHECK:
            problems += check(page.name, text)
            continue
        new = rewrite(text)
        if new != text:
            page.write_text(new, encoding="utf-8")
            changed += 1
    if problems:
        sys.exit("\n".join(problems))
    print("Photos OK." if CHECK else f"Photos: {changed} page(s) updated.")


main()
