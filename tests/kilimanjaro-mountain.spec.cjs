const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path');
const data = f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', f), 'utf8'));

test('the drawn trails agree with the nights: a camp for every bed, the summit in between, about the right length', async () => {
  const lines = data('kilimanjaro-lines.json').routes, nights = data('kilimanjaro-nights.json').routes;
  expect(Object.keys(lines).length).toBe(7);
  for (const n of nights) {
    const l = lines[n.slug]; let x = 0, z = 0, long = 0, best = 1e9; const P = [];
    for (let i = 0; i < l.line.length; i += 2) { if (i) long += Math.hypot(l.line[i], l.line[i + 1]) * 5; x += l.line[i]; z += l.line[i + 1]; P.push([x * 5, z * 5]); }
    expect(l.camps.length, n.slug).toBe(n.nights.length);
    for (let i = 1; i < l.camps.length; i++) expect(l.camps[i], n.slug).toBeGreaterThanOrEqual(l.camps[i - 1]);
    expect(Math.hypot(...P[l.summit])).toBeLessThan(250);                      // Uhuru is the origin
    expect(long / 1000).toBeGreaterThan(38); expect(long / 1000).toBeLessThan(72);
  }
});

test('the ground is the real one: heights at Uhuru, Barranco, Mawenzi and Moshi, and every camp on it', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('/404.html'); await page.addScriptTag({ url: '/assets/js/kili-ground.js' });
  const out = await page.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 200; c.height = 120; const G = new EnkGround.Ground(c, { weak: true, small: true }); await G.load('/assets/kilimanjaro/ground.webp');
    const h = (x, z) => G.at(x, z) / G.E * 1000, L = (await (await fetch('/data/kilimanjaro-lines.json')).json()).routes, N = (await (await fetch('/data/kilimanjaro-nights.json')).json()).routes, off = [];
    for (const n of N) { const l = G.line(n.slug, L[n.slug]); n.nights.forEach((q, i) => { const p = G.on(l, l.camps[i]); off.push([n.slug + ' ' + q[0], Math.round(h(p[0], p[2]) - q[1])]); }); }
    let maw = 0; for (let x = 9; x < 13; x += .06) for (let z = 0; z < 4; z += .06) maw = Math.max(maw, h(x, z));
    const s = EnkGround.sunAt(new Date('2027-06-21T09:30:00Z')), d = EnkGround.sunAt(new Date('2027-03-20T03:31:00Z'));
    return { top: h(0, 0), maw, moshi: h(-1.4, 27.4), off, s, d };
  });
  expect(out.top).toBeGreaterThan(5820); expect(out.top).toBeLessThan(5900);
  expect(out.maw).toBeGreaterThan(5000); expect(out.maw).toBeLessThan(5160);
  expect(out.moshi).toBeGreaterThan(700); expect(out.moshi).toBeLessThan(1100);
  expect(out.off.filter(o => Math.abs(o[1]) > 200)).toEqual([]);
  expect(out.s.h).toBeGreaterThan(62); expect(out.s.h).toBeLessThan(64.5);     // noon in June: the sun stands in the north
  expect(Math.min(out.s.az, 360 - out.s.az)).toBeLessThan(6);
  expect(Math.abs(out.d.h)).toBeLessThan(3); expect(Math.abs(out.d.az - 90)).toBeLessThan(3); // equinox: it rises in the east
});

for (const [w, h] of [[1366, 860], [390, 844], [844, 390]]) test(`scrolling climbs the mountain at ${w}x${h}`, async ({ page }) => {
  test.setTimeout(90000);
  const bad = []; page.on('pageerror', e => bad.push(e.message));
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.setViewportSize({ width: w, height: h });
  await page.goto('/kilimanjaro.html?route=marangu'); await expect(page.locator('.ki-real')).toHaveCount(1, { timeout: 30000 });
  await expect(page.locator('.ki-clock')).toHaveText(/^\d\d:\d\d$/);
  await expect(page.locator('.ki-step')).toHaveCount(7);                       // five nights, the summit, the gate
  await expect(page.locator('.ki-step h3')).toHaveText(['Mandara', 'Horombo', 'Horombo', 'Kibo Hut', 'Uhuru Peak', 'Horombo', 'Marangu Gate']);
  const at = async (i, v) => { await page.evaluate(i => { const e = document.querySelectorAll('.ki-step')[i], r = e.getBoundingClientRect(), t = innerHeight > innerWidth; scrollTo({ top: r.top + scrollY + (r.height - innerHeight) * (t ? 1 : .5), behavior: 'instant' }); }, i); await expect(page.locator('.ki-hud-m')).toHaveText(v, { timeout: 15000 }); };
  await at(0, '2,700 m'); await at(4, '5,895 m'); await expect(page.locator('.ki-hud-a')).toHaveText('49%'); await expect(page.locator('.ki-hud-t')).toHaveText(/^06:/);
  await at(6, '1,843 m');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(bad).toEqual([]);
});

test('choosing a route, by hand or through the four questions, changes the climb and the address', async ({ page }) => {
  test.setTimeout(60000);
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/kilimanjaro.html#routes');
  await expect(page.locator('.km-route')).toHaveCount(7);
  for (const s of ['umbwe', 'rongai']) { await page.locator(`.km-route[data-slug="${s}"]`).click(); await expect(page).toHaveURL(new RegExp('route=' + s)); await expect(page.locator('.km-route[aria-pressed=true]')).toHaveCount(1); }
  await expect(page.locator('.ki-step h3').first()).toHaveText('Rongai Cave');
  for (const [k, v] of [['days', '7'], ['priority', 'classic'], ['experience', 'some'], ['camp', 'huts']]) await page.locator(`.km-question[data-key="${k}"] button[data-v="${v}"]`).click();
  await expect(page.locator('#kmResult h3')).toHaveText('6-day Marangu');
  await page.getByRole('button', { name: 'See it on the mountain' }).click();
  await expect(page.locator('.km-route[data-slug="marangu"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.ki-step h3').first()).toHaveText('Mandara');
});

test('without graphics the page is still whole: the photograph and every word', async ({ page }) => {
  await page.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k) { return /webgl/.test(k) ? null : g.apply(this, arguments); }; });
  const bad = []; page.on('pageerror', e => bad.push(e.message));
  await page.goto('/kilimanjaro.html'); await expect(page.locator('.ki-photo')).toBeVisible(); await expect(page.locator('.ki-name')).toBeVisible();
  await expect(page.locator('.ki-step')).toHaveCount(9); await expect(page.locator('.km-route')).toHaveCount(7);
  expect(bad).toEqual([]);
});

test('the sky is the real one: moon and stars against an astronomy library', async ({ page }) => {
  await page.goto('/404.html'); await page.addScriptTag({ url: '/assets/js/kili-sky.js' });
  /* PyEphem, seen from Uhuru without air: moon height, bearing, per cent lit; Antares height, bearing */
  const got = await page.evaluate(() => [['2027-03-22T03:30Z', -3.84, 268.02, 99.8, 58.81, 219.3], ['2027-02-20T20:00Z', 62.06, 59.69, 100, -24.92, 121.17], ['2028-01-26T01:00Z', -31.14, 116.12, .3, 18.75, 116.97], ['2027-10-01T00:00Z', -56.52, 116.97, 1.3, -54.18, 213.09]].map(r => {
    const d = new Date(r[0]), m = EnkSky.moon(d), a = EnkSky.horizon(EnkSky.unit(247.35, -26.43), EnkSky.lst(EnkSky.days(d))), D = 180 / Math.PI;
    return [m.h - r[1], m.az - r[2], m.lit * 100 - r[3], Math.asin(a[1]) * D - r[4], (Math.atan2(a[0], -a[2]) * D + 360) % 360 - r[5]]; }));
  got.forEach(g => { expect(Math.abs(g[0])).toBeLessThan(.15); expect(Math.abs(g[1])).toBeLessThan(.15); expect(Math.abs(g[2])).toBeLessThan(.6); expect(Math.abs(g[3])).toBeLessThan(.6); expect(Math.abs(g[4])).toBeLessThan(.8); });
});

test('a night can be chosen: the moon, the days of the climb, the address and the letter follow it', async ({ page }) => {
  test.setTimeout(60000); const bad = []; page.on('pageerror', e => bad.push(e.message));
  await page.emulateMedia({ reducedMotion: 'reduce' }); const y = new Date().getUTCFullYear() + 1;
  await page.goto(`/kilimanjaro.html?route=machame&top=${y}-07-15`); await expect(page.locator('.ki-step')).toHaveCount(8);
  await expect(page.locator('.ki-date')).toHaveValue(`${y}-07-15`); await expect(page.locator('.ki-step[data-kind=top] .ki-day')).toContainText('15 July');
  await expect(page.locator('.ki-step').first().locator('.ki-day')).toContainText('10 July');      // five nights before the summit
  await page.locator('.ki-full').click(); await expect(page.locator('.ki-night-out')).toContainText('A full moon.'); await expect(page.locator('.ki-night-out')).toContainText(/(99|100)%/);
  await page.locator('.ki-dark').click(); await expect(page.locator('.ki-night-out')).toContainText('No moon.');
  const v = await page.locator('.ki-date').inputValue(); await expect(page).toHaveURL(new RegExp('top=' + v));
  await page.locator('.ki-date').fill(`${y}-04-20`); await expect(page.locator('.ki-night-out')).toContainText('long rains');
  await page.locator('.ki-night-ask').click(); await expect(page.locator('#tkMsg')).toHaveValue(new RegExp(`Machame route, reaching the top on 20 April ${y}`)); expect(bad).toEqual([]);
});

for (const [w, h] of [[1366, 860], [390, 844]]) test(`you can stand at a camp and look round, ${w}`, async ({ page }) => {
  test.setTimeout(90000); const bad = []; page.on('pageerror', e => bad.push(e.message));
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.setViewportSize({ width: w, height: h });
  await page.goto('/kilimanjaro.html'); await expect(page.locator('.ki-real')).toHaveCount(1, { timeout: 30000 });
  const b = page.locator('.ki-step').nth(1).locator('.ki-standb'); await b.focus(); await page.keyboard.press('Enter');
  const here = page.locator('.ki-here'); await expect(here).toBeVisible(); await expect(here.locator('.ki-here-name')).toHaveText('Shira 1'); await expect(here.locator('.ki-back')).toBeFocused();
  const uhuru = here.locator('.ki-here-marks span').first(); await expect(uhuru).toContainText('Uhuru Peak'); await expect(uhuru).toContainText('16 km'); await expect(uhuru).toHaveCSS('opacity', '1');
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight'); await expect(uhuru).toHaveCSS('opacity', '0');           // behind you now
  await here.locator('input').fill('24'); await expect(here.locator('.ki-here-clock')).toHaveText('00:00');
  for (const e of await here.locator('button:visible,input').all()) { const r = await e.boundingBox(); expect(r.x).toBeGreaterThanOrEqual(0); expect(r.x + r.width).toBeLessThanOrEqual(w); expect(r.y + r.height).toBeLessThanOrEqual(h); }
  await page.keyboard.press('Escape'); await expect(here).toBeHidden(); await expect(b).toBeFocused(); expect(bad).toEqual([]);
});

test('the sound is silent until asked, grows with height, and stops when told', async ({ page }) => {
  await page.goto('/kilimanjaro.html'); expect(await page.locator('.ki-ear[aria-pressed=true]').count()).toBe(0);
  await page.locator('.ki-tools .ki-ear').click(); await expect(page.locator('.ki-tools .ki-ear')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.ki-tools .ki-ear').click(); await expect(page.locator('.ki-tools .ki-ear')).toHaveAttribute('aria-pressed', 'false');
  const loud = await page.evaluate(async () => { const s = EnkSound.make(), a = s.ctx.createAnalyser(); a.fftSize = 2048; s.out.connect(a); s.start(); const out = [], wait = t => new Promise(r => setTimeout(r, t));
    for (const h of [1900, 5400]) { s.set({ h, walk: 0, hour: 12 }); await wait(3500); let q = 0, n = 0; const d = new Float32Array(2048); for (let i = 0; i < 25; i++) { a.getFloatTimeDomainData(d); d.forEach(v => { q += v * v; n++; }); await wait(60); } out.push(Math.sqrt(q / n)); } s.stop(); return out; });
  expect(loud[0]).toBeGreaterThan(0); expect(loud[1]).toBeGreaterThan(loud[0] * 1.8); expect(loud[1]).toBeLessThan(.6);
});

for (const url of ['/kilimanjaro.html', '/journey.html#climb']) test(`the mountain leaves with its own section ${url}`, async ({ page }) => {
  test.setTimeout(90000); await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto(url); await expect(page.locator('.ki-real')).toHaveCount(1, { timeout: 40000 });
  for (const back of [900, 500, 100, -200]) { const over = await page.evaluate(b => { const k = document.querySelector('.ki'); scrollTo({ top: k.getBoundingClientRect().bottom + scrollY - b, behavior: 'instant' }); return document.querySelector('.ki-stage').getBoundingClientRect().bottom - k.getBoundingClientRect().bottom; }, back); expect(over).toBeLessThanOrEqual(1); }
  const held = await page.evaluate(() => { const k = document.querySelector('.ki'); scrollTo({ top: k.getBoundingClientRect().top + scrollY + 4000, behavior: 'instant' }); return document.querySelector('.ki-stage').getBoundingClientRect().top; }); expect(Math.abs(held)).toBeLessThanOrEqual(1);
});

test('the fine ground arrives after the mountain, agrees with it, and draws', async ({ page }) => {
  test.setTimeout(90000); const bad = []; page.on('pageerror', e => bad.push(e.message)); await page.goto('/404.html'); await page.addScriptTag({ url: '/assets/js/kili-ground.js' });
  const out = await page.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 320; c.height = 180; const G = new EnkGround.Ground(c, { small: true, steps: 8, cloud: .3 }); await G.load('/assets/kilimanjaro/ground-s.webp'); const before = G.fineOn();
    const F = () => ({ eye: [1.5, 6, 11], to: [0, 5.6, 0], fov: 38, sun: { h: 24, az: 110 }, cloud: 0, haze: .012, rise: 1, lines: [], dpr: 1 }), read = () => { G.draw(F()); const g = G.gl, d = new Uint8Array(320 * 180 * 4); g.readPixels(0, 0, 320, 180, g.RGBA, g.UNSIGNED_BYTE, d); return d; };
    const a = read(); await G.fine('/assets/kilimanjaro/ground-fine.webp', true); G.fineOn(1); const b = read(); let mean = [0, 0], diff = 0, n = 0; for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 200) { n++; mean[0] += a[i + 1]; mean[1] += b[i + 1]; diff += Math.abs(a[i + 1] - b[i + 1]); }
    return { before, on: G.fineOn(), err: G.gl.getError(), mean: mean.map(v => v / n), diff: diff / n };
  });
  expect(out.before).toBe(-1); expect(out.on).toBe(1); expect(out.err).toBe(0); expect(out.diff).toBeGreaterThan(3); expect(Math.abs(out.mean[0] - out.mean[1])).toBeLessThan(16); expect(bad).toEqual([]);   // more to see, in the same light
});

test('every camp has what grows at its height, room to look, and a shadow for each thing', async ({ page }) => {
  await page.goto('/404.html'); await page.addScriptTag({ url: '/assets/js/kili-stand.js' });
  const out = await page.evaluate(async () => {
    const o = {}; for (const m of [2895, 3505, 3976, 4672, 5895]) { const L = EnkStand.around({ x: .3, z: 2, m, look: 0, foot: () => 4, E: 1.22, camp: m < 5000 }), n = k => L.filter(p => p[5] === k).length, ids = new Set(L.filter(p => p[5] < 16).map(p => p[9]));
      o[m] = { trees: n(0) + n(1) + n(12), groundsels: n(3) + n(11), tents: n(6), mess: n(14), rocks: n(5) + n(8) + n(9), orphans: L.filter(p => p[5] === 16 && !ids.has(p[9])).length, wall: L.filter(p => p[5] < 16 && p[4] > .0009 && p[8] < 9 && Math.abs(Math.atan2(p[0] - .3, 2 - p[2])) < .12 && ![2, 4, 7, 10, 13].includes(p[5])).length, bad: L.flat().filter(v => typeof v === 'number' && !Number.isFinite(v)).length }; }
    const im = await EnkStand.load('/'); return { o, im: im.map(i => i.naturalWidth) };
  });
  expect(out.im).toEqual([2048, 1024]); expect(out.o[2895].trees).toBeGreaterThan(150); expect(out.o[4672].trees + out.o[4672].groundsels).toBe(0); expect(out.o[3976].groundsels).toBeGreaterThan(60); expect(out.o[4672].rocks).toBeGreaterThan(500); expect(out.o[5895].tents).toBe(0);
  for (const m of [2895, 3505, 3976, 4672]) { expect(out.o[m].tents).toBe(6); expect(out.o[m].mess).toBe(1); } for (const k in out.o) { expect(out.o[k].orphans, k).toBe(0); expect(out.o[k].bad, k).toBe(0); expect(out.o[k].wall, k).toBe(0); }
});

test('the founder at the gate: his film is asked for only when somebody presses, and he can be written to', async ({ page }) => {
  const asked = []; page.on('request', r => { if (/mweka-gate\.mp4/.test(r.url())) asked.push(r.url()); });
  await page.goto('/kilimanjaro.html');
  const gate = page.locator('.ki-gate'); await gate.scrollIntoViewIfNeeded(); await page.waitForTimeout(600);
  expect(asked.length).toBe(0);
  await gate.locator('figure button').click(); await expect.poll(() => asked.length).toBeGreaterThan(0);
  await expect(gate.locator('figure button')).toBeHidden(); expect(await gate.locator('video').evaluate(v => v.controls && !v.muted)).toBe(true);
  await expect(gate.locator('.hs-btn')).toBeVisible();
});
