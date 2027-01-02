#!/usr/bin/env python3
"""Enkiama public-site integrity checks.

Designed to catch structural regressions without trying to mechanise visual taste.
Uses only the Python standard library so it stays fast and deterministic in CI.
"""

from __future__ import annotations

from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
EXCLUDED_HTML = {
    "admin.html",
    "reflections.html",  # moved to barua.html
    "parks.html",  # moved to tanzania.html
    "desk.html",  # the short address of admin.html
    "guide.html", "booklet.html",  # private pages without the menu: the guide's phone, and paper
    "night.html", "noche.html", "routes.html", "rutas.html", "august.html", "agosto.html",  # addresses said in the films; they lead on at once
}
REQUIRED_META_EXEMPT = {
    # Search-engine verification file, not a public page.
}
INACTIVE_CONTACT = "hola@enkiama.com"
# The number lives only in assets/js/talk.js; pages open the contact panel instead.
EXPOSED_NUMBER = re.compile(r"659[\s.-]?447[\s.-]?627")

# These are intentionally self-contained story / client dossier surfaces with
# their own navigation grammar rather than the shared public-site shell.
SHARED_CHROME_EXEMPT = {
    "kilimanjaro-route.html",
}

# Stable design-system landmarks. These are intentionally structural markers
# (style IDs / section classes), not editorial copy, so wording can evolve.
REQUIRED_DESIGN_MARKERS = {
    # Phase 1/2 — homepage media hierarchy.
    "index.html": ('id="phase1-media-karibu"', 'id="phase2-home-media-hierarchy"'),
    "companions.html": ('class="hs', 'assets/css/house.css'),

    # Phase 3 — Journeys editorial/media rollout.
    "journeys.html": ('class="hs', 'assets/css/house.css'),

    # Phase 4/5 — destination ecosystem.
    "tanzania.html": ('class="hs', 'assets/css/where.css'),
    "serengeti.html": ('class="cp-year"',),
    "ngorongoro.html": ('class="cp-cut"',),
    "tarangire.html": ('cp-cut--start',),
    "arusha.html": ('class="cp-cut',),
    "great-rift.html": ('class="cp-cut',),
    "kilimanjaro.html": ('id="phase5-kilimanjaro"',),
    "mahale.html": ('class="cp-cut',),
    "manyara.html": ('id="phase5-manyara"',),
    "nyerere.html": ('class="cp-cut',),
    "ruaha.html": ('class="cp-cut',),
    "stonetown.html": ('class="cp-cut',),
    "zanzibar.html": ('class="cp-cut',),

    # Phase 6 — people, trust and editorial continuity.
    "family.html": ('class="hs"', 'assets/css/house.css'),
    "how.html": ('class="hs"', 'assets/css/house.css'),
    "partners.html": ('class="hs"', 'assets/css/house.css'),
    "society-and-culture.html": ('class="hs', 'assets/css/house.css'),
    "why.html": ('class="hs"', 'assets/css/house.css'),

    # Phase 7 — client-facing dossier interfaces.
    "experience-view.html": ('class="hs', 'assets/css/house.css'),
    "journey.html": ('journey-state--loading', 'journey-state--notfound'),
    "kilimanjaro-route.html": ('id="phase7-route-dossier"',),

    # Conversion and Phase 8 utility treatments.
    "begin.html": ('class="hs begin-conversion"', 'id="lfForm"', 'assets/js/begin.js'),
    "compose.html": ('id="tcLetter"', 'assets/js/trip-engine.js'),
    "privacy.html": ('class="hs', 'assets/css/house.css'),
    "terms.html": ('class="hs', 'assets/css/house.css'),
    "barua.html": ('class="hs"', 'id="bForm"'),
    "404.html": ('class="hs', 'assets/css/house.css'),

    # Phase 15 — previously untouched public surfaces.
    "stories.html": ('class="hs"', 'assets/css/house.css'),
    "practical.html": ('class="hs', 'assets/css/house.css'),
    "faq.html": ('class="hs', 'assets/css/house.css'),
    "trip.html": ('class="hs', 'assets/css/house.css'),
    "notes.html": ('class="hs"', 'assets/css/house.css'),
}

class PageParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.ids: list[str] = []
        self.links: list[tuple[str, str]] = []
        self.blank_targets: list[tuple[str, str]] = []
        self.title_parts: list[str] = []
        self.in_title = False
        self.h1_count = 0
        self.meta: dict[str, str] = {}
        self.canonical = ""

    def handle_starttag(self, tag: str, attrs_list):
        attrs = dict(attrs_list)
        if "id" in attrs and attrs["id"]:
            self.ids.append(attrs["id"])

        if tag == "h1":
            self.h1_count += 1
        elif tag == "title":
            self.in_title = True
        elif tag == "meta":
            key = attrs.get("name") or attrs.get("property")
            if key:
                self.meta[key.lower()] = attrs.get("content", "").strip()
        elif tag == "link" and attrs.get("rel") == "canonical":
            self.canonical = attrs.get("href", "").strip()

        for attr in ("href", "src", "data-src", "poster"):
            value = attrs.get(attr)
            if value:
                self.links.append((attr, value.strip()))

        srcset = attrs.get("srcset")
        if srcset:
            for part in srcset.split(","):
                candidate = part.strip().split(" ")[0]
                if candidate:
                    self.links.append(("srcset", candidate))

        if attrs.get("target") == "_blank":
            rel = set((attrs.get("rel") or "").lower().split())
            if "noopener" not in rel:
                self.blank_targets.append((tag, attrs.get("href", "")))

    def handle_endtag(self, tag: str):
        if tag == "title":
            self.in_title = False

    def handle_data(self, data: str):
        if self.in_title:
            self.title_parts.append(data)

    @property
    def title(self) -> str:
        return " ".join(x.strip() for x in self.title_parts if x.strip()).strip()


def public_pages() -> list[Path]:
    pages = []
    for path in sorted(ROOT.glob("*.html")):
        if path.name in EXCLUDED_HTML or path.name.startswith("google"):
            continue
        pages.append(path)
    return pages + sorted((ROOT / "es").glob("*.html"))


def is_ignored_reference(value: str) -> bool:
    v = value.strip()
    if not v or v.startswith("#"):
        return True
    lower = v.lower()
    return lower.startswith((
        "http://", "https://", "//", "mailto:", "tel:", "sms:",
        "whatsapp:", "data:", "blob:", "javascript:"
    ))


def resolve_local(page: Path, value: str) -> Path | None:
    if is_ignored_reference(value):
        return None

    split = urlsplit(value)
    path_part = split.path
    if not path_part:
        return None

    if path_part.startswith("/"):
        candidate = ROOT / path_part.lstrip("/")
    else:
        candidate = page.parent / path_part

    candidate = candidate.resolve()
    try:
        candidate.relative_to(ROOT.resolve())
    except ValueError:
        return candidate

    if candidate.exists():
        return candidate

    # Support clean internal links if introduced later.
    if candidate.suffix == "":
        html_candidate = candidate.with_suffix(".html")
        if html_candidate.exists():
            return html_candidate
        index_candidate = candidate / "index.html"
        if index_candidate.exists():
            return index_candidate

    return candidate


def main() -> int:
    errors: list[str] = []
    warnings: list[str] = []
    pages = public_pages()

    if not pages:
        errors.append("No public HTML pages found.")

    for page in pages:
        where = page.relative_to(ROOT).as_posix()
        text = page.read_text(encoding="utf-8")
        parser = PageParser()
        try:
            parser.feed(text)
        except Exception as exc:
            errors.append(f"{where}: HTML parser error: {exc}")
            continue

        if not parser.title:
            errors.append(f"{where}: missing <title>.")

        if parser.h1_count < 1:
            errors.append(f"{where}: missing <h1>.")

        viewport = parser.meta.get("viewport", "")
        if "width=device-width" not in viewport:
            errors.append(f"{where}: missing responsive viewport metadata.")

        robots = parser.meta.get("robots", "").lower()
        is_noindex = "noindex" in robots
        if page.name != "404.html" and not is_noindex:
            if not parser.meta.get("description"):
                errors.append(f"{where}: missing meta description.")
            if not parser.canonical:
                errors.append(f"{where}: missing canonical URL.")
            else:
                own = {f"https://enkiama.com/{where}", f"https://enkiama.com/{where[:-5]}"}
                if page.name == "index.html":
                    own.add("https://enkiama.com/" + where[:-10])
                if parser.canonical not in own:
                    errors.append(f"{where}: canonical points at another page ({parser.canonical}).")

        duplicates = sorted({x for x in parser.ids if parser.ids.count(x) > 1})
        if duplicates:
            errors.append(f"{where}: duplicate id(s): {', '.join(duplicates)}")

        for tag, href in parser.blank_targets:
            errors.append(
                f"{where}: {tag} target=_blank missing rel=noopener"
                + (f" ({href})" if href else "")
            )

        if INACTIVE_CONTACT.lower() in text.lower():
            errors.append(f"{where}: inactive contact {INACTIVE_CONTACT} has reappeared.")

        legacy_ui_literals = (
            "ENKIAMA_TIER1_START",
            "t1-cursor",
            "new Lenis(",
            "PREMIUM DETAILS JS",
            "page-veil",
            "scroll-prog",
        )
        for literal in legacy_ui_literals:
            if literal in text:
                errors.append(
                    f"{where}: retired Tier-1 interaction layer has reappeared ({literal})."
                )

        if page.name not in SHARED_CHROME_EXEMPT:
            chrome_expectations = {
                "<!-- ENKIAMA_HEADER_START -->": 1,
                "<!-- ENKIAMA_HEADER_END -->": 1,
                'id="ehTrigger"': 1,
                'id="ehOverlay"': 1,
                "assets/logo-header.png": 1,
                "assets/logo-footer.png": 1,
            }
            for marker, expected_count in chrome_expectations.items():
                actual_count = text.count(marker)
                if actual_count != expected_count:
                    errors.append(
                        f"{where}: shared chrome marker {marker!r} expected "
                        f"{expected_count} time(s), found {actual_count}."
                    )

            footer_count = len(re.findall(r"<footer\b", text, flags=re.IGNORECASE))
            if footer_count != 1:
                errors.append(
                    f"{where}: shared public shell expects exactly one footer, "
                    f"found {footer_count}."
                )

            if "data-talk" not in text or "assets/js/talk.js" not in text:
                errors.append(f"{where}: shared public shell is missing the contact panel.")

        if EXPOSED_NUMBER.search(text):
            errors.append(f"{where}: exposes the phone number; use data-talk or data-wa.")

        for marker in REQUIRED_DESIGN_MARKERS.get(page.name, ()):
            if marker not in text:
                errors.append(
                    f"{where}: required design-system marker missing: {marker}"
                )

        # Guard known retired asset literals even when they live inside CSS/JS
        # strings rather than directly in src/href attributes.
        forbidden_literals = {
            "hero-dawn.jpg": "retired hero fallback; use assets/images/hero-dawn.webp",
            "assets/great-rift.jpg": "wrong Great Rift path; use assets/images/great-rift.jpg",
        }
        lowered_text = text.lower()
        for literal, guidance in forbidden_literals.items():
            if literal.lower() in lowered_text:
                errors.append(f"{where}: forbidden literal {literal} ({guidance}).")

        for attr, value in parser.links:
            target = resolve_local(page, value)
            if target is None:
                continue
            if not target.exists():
                errors.append(f"{where}: broken local {attr} -> {value}")

        # Catch accidental unresolved template markers that should never ship.
        unresolved = re.findall(r"\{\{[^{}]+\}\}|<%=?[^%]+%>", text)
        if unresolved:
            warnings.append(f"{where}: possible unresolved template marker(s).")

    # Core assets / generated CSS expected by the public system.
    for required in (
        ROOT / "assets" / "css" / "enkiama.css",
        ROOT / "assets" / "logo-header.png",
        ROOT / "assets" / "favicon.svg",
        ROOT / "index.html",
        ROOT / "404.html",
    ):
        if not required.exists():
            errors.append(f"Missing required site asset: {required.relative_to(ROOT)}")

    if warnings:
        print("Warnings:")
        for warning in warnings:
            print(f"  - {warning}")

    if errors:
        print(f"Site integrity FAILED with {len(errors)} issue(s):", file=sys.stderr)
        for error in errors:
            print(f"  - {error}", file=sys.stderr)
        return 1

    print(f"Site integrity OK — checked {len(pages)} public HTML pages.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
