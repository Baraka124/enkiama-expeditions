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
