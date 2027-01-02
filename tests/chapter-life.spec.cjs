const { test, expect } = require('@playwright/test');
const PAGES = { arusha: 0, 'great-rift': 1, mahale: 3, manyara: 3, ngorongoro: 1, nyerere: 1, ruaha: 1, stonetown: 2, tarangire: 1, zanzibar: 0 };
const far = (page, a) => page.evaluate(sel => [...document.querySelectorAll('.cp-cut svg > g')].map(g => g.getAttribute('transform')), a);
for (const [name, i] of Object.entries(PAGES)) test(`the drawing of ${name} waits for the reader, lives by itself and answers`, async ({ page }) => {
  const bad = []; page.on('pageerror', e => { if (!/ViewTransition|transition was/i.test(e.message)) bad.push(e.message); }); await page.setViewportSize({ width: 1440, height: 860 }); await page.goto(`/${name}.html`);
  const seen = () => page.evaluate(() => [...document.querySelectorAll('.cp-cut svg > g')].filter(g => +g.style.opacity > .5).length);
  await page.waitForTimeout(3500); expect(await seen()).toBe(0);                                     // nothing is spent before anybody is there
  await page.evaluate(() => document.querySelector('.cp-cut').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect.poll(seen, { timeout: 15000 }).toBe(await page.locator('.cp-cut svg > g').count());       // all of it arrives, without another scroll
  const a = await far(page); await page.waitForTimeout(900); const b = await far(page); expect(a.filter((x, k) => x !== b[k]).length).toBeGreaterThan(5);
  await page.locator('.cp-four li').nth(i).hover(); await expect(page.locator('.cp-four li.on')).toHaveCount(1); await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('.cp-cut svg > g')].filter(g => +g.style.opacity < .4).length)).toBeGreaterThan(2); expect(await seen()).toBeGreaterThan(0);
  await page.mouse.move(700, 5); await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('.cp-cut svg > g')].filter(g => +g.style.opacity < .4).length)).toBe(0);
  await page.locator('.cp-hold').click(); await expect(page.locator('.cp-hold')).toHaveText('Play'); await page.mouse.move(700, 5); await page.waitForTimeout(1500); const c = await far(page); await page.waitForTimeout(600); expect(await far(page)).toEqual(c);
  expect(bad).toEqual([]);
});
test('on a phone the drawing stays in view and turns to the text being read', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/arusha.html'); await page.waitForTimeout(500); let before = 1;
  for (const i of [0, 1, 2, 3]) {
    await page.evaluate(i => { const l = document.querySelectorAll('.cp-four li')[i]; scrollTo({ top: l.getBoundingClientRect().top + scrollY - 380, behavior: 'instant' }); }, i);
    await expect(page.locator('.cp-four li').nth(i)).toHaveClass(/on/); await page.waitForTimeout(2600);
    const o = await page.evaluate(() => { const r = document.querySelector('.cp-cut').getBoundingClientRect(); return { top: r.top, x: new DOMMatrix(getComputedStyle(document.querySelector('.cp-cut svg')).transform).e, wide: document.documentElement.scrollWidth - innerWidth }; });
    if (i) expect(o.top).toBeLessThan(82); expect(o.top).toBeGreaterThanOrEqual(0); expect(o.x).toBeLessThan(before); before = o.x; expect(o.wide).toBeLessThanOrEqual(0);
  }
});
test('with reduced motion the drawing is simply there', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/arusha.html'); await expect(page.locator('.cp-hold')).toHaveCount(0); await expect(page.locator('.cp-cut .car')).toBeAttached(); await expect(page.locator('.cp-live')).toHaveCount(0);
});
