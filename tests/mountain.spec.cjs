const { test, expect } = require('@playwright/test');
const data = require('../data/kilimanjaro-nights.json'), routes = require('../data/kilimanjaro-routes.json').routes;

test('the nights agree with the route sheets', async ({ page }) => {
  expect(data.routes.map(r => r.slug).sort()).toEqual(routes.map(r => r.slug).sort());
  for (const r of data.routes) expect(r.nights.length + 1, r.slug).toBe(routes.find(x => x.slug === r.slug).recommended_days);
  await page.goto('/kilimanjaro-nights.html');
  expect(JSON.parse(await page.locator('#mtNights').textContent()).routes).toEqual(data.routes);
  // every route has at least one step larger than advised, as the page says, and the table counts the same as the drawing
  const counts = await page.evaluate(D => D.map(r => { EnkiamaNights.route(r.slug); return r.nights.slice(0, -1).filter((n, k) => EnkiamaNights.step(k).far).length; }), data.routes);
  expect(Math.min(...counts)).toBeGreaterThan(0);
  expect(await page.locator('.mt-seven li dl:last-child dd').allTextContents()).toEqual(counts.map(String));
});

for (const width of [390, 1024, 1440]) test(`the mountain pages hold together at ${width}px`, async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.setViewportSize({ width, height: 860 }); await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const p of ['nights', 'ready', 'park']) {
    await page.goto(`/kilimanjaro-${p}.html`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), p).toBeLessThanOrEqual(0);
    await expect(page.locator('.mt-way a[aria-current]')).toHaveCount(1);
  }
  expect(errors).toEqual([]);
});

test('a route in the address opens that route, and the slider walks it', async ({ page }) => {
  await page.goto('/kilimanjaro-nights.html?route=marangu');
  await expect(page.locator('.mt-big')).toHaveText('Mandara');
  await page.locator('.mt-hand input').press('ArrowRight');
  await expect(page.locator('.mt-big')).toHaveText('Horombo');
  await expect(page.locator('.mt-facts .far dd')).toHaveText('1,020 m');
  await expect(page.locator('.mt-whole')).toHaveAttribute('href', 'kilimanjaro-route.html?route=marangu');
});

test('the rain is the measured rain', async ({ page }) => {
  await page.goto('/kilimanjaro-park.html');
  expect(await page.evaluate(() => [1830, 2740, 3718, 4630].map(h => Math.round(EnkiamaBelts.rain(h))))).toEqual([2300, 1300, 525, 200]);
});

test('the bag is weighed', async ({ page }) => {
  await page.goto('/kilimanjaro-ready.html');
  const sum = await page.locator('.mb input:checked').evaluateAll(a => a.reduce((s, b) => s + +b.dataset.g, 900) / 1000);
  await expect(page.locator('.mb-kg')).toHaveText(sum.toFixed(1) + ' kg');
  await page.getByText('Hairdryer').click();
  await expect(page.locator('.mb-kg')).toHaveText((sum + .6).toFixed(1) + ' kg');
  await expect(page.locator('.mb-say')).toContainText('nowhere to plug it in');
});

test('the bird is silent until asked', async ({ page }) => {
  await page.goto('/notes.html');
  expect(await page.locator('.bd video').evaluate(v => v.paused && !v.autoplay)).toBe(true);
  await page.getByRole('button', { name: 'Slowly, to hear the notes' }).click();
  await expect.poll(() => page.locator('.bd video').evaluate(v => v.playbackRate)).toBe(0.4);
});
