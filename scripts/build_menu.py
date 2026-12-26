"""Write the shared menu and footer into every public page.

  python3 scripts/build_menu.py          update the pages
  python3 scripts/build_menu.py --check  fail if any page is out of date

Edit scripts/menu.partial or scripts/footer.partial, never the copies in the pages.
"""
import re
import sys
from pathlib import Path

from build_es import PAGES as SPANISH

ROOT = Path(__file__).resolve().parents[1]
MENU = (ROOT / "scripts/menu.partial").read_text(encoding="utf-8").strip()
FOOTER = (ROOT / "scripts/footer.partial").read_text(encoding="utf-8").strip()
FOOTER_CSS = '<link rel="stylesheet" href="assets/css/footer.css">'


def menu_span(text):
    """Start and end of the overlay element, or None."""
    marker = text.find('id="ehOverlay"')
    if marker < 0:
        return None
    start, depth = text.rfind("<div", 0, marker), 0
    for tag in re.finditer(r"<(/?)div\b[^>]*>", text[start:]):
        depth += -1 if tag[1] else 1
        if depth == 0:
            return start, start + tag.end()
    raise ValueError("menu element is not closed")


def build(text, page):
    # the language link goes to the same page in Spanish, or to the Spanish home when there is none
    twin = page if page in SPANISH else "index"
    menu, footer = (x.replace('href="es/index.html"', f'href="es/{twin}.html"') for x in (MENU, FOOTER))
    found = menu_span(text)
    if not found:
        return text  # private and full-screen pages carry no shared shell
    text = text[:found[0]] + menu + text[found[1]:]
    text = re.sub(r"<footer\b.*?</footer>", lambda _: footer, text, count=1, flags=re.S)
    if FOOTER_CSS not in text:
        text = text.replace("</head>", FOOTER_CSS + "\n</head>", 1)
    return text


def main():
    check, stale = "--check" in sys.argv, []
    for page in sorted(ROOT.glob("*.html")):
        text = page.read_text(encoding="utf-8")
        new = build(text, page.stem)
        if new == text:
            continue
        stale.append(page.name)
        if not check:
            page.write_text(new, encoding="utf-8")
    if check and stale:
        sys.exit("Menu or footer out of date in: " + ", ".join(stale) + ". Run scripts/build_menu.py")
    print(f"Menu and footer {'checked' if check else 'updated'}: {len(stale)} page(s) changed.")


if __name__ == "__main__":
    main()
