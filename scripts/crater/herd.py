"""The animals and the trees that stand in the two living landscapes, cut out of photographs Enkiama has permission to use (never from a share-alike licence: see data/photos.json).
  python3 scripts/crater/herd.py      writes assets/crater/herd.webp and herd.json. Needs opencv and pillow."""
import json
from pathlib import Path
import cv2, numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parents[2]; A = ROOT / "assets/images"
# name: photograph, box, metres from nose to tail (of the whole cutting), part of the height that stands in grass
G = {"stand": ("worlds/craters.webp", (333, 592, 472, 752), 2.1, .0), "look": ("worlds/craters.webp", (733, 592, 874, 730), 2.1, .0), "face": ("worlds/craters.webp", (862, 596, 957, 732), 1.45, .0), "side": ("worlds/craters.webp", (1212, 578, 1296, 662), 2.1, .0), "side2": ("worlds/craters.webp", (500, 572, 626, 668), 2.2, .0), "front": ("worlds/craters.webp", (1035, 590, 1112, 728), 1.1, .0),
     "lie": ("worlds/craters.webp", (1103, 634, 1217, 690), 2.0, .0),
     "zebra": ("album/zebra-line.webp", (975, 118, 1512, 480), 2.6, .2), "lioness": ("album/termite-lioness.webp", (222, 318, 1268, 1092), 3.6, .0), "elephant": ("album/elephant-cloud.webp", (574, 426, 690, 492), 6.2, .0)}
# parts of a neighbour that come into the box
NOT = {"front": [(1000, 672, 1062, 760)], "stand": [(452, 628, 500, 760)], "side2": [(480, 668, 568, 760)], "side": [(1284, 628, 1310, 700)], "look": [(868, 590, 900, 740)], "zebra": []}
def first(p):
    for q in (p, "living/" + Path(p).name, Path(p).name):
        if (A / q).exists(): return A / q
    return next(A.rglob(Path(p).name))
def cut(p, box, n=''):
    im = cv2.cvtColor(np.asarray(Image.open(first(p)).convert("RGB")), cv2.COLOR_RGB2BGR); x0, y0, x1, y1 = box; k = max(1, round(420 / (x1 - x0))); m = 26
    X0, Y0 = max(0, x0 - m), max(0, y0 - m); c = im[Y0:y1 + m, X0:x1 + m]; c = cv2.resize(c, None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC)
    mask = np.full(c.shape[:2], cv2.GC_BGD, "u1"); r = ((x0 - X0) * k, (y0 - Y0) * k, (x1 - x0) * k, (y1 - y0) * k); mask[r[1]:r[1] + r[3], r[0]:r[0] + r[2]] = cv2.GC_PR_FGD
    g = cv2.cvtColor(c, cv2.COLOR_BGR2HSV); L = c.max(2); green = (g[..., 0] > 20) & (g[..., 0] < 48) & (g[..., 1] > 95) & (L > 95); mask[green & (mask == cv2.GC_PR_FGD)] = cv2.GC_PR_BGD; mask[(L < 46) & (mask > 1)] = cv2.GC_FGD
    if p.endswith("craters.webp"):          # between the legs there is earth, in the sun: lighter than any leg
        low = np.arange(c.shape[0])[:, None] > r[1] + r[3] * (.52 if n not in ("lie",) else 2); mask[low & (cv2.GaussianBlur(L, (0, 0), 1.6) > 104) & (mask > 1)] = cv2.GC_BGD
    for a0, b0, a1, b1 in NOT.get(n, []): mask[max(0, b0 - Y0) * k:max(0, b1 - Y0) * k, max(0, a0 - X0) * k:max(0, a1 - X0) * k] = cv2.GC_BGD
    if p.endswith("zebra-line.webp"): grey = cv2.GaussianBlur(g[..., 1], (0, 0), 1.2); mask[(grey < 88) & (mask > 1)] = cv2.GC_FGD; mask[(grey > 120) & (L > 120) & (mask > 1)] = cv2.GC_BGD
    if n == "lioness":          # she stands on a termite mound, and keeps it
        hue, sat = g[..., 0], g[..., 1]; yy, xx = np.mgrid[0:c.shape[0], 0:c.shape[1]]; X, Y = xx / k + X0, yy / k + Y0
        mound = Y > 792 + ((X - 760) / 470) ** 2 * 190; lion = (Y < 860) & (X > 226) & (X < 815); mask[:] = cv2.GC_BGD; mask[lion] = cv2.GC_PR_FGD; mask[lion & (hue > 23)] = cv2.GC_BGD; mask[lion & (hue < 17) & (sat > 60)] = cv2.GC_FGD; mask[mound & (Y < 1086)] = cv2.GC_FGD
    cv2.grabCut(c, mask, None, np.zeros((1, 65)), np.zeros((1, 65)), 7, cv2.GC_INIT_WITH_MASK); a = ((mask == 1) | (mask == 3)).astype("u1")
    if not a.any(): raise SystemExit(f'nothing in {p} {box} {np.unique(mask, return_counts=True)}')
    n, lab, st, _ = cv2.connectedComponentsWithStats(a); big = 1 + np.argmax(st[1:, 4]); a = (lab == big).astype("f4"); a = cv2.GaussianBlur(a, (0, 0), 1.1 * k ** .5); a = np.clip((a - .42) / .4, 0, 1)
    # the colour of the animal is carried outwards, so that no grass shows at its edge
    core = (a > .95).astype("f4")[..., None]; num, den = c * core, core.copy(); col = c.astype("f4").copy()
    for s in (2, 5, 12): b = cv2.GaussianBlur(num, (0, 0), s * k ** .5); w = cv2.GaussianBlur(den, (0, 0), s * k ** .5)[..., None]; fillc = b / np.maximum(w, 1e-4); use = (a[..., None] < .95) & (w > .02) ; col = np.where(use & (den < .5), fillc, col); num = np.where(den > .5, num, np.where(w > .02, fillc, 0)); den = np.maximum(den, (w > .02).astype("f4"))
    ys, xs = np.where(a > .05); b = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1); rgba = np.dstack([cv2.cvtColor(np.clip(col, 0, 255).astype("u1"), cv2.COLOR_BGR2RGB), (a * 255).astype("u1")]); return Image.fromarray(rgba[b[1]:b[3], b[0]:b[2]])
def acacia(box, h, floor):
    im = np.asarray(Image.open(ROOT / "assets/images/places/tarangire.webp").convert("RGB")).astype("f4"); x0, y0, x1, y1 = box; c = im[y0:y1, x0:x1]; r, g, b = c[..., 0], c[..., 1], c[..., 2]; l = c.mean(2)
    a = np.clip((np.maximum(r, g) - b * 1.02 + 6) / 22, 0, 1); a = np.maximum(a, np.clip((92 - l) / 30, 0, 1)); a[(l > 150) & (np.abs(r - b) < 26)] = 0
    yy = np.arange(y0, y1)[:, None]; a = a * np.clip((floor - yy) / 8, 0, 1)
    return np.dstack([c, a * 255]), h
def grey(im, sat, k, tint=(1, 1, 1)):
    a = np.asarray(im).astype("f4"); l = a[..., :3] @ np.array([.3, .59, .11]); a[..., :3] = np.clip((l[..., None] + (a[..., :3] - l[..., None]) * sat) * k * np.array(tint), 0, 255); return Image.fromarray(a.astype("u1"))
def legs(im):          # the zebra stood in high grass: her legs are drawn, with stripes that grow thin towards the hoof
    from PIL import ImageDraw
    a = np.asarray(im); h, w = a.shape[:2]; body = int(h * .86); H = int(h * 1.34); up = 3; out = Image.new("RGBA", (w, H)); L = Image.new("RGBA", (w * up, H * up)); d = ImageDraw.Draw(L)
    for x, lean, dark in ((.10, -.01, .72), (.17, .015, 1), (.585, .01, .72), (.65, -.005, 1)):
        y0, y1, n = int(h * .60), H - 2, 22
        for i in range(n):
            t0, t1 = i / n, (i + 1) / n; wd = lambda t: w * (.040 - .024 * min(1, t * 1.5) + (.006 if .48 < t < .56 else 0)); X = lambda t: w * (x + lean * t); Y = lambda t: y0 + (y1 - y0) * t
            c = (34, 30, 30) if i % 2 or t0 > .93 else (222, 214, 200); c = tuple(int(v * dark) for v in c) + (255,)
            d.polygon([((X(t0) - wd(t0)) * up, Y(t0) * up), ((X(t0) + wd(t0)) * up, Y(t0) * up + 4), ((X(t1) + wd(t1)) * up, Y(t1) * up + 4), ((X(t1) - wd(t1)) * up, Y(t1) * up)], fill=c)
    out.alpha_composite(L.resize((w, H), Image.LANCZOS)); b = a.copy(); yy = np.arange(h)[:, None]; b[..., 3] = (b[..., 3] * np.clip((body - yy) / (h * .1) + 1, 0, 1)).astype("u1"); out.alpha_composite(Image.fromarray(b)); return out
S = {n: (cut(p, b, n), m, g) for n, (p, b, m, g) in G.items()}
for n in ('stand', 'look', 'face', 'side', 'side2', 'front', 'lie'): S[n] = (grey(S[n][0], .36, 1.0, (.98, .97, 1.0)), *S[n][1:])
S['lioness'] = (grey(S['lioness'][0], .74, .66), *S['lioness'][1:]); S['zebra'] = (legs(S['zebra'][0]), S['zebra'][1], 0); S['elephant'] = (grey(S['elephant'][0], .6, 1.05), *S['elephant'][1:])
big, _ = acacia((0, 0, 1830, 1130), 0, 1125); yy, xx = np.mgrid[0:1130, 0:1830]; big[..., 3] *= (yy < 600) | ((xx > 640) & (xx < 980) & (yy < 900)) | ((xx > 706) & (xx < 806)); rr = np.random.default_rng(4); edge_ = np.repeat(rr.random((38, 1)), 30, 0)[:1130]; big[..., 3] *= np.clip((xx - 20 - 150 * edge_ - 60 * np.abs(np.sin(yy / 41.))) / 26, 0, 1); big[..., 3] *= ~((yy > 590) & (xx > 930)); big[..., 3] *= ~((yy > 560) & (xx < 480))
small, _ = acacia((920, 620, 1800, 1030), 0, 1022); yy, xx = np.mgrid[0:410, 0:880]; small[..., 3] *= (yy < 190) | ((xx > 300) & (xx < 700) & (yy < 300)) | ((xx > 340) & (xx < 450)); small[..., 3] *= (yy > 16) & ((yy > 60) | (xx < 640)); small[..., 3] *= ~((yy > 285) & (xx > 420))
S["tree"] = (Image.fromarray(big.astype("u1")), 17., 0); S["tree2"] = (Image.fromarray(small.astype("u1")), 11., 0)
W, H = 2048, 1024; atlas = Image.new("RGBA", (W, H)); J = {}; x = y = row = 0
for n, (im, m, g) in sorted(S.items(), key=lambda t: -t[1][0].height):
    k = min(1, (680 if n == "tree" else 480 if n == "tree2" else 300) / im.width, 420 / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    if x + im.width + 8 > W: x = 0; y += row + 8; row = 0
    atlas.paste(im, (x + 4, y + 4)); J[n] = [round((x + 4) / W, 5), round((y + 4) / H, 5), round(im.width / W, 5), round(im.height / H, 5), m, round(m * im.height / im.width, 2), g]; x += im.width + 8; row = max(row, im.height)
print("used", y + row, "of", H); out = ROOT / "assets/crater"; atlas.save(out / "herd.webp", quality=86, alpha_quality=92, method=6, exact=True); (out / "herd.json").write_text(json.dumps(J, separators=(",", ":")) + "\n")
bg = Image.new("RGB", (W, H), (150, 140, 100)); bg.paste(atlas, (0, 0), atlas); bg.save("/tmp/herd.jpg", quality=85); print((out / "herd.webp").stat().st_size, J)
