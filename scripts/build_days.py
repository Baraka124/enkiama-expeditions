"""Write the full day (data/days.json) into the place pages.

  python3 scripts/build_days.py          update the pages
  python3 scripts/build_days.py --check  fail if a page is out of date

The words live in data/days.json. 'rise' and 'set' become the real sunrise and sunset of the
date and place, so the text, the clock and the drawing always agree.
"""
import datetime
import html
import json
import math
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DAYS = json.loads((ROOT / "data/days.json").read_text(encoding="utf-8"))["days"]
START, END = "<!-- DAY_START (scripts/build_days.py) -->", "<!-- DAY_END -->"
R = math.pi / 180


def altitude(t, lat, lon):
    n = t / 86400 - 10957.5
    mean, anomaly = 280.46 + .9856474 * n, (357.528 + .9856003 * n) * R
    lam = (mean + 1.915 * math.sin(anomaly) + .02 * math.sin(2 * anomaly)) * R
    e = (23.439 - 4e-7 * n) * R
    ra, dec = math.atan2(math.cos(e) * math.sin(lam), math.cos(lam)), math.asin(math.sin(e) * math.sin(lam))
    h = (280.46062 + 360.98564737 * n + lon) * R - ra
    return math.asin(math.sin(lat * R) * math.sin(dec) + math.cos(lat * R) * math.cos(dec) * math.cos(h)) / R


def midnight(date):
    """Start of the day in Tanzania (UTC+3), in seconds since 1970."""
    return datetime.datetime.fromisoformat(date + "T00:00:00+03:00").timestamp()


def sun_times(day):
    zero, lat, lon = midnight(day["date"]), day["lat"], day["lon"]
    up = [m for m in range(1, 1440) if (altitude(zero + m * 60, lat, lon) > -.833) != (altitude(zero + m * 60 - 60, lat, lon) > -.833)]
    return up[0], up[1]


def clock(m):
    return f"{m // 60:02d}:{m % 60:02d}"


def section(day):
    rise, down = sun_times(day)
    real = {"rise": clock(rise), "set": clock(down)}
    items, last = [], ""
    for m in day["moments"]:
        at = real.get(m["at"], m["at"])
        if at <= last:
            raise ValueError(f"{day['title']}: {at} comes after {last}")
        last = at
        items.append(f'      <li class="pd-m"><time datetime="{at}">{at}</time><div><h3>{html.escape(m["h"], False)}</h3><p>{html.escape(m["p"], False)}</p></div></li>')
    return "\n".join([
        START,
        f'<section class="pd" id="day" data-scene="{day["scene"]}" data-date="{day["date"]}" data-lat="{day["lat"]}" data-lon="{day["lon"]}" data-faces="{day["faces"]}" data-rise="{rise}" data-set="{down}">',
        '  <canvas aria-hidden="true"></canvas>',
        '  <div class="pd-body">',
        f'    <div class="pd-head"><h2>{day["title"]}</h2><p>{day["intro"]}</p></div>',
        '    <ol class="pd-list">', *items, '    </ol>',
        '  </div>',
        '</section>',
        f'<section class="pd-after"><a class="sm-ask" href="begin.html" data-talk data-talk-topic="{day["ask"]}">Ask for a day like this</a><details><summary>What is real here</summary><p>{day["how"]}</p></details></section>',
        END])


def build(text, day):
    block = section(day)
    if START in text:
        return re.sub(re.escape(START) + ".*?" + re.escape(END), lambda _: block, text, flags=re.S)
    at = text.index(f'<section class="{day["after"]}"')
    at = text.index("</section>", at) + len("</section>")
    text = text[:at] + "\n\n" + block + text[at:]
    return text.replace("</head>", '<link rel="stylesheet" href="assets/css/place-day.css">\n<script src="assets/js/place-day.js" defer></script>\n</head>', 1)


def main():
    check, stale = "--check" in sys.argv, []
    for name, day in DAYS.items():
        page = ROOT / f"{name}.html"
        old = page.read_text(encoding="utf-8")
        new = build(old, day)
        if new != old:
            stale.append(page.name)
            if not check:
                page.write_text(new, encoding="utf-8")
    if check and stale:
        sys.exit("Day out of date in: " + ", ".join(stale) + ". Run scripts/build_days.py")
    print(f"Days {'checked' if check else 'updated'}: {len(stale)} page(s) changed.")


if __name__ == "__main__":
    main()
