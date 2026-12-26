const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const J = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/journeys.json'), 'utf8')).journeys;

test('every journey is whole: real stops, real pictures, no prices', () => {
  for (const j of J) {
    expect(JSON.stringify(j)).not.toMatch(/[$€£]|undefined/);
    for (const p of [j.hero, ...j.chapters.flatMap(c => c.photos)]) expect(fs.existsSync(path.join(ROOT, p.src)), p.src).toBe(true);
    for (const c of j.chapters) expect(c.stop === null || !!j.stops[c.stop], c.place).toBe(true);
  }
});

for (const [w, h] of [[1280, 760], [390, 780]]) test(`the car drives as you read, at ${w}px`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: h });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  for (const j of J) {
    await page.goto('/trip.html?slug=' + j.slug);
    await expect(page.locator('.tr-ch')).toHaveCount(j.chapters.length);
    await expect(page.locator('.tm-pin.here')).toHaveCount(1);
    await page.locator('.tr-route a').nth(2).click();
    await expect(page.locator('.tm-pin.here .tm-label')).toHaveText(j.stops[j.chapters[2].stop].name);
    await page.locator('#relatedWrap').scrollIntoViewIfNeeded();
    await expect(page.locator('.tm-pin.in')).toHaveCount(j.stops.length);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

for (const [w, h, es] of [[1280, 760, false], [390, 780, true]]) test(`three roads on one map, at ${w}px${es ? ', in Spanish' : ''}`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: h });
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto((es ? '/es' : '') + '/stories.html');
  for (const [i, j] of J.entries()) {
    await page.locator('[data-road]').nth(i).evaluate(d => d.scrollIntoView({ block: innerWidth > 860 ? 'start' : 'center' }));
    await expect(page.locator('.st-ghost').nth(i)).toHaveClass(/on/);
    await expect(page.locator('.tm-pin')).toHaveCount(j.stops.length);
  }
  await page.locator('.st-go').last().click();
  await expect(page).toHaveURL(new RegExp((es ? '/es' : '') + '/trip\\.html\\?slug=' + J[2].slug));
  await expect(page.locator('#tripTitle')).toHaveText(es ? 'Tres viajeros que querían un poco de todo' : J[2].title);
  if (es) {
    await expect(page.locator('#tripChapters')).not.toContainText(/ the | and /);
    expect(await page.locator('.mn-rest .lang').evaluate(a => a.href)).toMatch(new RegExp('/trip\\.html\\?slug=' + J[2].slug));
    expect(await page.locator('.tr-ch img').evaluateAll(L => L.every(i => new URL(i.src).pathname.startsWith('/assets/')))).toBe(true);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});
