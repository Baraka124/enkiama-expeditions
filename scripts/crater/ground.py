"""The ground of the Ngorongoro Crater, from its contour lines.

Needs sf_hyenaR.rda, from the R package hyenaR of the Ngorongoro Hyena Project (GPL-2, github.com/hyenaproject/hyenaR), and: pip install rdata scipy pillow
  python3 scripts/crater/ground.py path/to/sf_hyenaR.rda
Writes assets/crater/ground.webp (heights), cover.webp (water, wood, marsh, road) and lines.json (the road down, the places).

The lines carry no heights. They were told apart by following them outwards from the floor: they are 100 m apart, the first at 1,800 m.
Checked with the weather stations, which know their own height: Lemala on the rim, 2,380 m; Ngoitokitok, 1,750 m; Acacia, 1,840 m; Jackal Hill, 1,758 m.
Between the lines the ground is filled smoothly, and the gullies of the wall are ours."""
import json, math, sys, warnings
from pathlib import Path
import numpy as np
import rdata
from PIL import Image, ImageDraw
from scipy import ndimage, sparse
from scipy.sparse.linalg import spsolve

warnings.filterwarnings("ignore")
ROOT = Path(__file__).resolve().parents[2]; OUT = ROOT / "assets/crater"; OUT.mkdir(exist_ok=True)
D = rdata.conversion.convert(rdata.parser.parse_file(sys.argv[1]))["sf_hyenaR"]
LON, LAT, N, SIDE = 35.573, -3.172, 512, 27.0          # the middle, the grid, kilometres from edge to edge
KX, KY = 111.32 * math.cos(math.radians(LAT)), 110.574


def parts(g):
    out = []
    def walk(x):
        if isinstance(x, np.ndarray) and x.ndim == 2 and x.dtype != object: out.append(x[:, :2].astype(float))
        elif isinstance(x, (list, tuple)) or isinstance(x, np.ndarray) and x.dtype == object: [walk(y) for y in x]
    walk(g); return out


def km(l): return np.c_[(l[:, 0] - LON) * KX, (LAT - l[:, 1]) * KY]          # x to the east, z to the south
def px(p): return (p / SIDE + .5) * (N - 1)


C = [km(l) for g in D["crater_contours"].geometry for l in parts(g)]
SEED = {93: 0, 92: 0, 118: 0, 95: 1, 89: 1, 122: 1, 121: 1, 66: 2, 115: 2, 91: 2, 58: 2, 57: 2, 65: 3, 108: 3, 55: 3, 50: 3, 109: 4, 100: 4, 51: 4, 64: 4, 62: 5, 59: 5, 105: 5, 97: 5, 52: 5}
rays = []
for a in np.linspace(0, 2 * np.pi, 1440, endpoint=False):
    u, hit = np.array([math.cos(a), math.sin(a)]), []
    for i, l in enumerate(C):
        s, t = l[:, 0] * u[1] - l[:, 1] * u[0], l @ u
        for k in np.where(s[:-1] * s[1:] < 0)[0]:
            f = s[k] / (s[k] - s[k + 1]); q = t[k] + f * (t[k + 1] - t[k])
            if 6 < q < 15: hit.append((q, i))
    rays.append([i for _, i in sorted(hit)])
level, known = dict(SEED), set(SEED)
for _ in range(12):
    say = {}
    for r in rays:
        for j, i in enumerate(r):
            if i in known: continue
            b = next((level[x] for x in reversed(r[:j]) if x in level and x != i), None); a_ = next((level[x] for x in r[j + 1:] if x in level and x != i), None)
            if b is not None and j and r[j - 1] in level: say.setdefault(i, []).append(b + 1 if a_ is None or a_ > b else b)
    if not say: break
    for i, v in say.items(): level[i] = int(np.clip(round(float(np.median(v))), 0, 6))
closed = [i for i, l in enumerate(C) if np.hypot(*(l[0] - l[-1])) < .05 and len(l) > 8]


def inside(a, b):
    from matplotlib.path import Path as P
    return P(C[b]).contains_points(C[a][::4]).mean() > .9


for i in sorted(closed, key=lambda i: -np.ptp(C[i], axis=0).prod()):          # the small hills: each ring is 100 m above the one around it
    if i in SEED: continue
    around = [j for j in closed if j != i and j not in SEED and np.ptp(C[j], axis=0).prod() > np.ptp(C[i], axis=0).prod() and inside(i, j)]
    far = np.hypot(*C[i].mean(0))
    if around: level[i] = max(level.get(j, 0) for j in around) + 1
    elif far < 8.6: level[i] = 0
    elif i not in level: level[i] = None
for i in range(len(C)):
    if i not in level and np.hypot(*C[i].mean(0)) < 8: level[i] = 0          # open pieces on the floor belong to the first line
print("lines", len(C), "with a height", sum(v is not None for v in level.values()), {k: sum(v == k for v in level.values()) for k in range(8)})

fix, W = np.zeros((N, N)), np.zeros((N, N), bool)
def burn(l, h):
    p = px(l); n = np.maximum(1, np.ceil(np.abs(np.diff(p, axis=0)).max(1)).astype(int) * 2)
    for a, b, m in zip(p[:-1], p[1:], n):
        for f in np.linspace(0, 1, m + 1):
            x, y = np.round(a + (b - a) * f).astype(int)
            if 0 <= x < N and 0 <= y < N: fix[y, x] = h; W[y, x] = True
for i, l in enumerate(C):
    if level.get(i) is not None: burn(l, 1800 + 100 * level[i])
shape = lambda key: [km(l) for g in D[key].geometry for l in parts(g)]
def fill(polys, up=4):
    im = Image.new("L", (N * up, N * up)); d = ImageDraw.Draw(im)
    for p in polys: d.polygon([tuple(x) for x in px(p) * up], fill=255)
    return np.asarray(im.resize((N, N), Image.BOX)) / 255.
lake_polys = sorted(shape("waterbodies_lakes"), key=lambda p: -np.ptp(p, axis=0).prod()); lake = fill(lake_polys[:1])
fix[lake > .5] = 1730; W |= lake > .5
known_points = {"ngoitokitok": (35.600648, -3.209525, 1750), "jackal": (35.5225213, -3.1327791, 1758), "acacia": (35.5095277, -3.2325648, 1840), "lemala": (35.68660819, -3.1422014, 2380)}
for lon, lat, h in known_points.values():
    x, y = np.round(px(km(np.array([[lon, lat]])))[0]).astype(int); fix[y, x] = h; W[y, x] = True
rim = km(parts(D["rim_polygon"].geometry.iloc[0])[0])

# a thin plate bent through every known height
idx = np.arange(N * N).reshape(N, N); L = sparse.lil_matrix((N, N)); e = np.ones(N)
T = sparse.diags([e[:-1], -2 * e, e[:-1]], [-1, 0, 1]).tolil(); T[0, 0] = T[-1, -1] = -1
lap = sparse.kron(sparse.eye(N), T) + sparse.kron(T, sparse.eye(N)); lap = lap.tocsr()
w = sparse.diags(np.where(W.ravel(), 1e3, 0)); A = (lap.T @ lap + .35 * (-lap) + w).tocsc(); H = spsolve(A, w @ fix.ravel()).reshape(N, N)
# beyond the lines the land goes on, high and folded: nobody stands there
yy, xx = np.mgrid[0:N, 0:N]; X, Z = (xx / (N - 1) - .5) * SIDE, (yy / (N - 1) - .5) * SIDE
im = Image.new("L", (N, N)); ImageDraw.Draw(im).polygon([tuple(p) for p in px(rim)], fill=1); IN = np.asarray(im) > 0
away = ndimage.distance_transform_edt(~W) * SIDE / (N - 1); out = ndimage.distance_transform_edt(~IN) * SIDE / (N - 1)
rng = np.random.default_rng(7)
def noise(s): return ndimage.gaussian_filter(rng.standard_normal((N, N)), s, mode="wrap") * s * 3.5
H = np.where(IN, np.clip(H, 1732 + 10 * np.clip(noise(20), -1, 1), None), H); H[lake > .5] = 1730
k = np.clip((away - .25) / 1.5, 0, 1) * np.clip((out - .2) / .8, 0, 1); k = k * k * (3 - 2 * k)
H = H + (2345 + 55 * noise(26) + 22 * noise(9) - H) * k; H = np.clip(H, 1729, 2480); H = np.where(lake > .5, H, ndimage.gaussian_filter(H, 1.1))
# the crest: a line on the map means the last hundred metres were not reached, not that the top is flat
near = np.exp(-(ndimage.distance_transform_edt(~(ndimage.binary_dilation(IN) ^ IN)) * SIDE / (N - 1) / .35) ** 2)
H += near * 22
# gullies: water runs down the wall, always towards the floor
gy, gx = np.gradient(ndimage.gaussian_filter(H, 3)); slope = np.hypot(gx, gy) / (SIDE * 1000 / (N - 1)); ang = np.arctan2(Z, X)
ridge = np.zeros_like(H)
for f, amp in ((41, 1.), (83, .6), (167, .32)):
    ph = ang * f + 1.5 * noise(14) ; ridge += amp * (np.abs(np.sin(ph)) * 2 - 1)
H += ndimage.gaussian_filter(ridge, .8) * 26 * np.clip((slope - .1) / .28, 0, 1)
H = H.astype("f4")
for n, (lon, lat, h) in known_points.items():
    x, y = np.round(px(km(np.array([[lon, lat]])))[0]).astype(int); print(n, h, round(float(H[y, x])))
np.save("/tmp/crater-h.npy", H)
print("floor", round(float(np.median(H[IN & (slope < .03)]))), "rim", [round(float(ndimage.map_coordinates(H, px(rim[i:i+1])[:, ::-1].T, order=1)[0])) for i in range(0, len(rim), len(rim) // 12)])
q = np.round((H - 1700) * 10).astype(int); p = np.zeros_like(q); p[1:, 1:] = q[:-1, 1:] + q[1:, :-1] - q[:-1, :-1]; p[0, 1:] = q[0, :-1]; p[1:, 0] = q[:-1, 0]
r = q - p; z = np.where(r >= 0, r * 2, -r * 2 - 1); Image.fromarray(np.stack([z & 255, z >> 8, z * 0], -1).astype("u1")).save(OUT / "ground.webp", lossless=True, quality=100, method=6)

wb = D["waterbodies_all"]; kind = lambda k: [km(l) for g, t in zip(wb.geometry, wb["type"]) if str(t) == k for l in parts(g)]
wood, marsh, pond = fill(kind("Woodland")), fill(kind("Papyrus Swamo,Mash,Bog") + kind("Seasonal swamps")), fill(kind("Lakes") + kind("Ponds"))
riv = Image.new("L", (N * 4, N * 4)); vd = ImageDraw.Draw(riv)
for l in shape("rivers_all"): vd.line([tuple(x) for x in px(l) * 4], fill=255, width=6)
half = lambda im: np.asarray(im.resize((N, N), Image.BOX)) / 255.
g = lambda a, s=.8: ndimage.gaussian_filter(a, s)
cover = np.stack([g(np.maximum(lake, pond)), g(np.clip(wood, 0, 1)), g(np.clip(np.maximum(marsh, half(riv) * .9), 0, 1))], -1); Image.fromarray((np.clip(cover, 0, 1) * 255).astype("u1")).save(OUT / "cover.webp", quality=88, method=6)
names = D["roads_crater"]
L = {}
for n, g_ in zip(names["name"], names.geometry): L.setdefault(str(n), []).extend([km(l) for l in parts(g_)])
# the morning's road: down by Seneto, round the lake, breakfast at Ngoitokitok, the Lerai forest, and up again
def way(name, a, b):
    q = [l for l in L[name]]; end = lambda l, p: min(np.hypot(*(l[0] - p)), np.hypot(*(l[-1] - p)))
    at, out = np.array(a, float), []
    while q and np.hypot(*(at - np.array(b))) > .15:
        l = min(q, key=lambda l: end(l, at)); q = [x for x in q if x is not l]
        if end(l, at) > .5: break
        l = l if np.hypot(*(l[0] - at)) <= np.hypot(*(l[-1] - at)) else l[::-1]
        out.append(l); at = l[-1]
    return np.vstack(out)
S0, S1 = L["Seneto Descent Road"][0][[0, -1]]
road_ = [way("Seneto Descent Road", S0, S1), way("Hippo Pool-Ngoitoktok", S1, (-.746, .415)), way("Ngoitoktok Picnic Site Road", (-.746, .415), (3.023, 3.984)), None, way("Crater Ascent Road", (-5.651, 6.054), (-8.26, 7.843))]
back = [l for n in ("Lerai-Sopa Road", "Ngoitoktok Picnic Site Road", "To Lerai Picnic Site", "Lerai Picnic Site") for l in L[n]]
# from breakfast to the forest: the shortest way along the mapped roads
import heapq
pts = np.vstack(back); own = np.concatenate([[i] * len(l) for i, l in enumerate(back)]); pos = np.concatenate([np.arange(len(l)) for l in back]); from scipy.spatial import cKDTree
tr = cKDTree(pts); st, go = tr.query((3.023, 3.984))[1], tr.query((-5.651, 6.054))[1]; best, prev, h = {st: 0}, {}, [(0, st)]
while h:
    d, i = heapq.heappop(h)
    if i == go: break
    if d > best.get(i, 9e9): continue
    near_ = [j for j in (i - 1, i + 1) if 0 <= j < len(pts) and own[j] == own[i]] + [j for j in tr.query_ball_point(pts[i], .22) if own[j] != own[i]]
    for j in near_:
        e_ = d + np.hypot(*(pts[i] - pts[j])) * (1 if own[j] == own[i] else 3)
        if e_ < best.get(j, 9e9): best[j] = e_; prev[j] = i; heapq.heappush(h, (e_, j))
w_, i = [], go
while i != st and i in prev: w_.append(pts[i]); i = prev[i]
print("back to the forest:", len(w_), "points", round(best.get(go, -1), 1), "km"); road_[3] = np.array(w_[::-1])
line = [] ; marks = []
for r in road_:
    marks.append(len(line))
    for p_ in r:
        if not line or np.hypot(*(p_ - line[-1])) > .035: line.append(p_)
marks.append(len(line) - 1); line = np.array(line); s_ = np.r_[0, np.cumsum(np.hypot(*np.diff(line, axis=0).T))]
print("the road", len(line), "points,", [round(float(s_[m]), 2) for m in marks], "km")
json.dump({"about": "From hyenaR, sf_hyenaR (GPL-2), Ngorongoro Hyena Project. Kilometres east and south of 35.573 E, 3.172 S. way: the road of the morning; at: where each part begins, in kilometres; wood: the Lerai forest.", "way": line.round(3).tolist(), "at": [round(float(s_[m]), 2) for m in marks], "wood": [p_.round(2).tolist()[::3] for p_ in kind("Woodland")]}, open(OUT / "lines.json", "w"), separators=(",", ":"))
print({k: (OUT / k).stat().st_size for k in ("ground.webp", "cover.webp", "lines.json")})
