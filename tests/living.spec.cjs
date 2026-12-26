const { test, expect } = require('@playwright/test');
const set = (page, v) => page.locator('.lv input').evaluate((e, x) => { e.value = x; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);

test('the last night runs from evening to morning, one moment at a time', async ({ page }) => {
  const bad = []; page.on('pageerror', e => bad.push(e.message));
  await page.goto('/kilimanjaro-nights.html'); await page.locator('.lv').scrollIntoViewIfNeeded();
  for (const [v, clock, words] of [[0, '23:00', 'About 11'], [60, '00:00', 'midnight'], [410, '05:50', 'edge of the crater'], [540, '08:00', 'all the way down']]) {
    await set(page, v);
    await expect(page.locator('.lv-clock')).toHaveText(clock);
    await expect(page.locator('.lv-list li:visible')).toHaveCount(1);
    await expect(page.locator('.lv-list li:visible')).toContainText(words);
  }
  expect(bad).toEqual([]);
});

test('the crater wall says what the wind is doing', async ({ page }) => {
  await page.goto('/ngorongoro.html'); await page.locator('.lv').scrollIntoViewIfNeeded();
  for (const [v, h] of [[0, 'Dry wind.'], [40, 'An ordinary morning.'], [100, 'Wet wind.']]) { await set(page, v); await expect(page.locator('.lv-list li:visible h3')).toHaveText(h); }
});

test('without WebGL the photograph stays, and picture and hand share one screen', async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = (o => function (k, ...a) { return /webgl/.test(k) ? null : o.call(this, k, ...a); })(HTMLCanvasElement.prototype.getContext); });
  for (const [width, height] of [[360, 740], [768, 1024], [1366, 768], [1920, 1080]]) for (const p of ['kilimanjaro-nights', 'ngorongoro']) {
    await page.setViewportSize({ width, height }); await page.goto(`/${p}.html`); await page.locator('.lv').scrollIntoViewIfNeeded();
    await expect(page.locator('.lv canvas')).toBeHidden();
    await expect.poll(() => page.locator('.lv img').evaluate(i => i.naturalWidth)).toBeGreaterThan(0);
    const b = await page.locator('.lv').evaluate(e => e.querySelector('input').getBoundingClientRect().bottom - e.getBoundingClientRect().top);
    expect(b, p + width).toBeLessThan(height * .85);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), p + width).toBeLessThanOrEqual(0);
  }
});
