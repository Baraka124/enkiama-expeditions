"""Write the shared menu (scripts/menu.partial) into every public page.

  python3 scripts/build_menu.py          update the pages
  python3 scripts/build_menu.py --check  fail if any page is out of date
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MENU = (ROOT / "scripts/menu.partial").read_text(encoding="utf-8").strip()


def span(text):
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


def main():
    stale = []
    for page in sorted(ROOT.glob("*.html")):
        text = page.read_text(encoding="utf-8")
        found = span(text)
        if not found or text[found[0]:found[1]] == MENU:
            continue
        stale.append(page.name)
        if "--check" not in sys.argv:
            page.write_text(text[:found[0]] + MENU + text[found[1]:], encoding="utf-8")
    if "--check" in sys.argv and stale:
        sys.exit("Menu out of date in: " + ", ".join(stale) + ". Run scripts/build_menu.py")
    print(f"Menu {'checked' if '--check' in sys.argv else 'updated'}: {len(stale)} page(s) changed.")


main()
