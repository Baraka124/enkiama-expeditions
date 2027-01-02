"""Write the Spanish pages in es/ from the English ones and i18n/es.txt.

  python3 scripts/build_es.py          write es/*.html, language links and sitemap entries
  python3 scripts/build_es.py --check  fail if anything is out of date or untranslated

Run scripts/build_menu.py first. To change Spanish words edit i18n/es.txt (pages) or
assets/js/es.js (what scripts say), never the files in es/. To translate another page add it
to PAGES and run this: it lists every sentence that still needs Spanish.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://enkiama.com/"
PAGES = ["index", "why", "how", "begin", "family", "partners", "journeys", "stories",
         "faq", "practical", "terms", "privacy", "together", "summer", "climb-together", "your-group", "invite", "foundation", "trip", "barua", "care", "tanzania",
         "serengeti", "tarangire", "ngorongoro", "zanzibar", "manyara", "arusha", "great-rift", "ruaha", "nyerere", "mahale", "stonetown", "album", "animals", "messages", "confirm", "join", "climb", "society-and-culture", "companions", "experience-view", "compose", "notes", "photographs", "your-journey",
         "kilimanjaro", "kilimanjaro-nights", "kilimanjaro-ready", "kilimanjaro-park", "kilimanjaro-route", "summit-night", "crater-morning", "the-herd", "prepare", "machame-or-lemosho", "february-or-august", "tanzania-with-children"]
# Pages whose own scripts and data write words: assets/js/es-place.js says them in Spanish.
PLACES = {"serengeti", "tarangire", "ngorongoro", "zanzibar", "manyara", "arusha", "great-rift", "ruaha", "nyerere", "mahale", "stonetown",
          "kilimanjaro", "kilimanjaro-nights", "kilimanjaro-ready", "kilimanjaro-park", "kilimanjaro-route"}
DATA = {"kilimanjaro": ("kilimanjaro-routes", "kilimanjaro-nights"), "kilimanjaro-route": "kilimanjaro-routes", "kilimanjaro-nights": None}
# Names that are the same in both languages.
SAME = {"Ikiwaner", "CC0", "Knowledge and philosophy", "Caelio", "Giles Laurent", "Diego Delso", "Erasmus Kamugisha", "Nevit Dilmen", "Sumeet Moghe", "Derek Keats", "Bernard DUPONT", "L0k1m0nk33 at English Wikipedia", "Claude Kolwelter", "CC BY 4.0", "Fabiola Leyton and Carlos Castillo", "Sbork", "Jan Fleischmann (Wolves201)",
        "Enkiama Tanzania", "Tanzania", "Kilimanjaro", "Arusha", "Tarangire", "Ngorongoro", "Serengeti",
        "Ruaha", "Nyerere", "Mahale", "Stone Town", "Gazeti", "Nyika", "Bonde", "Bonde la Ufa", "Utamaduni",
        "Pwani", "Ndugu", "Ukarimu", "Asili", "Materuni", "Kikuletwa", "Machame", "Catherine Merlin", "Yathin S Krishnappa", "Elliot PARIS", "Serengeti →", "Stone Town →", "Mariola Grobelska", "Zenith4237", "TigerYan77777", "TravelingOtter", "Moongateclimber", "CC BY 3.0", "CC BY-SA 2.0", "CC BY-SA 3.0", "CC BY-SA 4.0", "Christoph Strässler", "Lemosho", "Northern Circuit", "Marangu", "Rongai", "Umbwe", "Mti Mkubwa", "Shira", "Jorge Láscar", "CC BY 2.0", "Crispin Jones", "Stig Nygaard", "Marina Zvada", "Chris 73", "pole pole", "Kristoffer Darj", "Yoad Shejtman", "Pole pole.", "Maji.", "Kichwa kinauma.", "Twende.", "Daniel Msirikale", "Halidtz", "David Clode", "Enkiama", "Mweka", "Barafu", "Shira 1", "Lava Tower", "Barranco", "Karanga", "School Hut", "Moir", "Third Cave", "Shira 2", "Rongai Cave", "Mawenzi Tarn", "Second Cave", "Kikelewa", "Horombo", "Mandara", "Simba", "Ngorongoro →", "Tarangire →", "Nyerere →", "Kibabe", "Rod Waddington", "Japhet Kweba", "Kitesurfing", "Safari", "Malaria", "WhatsApp",
        "GitHub Pages", "Enkiama Expeditions, Tanzania", "Español", "English", "Kiswahili", "may", "Enkiama Expeditions", "Baraka", "Karibu,", "Moshi", "Kibosho", "Nungwi", "Selela", "Mto wa Mbu", "Ana", "Sadick", "Charles", "Dorene", "Abel"}
# Replacements that depend on where the words stand.
RAW = [('<span aria-hidden="true">May</span>', '<span aria-hidden="true">may</span>')]
ATTRS = r'\b(alt|aria-label|placeholder|title|data-talk-topic|data-line|data-name|data-wa-text|data-back|data-go)="([^"]*)"'
PATHS = r'\b(href|src|data-src|data-href|poster|action|data-page(?=="[\w-]+\.html"))="([^"#:/][^":]*)"'
MARK = re.compile(r'<!-- LANG_START -->.*?<!-- LANG_END -->\n?', re.S)


def catalogue():
    words, key = {}, None
    for line in (ROOT / "i18n/es.txt").read_text(encoding="utf-8").splitlines():
        if line.startswith("= "):
            words[key] = line[2:]
        elif line and not line.startswith("#"):
            key = line
    return words


def url(page, es=False):
    return SITE + ("es/" if es else "") + ("" if page == "index" else page)


def alternates(page):
    return ("<!-- LANG_START -->\n"
            f'<link rel="alternate" hreflang="en" href="{url(page)}">\n'
            f'<link rel="alternate" hreflang="es" href="{url(page, True)}">\n'
            f'<link rel="alternate" hreflang="x-default" href="{url(page)}">\n'
            "<!-- LANG_END -->\n")


def english(page, text):
    text = MARK.sub("", text)
    text = re.sub(r'<meta property="og:locale" content="[^"]*">', '<meta property="og:locale" content="en_GB">', text)
    return text.replace("</head>", alternates(page) + "</head>", 1)


def spanish(page, text, words, missing):
    def say(raw):
        core = raw.strip()
        flat = re.sub(r"\s+", " ", core)
        if not core or not re.search(r"[A-Za-z]{2}", re.sub(r"&[a-z]+;", "", core)):
            return re.sub(r"(?<=\d),(?=\d{3}\b)", ".", raw)
        if flat in SAME:
            return raw
        if flat not in words:
            missing.append(flat)
            return raw
        new = words[flat]
        lead = raw[:len(raw) - len(raw.lstrip())]
        return ("" if new[0] in ",:;." and core[0] not in ",:;." else lead) + new + raw[len(raw.rstrip()):]

    def path(value):
        name, _, rest = value.partition("#")
        if name.partition("?")[0].endswith(".html") and name.partition("?")[0][:-5] in PAGES:
            return value
        return "../" + value

    def tag(m):
        t = m[0]
        if t.startswith(("<!--", "<script", "<style")):
            return t
        t = re.sub(ATTRS, lambda a: f'{a[1]}="{say(a[2])}"', t)
        t = re.sub(PATHS, lambda a: f'{a[1]}="{path(a[2])}"', t)
        return re.sub(r'\bsrcset="([^"]*)"', lambda a: 'srcset="' + ", ".join(path(x.strip()) for x in a[1].split(",")) + '"', t)

    for a, b in RAW:
        text = text.replace(a, b)
    text = re.sub(r'(assets/(?:video|images)/film-[a-z]+)-en\.', r'\1-es.', text)          # films with words in them are made in both languages
    text = text.replace('assets/join-share.jpg', 'assets/join-share-es.jpg')
    head, body = text.split("</head>", 1)
    head = re.sub(r"(<title>)(.*?)(</title>)", lambda m: m[1] + say(m[2]) + m[3], head, flags=re.S)
    head = re.sub(r'(<meta (?:name="(?:description|twitter:title|twitter:description)"|property="og:(?:title|description)") content=")([^"]*)"',
                  lambda m: m[1] + say(m[2]) + '"', head)
    title = re.search(r"<title>(.*?)</title>", head, re.S)[1].strip()
    head = head.replace('<html lang="en">', '<html lang="es">')
    head = head.replace(f'rel="canonical" href="{url(page)}"', f'rel="canonical" href="{url(page, True)}"')
    head = head.replace(f'property="og:url" content="{url(page)}"', f'property="og:url" content="{url(page, True)}"')
    head = head.replace('og:locale" content="en_GB"', 'og:locale" content="es_ES"').replace('og:locale:alternate" content="es_ES"', 'og:locale:alternate" content="en_GB"')
    data = {"@context": "https://schema.org", "@type": "WebPage", "url": url(page, True), "name": title,
            "inLanguage": "es", "isPartOf": {"@id": SITE + "#website"}, "about": {"@id": SITE + "#organization"}}
    ld = r'<script type="application/ld\+json">.*?</script>'
    body = re.sub(ld, "", body, flags=re.S)
    head = re.sub(ld, "", head, flags=re.S) + '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False) + "</script>\n"
    # words between tags; scripts, styles and comments stay as they are
    parts = re.split(r"(<!--.*?-->|<(?:script|style)\b[^>]*>.*?</(?:script|style)>|<[^>]+>)", body, flags=re.S)
    parts = [re.sub(r"^<[^!].*", tag, p, flags=re.S) if i % 2 else say(p) for i, p in enumerate(parts)]
    body = "".join(parts)
    body = re.sub(r'<a class="lang" [^>]*>Español</a>', f'<a class="lang" hreflang="en" lang="en" href="../{page}.html">English</a>', body)
    text = head + "</head>" + body
    text = re.sub(r'(<(?:script|link)\b[^>]*\b(?:src|href)=")(assets/)', r"\1../\2", text)
    text = re.sub(r"url\((['\"]?)assets/", r"url(\1../assets/", text)
    return text.replace('<script src="../assets/js/talk.js"', '<script src="../assets/js/es.js" defer></script>\n<script src="../assets/js/talk.js"', 1)


def place_words(page, text, words, missing):
    """The Spanish a place page needs for what its scripts and its data say."""
    scripts = "".join((ROOT / f).read_text(encoding="utf-8") for f in dict.fromkeys(re.findall(r'src="(assets/js/[a-z-]+\.js)"', text))
                      if not re.search(r"/(talk|menu|header|enkiama)\.js$", f))
    scripts += "".join(re.findall(r"<script>(.*?)</script>", text, re.S))
    said, own = [], ROOT / f"assets/js/{page}-system.js"
    own = own.read_text(encoding="utf-8") if own.exists() else scripts
    said += re.findall(r'data-note="([^"]+)"', text)
    keys = set(re.findall(r"\b[a-z]{1,2}\.([a-z_]+)", own)) | set(re.findall(r"data\.([a-z_]+)", own))
    if page == "kilimanjaro":
        keys = {"name", "overnight", "crowds", "gives", "takes"}
    if page == "kilimanjaro-route":
        keys |= {"fit", "note", "reason", "label", "badge", "stages", "summary", "caution", "variants"}

    def walk(value, used):
        if isinstance(value, dict):
            for k, v in value.items():
                if k not in ("sources", "schema"):
                    walk(v, k in keys and k not in ("slug", "href", "key", "url", "camp_profile", "start_gate"))
        elif isinstance(value, list):
            for v in value:
                if used and isinstance(v, str) and re.fullmatch(r"[a-z]+", v):
                    said.append(v)                       # one plain word in a list, such as "lions"
                walk(v, used)
        elif isinstance(value, str) and used and re.search(r"[A-Za-z]{2}", value) and not re.fullmatch(r"[a-z_-]+|.*\.html.*", value):
            said.append(value)

    source = DATA.get(page, page) or ()
    for f in (source,) if isinstance(source, str) else source:
        if f == "kilimanjaro-nights":
            for route in json.loads((ROOT / f"data/{f}.json").read_text(encoding="utf-8"))["routes"]:
                said += [route["start"][0], route["end"][0]] + [w for n in route["nights"] for w in (n[0], n[2])]
        elif (ROOT / f"data/{f}.json").exists():
            walk(json.loads((ROOT / f"data/{f}.json").read_text(encoding="utf-8")), True)
    for inside in re.findall(r'<script type="application/json"[^>]*>(.*?)</script>', text, re.S):
        for route in json.loads(inside)["routes"]:      # the nights of every climb
            said += [route["start"][0], route["end"][0]] + [w for n in route["nights"] for w in (n[0], n[2])]
    missing += [x for x in said if x not in words and x not in SAME]
    blob = scripts.replace("\\'", "'") + "\n" + "\n".join(said)
    found = {k: v for k, v in words.items() if k in blob and k != v and (len(k) > 3 or k in ("You", "May", "Few", "Yes"))}
    return ("<script>window.EnkPlace=" + json.dumps(found, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + "</script>\n"
            '<script src="../assets/js/es-place.js"></script>\n')


def sitemap(text):
    text = re.sub(r"  <url><loc>https://enkiama\.com/es/.*?</url>\n", "", text)
    rows = "".join(f"  <url><loc>{url(p, True)}</loc><changefreq>monthly</changefreq><priority>{'1.0' if p == 'index' else '0.7'}</priority></url>\n" for p in PAGES if p not in ("invite", "trip", "messages", "confirm", "join", "climb"))
    return text.replace("</urlset>", rows + "</urlset>")


def script_words():
    """Everything the shared scripts say through T('…') must have Spanish in es.js."""
    es, gone = (ROOT / "assets/js/es.js").read_text(encoding="utf-8"), []
    for f in ("talk", "begin", "house", "home-play", "home-chapters", "together", "invite", "trip", "trip-map", "barua", "home-now", "where", "practical", "animals", "room", "confirm", "climb", "prepare", "album", "companions"):
        for s in re.findall(r"\bT\('((?:\\.|[^'\\])*)'", (ROOT / f"assets/js/{f}.js").read_text(encoding="utf-8")):
            if "'" + s + "':" not in es:
                gone.append(f"{f}.js: {s}")
    return gone


def journeys(words, missing):
    """The real journeys, told in Spanish: data/journeys.es.json."""
    keep = {"slug", "status", "src", "focus", "mode", "updated_at", "match_profile"}

    def say(x, key=""):
        if isinstance(x, dict):
            return {k: v if k in keep else say(v, k) for k, v in x.items()}
        if isinstance(x, list):
            return [say(v, key) for v in x]
        if not isinstance(x, str) or not x or x in SAME:
            return x
        if x not in words:
            missing.append("data/journeys.json: " + x)
        return words.get(x, x)

    data = json.loads((ROOT / "data/journeys.json").read_text(encoding="utf-8"))
    return json.dumps(say(data), ensure_ascii=False, indent=1)


def plan_climb(words, missing):
    """The climb inside a private plan, in Spanish and in the plural: i18n/es-plan.txt over i18n/es.txt."""
    ours, line, own = dict(words), None, []
    page_of_plan = (ROOT / "journey.html").read_text(encoding="utf-8")
    for row in (ROOT / "i18n/es-plan.txt").read_text(encoding="utf-8").splitlines():
        if row.startswith("= ") and line:
            if line not in words and line not in page_of_plan:
                missing.append("i18n/es-plan.txt: " + line)
            own += [line] if line in page_of_plan and line not in own else []
            ours[line], line = row[2:].strip(), None
            own += [k for k in ours if k not in words and k not in own]
        elif row.strip() and not row.startswith("#"):
            line = row.strip()
    nights = json.loads((ROOT / "data/kilimanjaro-nights.json").read_text(encoding="utf-8"))
    for route in nights["routes"]:
        for end in (route["start"], route["end"]):
            end[0] = ours.get(end[0], end[0])
        for n in route["nights"]:
            n[2] = ours[n[2]]
    page = place_words("kilimanjaro", (ROOT / "kilimanjaro.html").read_text(encoding="utf-8"), ours, [])
    found = json.loads(re.search(r"window\.EnkPlace=(\{.*?\})</script>", page, re.S)[1].replace("<\\/", "</"))
    for w in (*filter(None, own), "Turn the mountain", "Turn left", "Turn right", "Sound", "Look left", "Look right", "Back to the climb", "Look with your phone", "Now", "on the mountain", "of the air at the sea",
              "Time of day on Kilimanjaro", "Time, from evening to morning", "Standing on the mountain", "Crispin Jones"):
        if w in ours:
            found[w] = ours[w]
    return (json.dumps(nights, ensure_ascii=False, separators=(",", ":")) + "\n",
            "/* Written by scripts/build_es.py. The words of the climb, for a private plan in Spanish. */\nwindow.EnkPlaceRoot='.ki,.ki-here';window.EnkPlace=" + json.dumps(found, ensure_ascii=False, separators=(",", ":")) + ";\n")


def main():
    check, words, stale, missing = "--check" in sys.argv, catalogue(), [], []

    def put(path, new):
        if path.exists() and path.read_text(encoding="utf-8") == new:
            return
        stale.append(str(path.relative_to(ROOT)))
        if not check:
            path.parent.mkdir(exist_ok=True)
            path.write_text(new, encoding="utf-8")

    for page in PAGES:
        source = ROOT / f"{page}.html"
        text = english(page, source.read_text(encoding="utf-8"))
        put(source, text)
        gone = []
        new = spanish(page, text, words, gone)
        if page in PLACES:
            new = re.sub(r"(</main>)", lambda m: m[1] + "\n" + place_words(page, text, words, gone), new, count=1)
        missing += [f"{page}.html: {x}" for x in dict.fromkeys(gone)]
        if page in ("compose", "your-journey"):      # these scripts run at once, so their Spanish has to be there first
            new = new.replace('<script src="../assets/js/es.js" defer></script>\n', "", 1).replace('<script src="../assets/js/talk.js"', '<script src="../assets/js/es.js"></script>\n<script src="../assets/js/es-trip.js"></script>\n<script src="../assets/js/talk.js"', 1)
        if page == "index":      # the land of the journey speaks with the words of the drawing
            new = new.replace('<script src="../assets/js/trip-engine.js" defer>', '<script src="../assets/js/es-trip.js" defer></script>\n<script src="../assets/js/trip-engine.js" defer>', 1)
        put(ROOT / f"es/{page}.html", new)
    put(ROOT / "data/journeys.es.json", journeys(words, missing))
    nights, said = plan_climb(words, missing)
    put(ROOT / "data/kilimanjaro-nights.es.json", nights)
    put(ROOT / "assets/js/kili-es.js", said)
    put(ROOT / "sitemap.xml", sitemap((ROOT / "sitemap.xml").read_text(encoding="utf-8")))
    missing += script_words()
    if missing:
        sys.exit("No Spanish yet for:\n  " + "\n  ".join(missing))
    if check and stale:
        sys.exit("Out of date: " + ", ".join(stale) + ". Run scripts/build_es.py")
    print(f"Spanish pages {'checked' if check else 'written'}: {len(PAGES)} pages, {len(stale)} file(s) changed.")


if __name__ == "__main__":
    main()
