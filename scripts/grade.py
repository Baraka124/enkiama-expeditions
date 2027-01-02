"""The darkroom: one grade for every photograph on the site, so that they look like one person's work.

  python3 scripts/grade.py             grade what is new or changed (needs numpy and opencv)
  python3 scripts/grade.py --check     fail if a photograph on a page has not been through here
  python3 scripts/grade.py --try DIR [name …]   write before/after pairs to DIR and touch nothing

What it does: opens flat pictures, protects highlights, calms electric blues and greens, keeps skin, dust and
evening light warm. What it never does: add, remove, repaint or sharpen in something that was not there.
Every picture is graded from its ungraded original (data/grade.json says in which commit that is), never twice.
To add a photograph: put it in the site as usual, commit it, then run this. To change one picture, edit OWN.
"""
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BOOK = ROOT / "data/grade.json"
# A crop of a photograph graded already, not photographs, or layers that the page lights by itself, or the first frame of a film (graded with the film, in CSS).
LEAVE = re.compile(r"/(trip/[a-z-]+-land\.|climb-share\.|summit-night-share\.|crater-morning-share\.|the-herd-share\.|join-share(-es)?\.|crater/|images/film-|images/night/|hero-kilimanjaro|kilimanjaro/(ground|sign|camp|walkers)|day/|bird-1136|kilimanjaro-coffee|elephants-walking|lions-resting|enkiama-car\.|mweka-gate\.|serengeti-gate\.|morning-|july9|rift-road|synthetic/)|\.svg$")
# sat: colour, blue/green: how much of those stays, lift: light on faces, open: how far a flat picture is opened, clarity: local contrast, ev: light, temp: warmth
HOUSE = dict(sat=.93, blue=.74, green=.72, open=.6, clarity=.10, ev=0, temp=.003, curve=.16, lift=0, noise=0)
OWN = {
    # people: open the light on faces, keep their colour
    r"market|cook|arusha-fruit|duluti-canoe|walkers|guests-road|stonetown-arch|family|team|portrait|guide|porter|forodhani|street|crew|sadick|charles|dorene|abel|baraka": dict(curve=.07, lift=.035, sat=.96, clarity=.05),
    # already pushed hard by whoever made them: take some of it back
    r"serengeti(-1100|-1400|-700)?\.(webp|jpg)|tarangire(-|\.)|savannas|craters|ngorongoro(-|\.)|w/a-": dict(clarity=-.1, open=.3, sat=.84, blue=.62, curve=.17),
    r"cheetahs|lioness-gold|zebra": dict(open=.2, clarity=.04, sat=.88),
    # soft light somebody waited for: leave it soft
    r"natron-(mirror|light|pelicans|shore)|lengai-(hut|still)|highland-huts|walkers-dusk|deck-breakfast": dict(open=.12, clarity=.02, curve=.06, sat=.97, blue=.88, green=.85),
    r"selfie-road": dict(curve=.05, lift=.04, sat=.9, clarity=0, open=.2),
    r"zanzibar-gold|acacia-s": dict(sat=.84, curve=.08),
    r"kili-(ice|stars|summit)|crater-(mist|cloud)|ice-": dict(temp=0),
}


def own(name):
    p = dict(HOUSE)
    for key, v in OWN.items():
        if re.search(key, name):
            p.update(v)
    return p


def grade(bgr, p):
    import cv2
    import numpy as np
    if p["noise"]:
        bgr = cv2.fastNlMeansDenoisingColored(bgr, None, p["noise"], p["noise"] * 2, 5, 15)
    x = bgr[:, :, ::-1].astype(np.float32) / 255
    lin = np.where(x <= .04045, x / 12.92, ((x + .055) / 1.055) ** 2.4) * (2 ** p["ev"])
    M1 = np.float32([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]])
    M2 = np.float32([[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099], [.0259040371, .4072456426, -.4328450264]])
    lab = np.cbrt(lin @ M1.T) @ M2.T
    L, a, b = lab[..., 0].copy(), lab[..., 1], lab[..., 2]
    small = cv2.resize(L, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA)
    lo, hi = np.percentile(small, .4), np.percentile(small, 99.6)
    lo2, hi2 = lo + (min(lo, .13) - lo) * p["open"], hi + (max(hi, .95) - hi) * p["open"]
    L = lo2 + (L - lo) * (hi2 - lo2) / max(hi - lo, .05)
    if p["clarity"]:
        s = max(6, L.shape[1] / 45)
        f = max(1, int(s // 5))
        low = cv2.resize(cv2.GaussianBlur(cv2.resize(L, None, fx=1 / f, fy=1 / f, interpolation=cv2.INTER_AREA), (0, 0), s / f), (L.shape[1], L.shape[0]))
        mid = np.clip(1 - np.abs(low - .55) / .45, 0, 1)
        L = L + (L - low) * p["clarity"] * mid
    t = np.clip(L, 0, 1.06)
    bend = p["curve"] * (t - .5) * t * (1 - np.minimum(t, 1)) * 2.2      # a quiet S, gentler in the shadows: faces live there
    t = t + np.where(bend < 0, bend * .55, bend)
    t = t + p["lift"] * np.exp(-((t - .33) / .17) ** 2)
    t = np.where(t > .82, .82 + .155 * np.tanh((t - .82) / .155), t)      # highlights roll off, they do not clip
    t = .028 + t * .972                                                    # blacks are ink, not holes
    C, h = np.sqrt(a * a + b * b), np.degrees(np.arctan2(b, a)) % 360
    grey = float(C.mean()) < .012

    def near(c, w):
        return np.clip(1 - np.abs((h - c + 180) % 360 - 180) / w, 0, 1)
    blue, green, lime = np.maximum(near(235, 62), near(200, 45)), near(140, 42), near(112, 24)
    k = p["sat"] * (1 - np.clip(blue, 0, 1) ** .8 * (1 - p["blue"])) * (1 - green ** .8 * (1 - p["green"])) * (1 - lime * .12)
    C2 = C * k
    C2 = C2 / (1 + (C2 / .19) ** 3.2) ** (1 / 3.2)                         # nothing shouts
    h2 = np.radians(h - 9 * green + 0 * lime + 5 * near(225, 30))
    t = t - .035 * np.clip(blue, 0, 1) * np.clip((C - .05) / .1, 0, 1)     # a deeper sky instead of a louder one
    a2, b2 = C2 * np.cos(h2), C2 * np.sin(h2)
    if not grey:
        dark, light = np.clip(1 - t / .45, 0, 1), np.clip((t - .55) / .45, 0, 1)
        a2 = a2 - .0045 * dark + .0008 * light
        b2 = b2 + .002 * dark + .003 * light + p["temp"]
    lms = (np.dstack([t, a2, b2]).astype(np.float32) @ np.linalg.inv(M2).T.astype(np.float32)) ** 3
    out = np.clip(lms @ np.linalg.inv(M1).T.astype(np.float32), 0, 1)
    out = np.where(out <= .0031308, out * 12.92, 1.055 * out ** (1 / 2.4) - .055)
    noise = np.random.default_rng(7).normal(0, .5 / 255, out.shape[:2]).astype(np.float32)[..., None]   # no banding in skies
    return (np.clip(out + noise, 0, 1) * 255 + .5).astype(np.uint8)[:, :, ::-1]


def used():
    files = [*ROOT.glob("*.html"), *(ROOT / "assets/css").glob("*.css"), *(ROOT / "assets/js").glob("*.js"), *(ROOT / "data").glob("*.json")]
    text = "\n".join(f.read_text(encoding="utf-8") for f in files if f.name not in ("photos.json", "grade.json"))
    found = {m for m in re.findall(r"assets/(?:images/)?[\w/.-]+\.(?:webp|jpe?g)", text)}
    found |= {f"assets/images/{m}" for m in re.findall(r"(?<=['\"/])((?:album|places|living|worlds|w|trip|wild)/[\w.-]+\.webp)", text)}
    found |= {str(f.relative_to(ROOT)) for f in (ROOT / "assets/images/trip").glob("*.webp")}
    return sorted(f for f in found if (ROOT / f).exists() and not LEAVE.search("/" + f) and "logo" not in f and "assets/og" not in f)


def sha(data):
    return hashlib.sha256(data).hexdigest()[:16]


def original(path, rec):
    if rec:
        return subprocess.run(["git", "show", f"{rec['from']}:{path}"], cwd=ROOT, capture_output=True, check=True).stdout
    return (ROOT / path).read_bytes()


def main():
    book = json.loads(BOOK.read_text()) if BOOK.exists() else {}
    names = used()
    if "--check" in sys.argv:
        bad = [n for n in names if n not in book or book[n]["is"] != sha((ROOT / n).read_bytes())]
        sys.exit("Not graded yet (run scripts/grade.py): " + ", ".join(bad) if bad else print(f"Grade OK: {len(names)} pictures."))
    import cv2
    import numpy as np
    trying = sys.argv.index("--try") if "--try" in sys.argv else 0
    if trying:
        out, only = Path(sys.argv[trying + 1]), sys.argv[trying + 2:]
        out.mkdir(exist_ok=True)
        for n in names:
            if only and not any(re.search(o, n) for o in only):
                continue
            im = cv2.imdecode(np.frombuffer(original(n, book.get(n)), np.uint8), cv2.IMREAD_COLOR)
            cv2.imwrite(str(out / (re.sub(r"\W", "_", n[7:]) + ".jpg")), np.hstack([im, grade(im, own(n))]), [1, 88])
        return
    head = subprocess.run(["git", "rev-parse", "--short=12", "HEAD"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip()
    done = 0
    for n in names:
        rec, recipe = book.get(n), sha(json.dumps([own(n), 2], sort_keys=True).encode())
        now = sha((ROOT / n).read_bytes())
        if rec and rec["is"] != now:
            rec = None                      # someone put a new photograph under this name
        if rec and rec["how"] == recipe:
            continue
        raw = original(n, rec)
        if not rec and subprocess.run(["git", "cat-file", "-e", f"HEAD:{n}"], cwd=ROOT, capture_output=True).returncode:
            sys.exit(f"Commit {n} first: its ungraded original has to be kept.")
        im = grade(cv2.imdecode(np.frombuffer(raw, np.uint8), cv2.IMREAD_COLOR), own(n))
        kind = ".webp" if n.endswith("webp") else ".jpg"
        ok, data = cv2.imencode(kind, im, [cv2.IMWRITE_WEBP_QUALITY, 80 if im.shape[1] > 1000 else 74] if kind == ".webp" else [cv2.IMWRITE_JPEG_QUALITY, 86])
        data = data.tobytes()
        (ROOT / n).write_bytes(data)
        book[n] = {"from": rec["from"] if rec else head, "how": recipe, "is": sha(data)}
        done += 1
    BOOK.write_text(json.dumps({k: book[k] for k in names}, indent=0) + "\n")
    print(f"Graded {done} of {len(names)} pictures.")


if __name__ == "__main__":
    main()
