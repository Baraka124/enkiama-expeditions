const { test, expect } = require('@playwright/test');
const PAGES = ['great-rift.html', 'society-and-culture.html', 'es/partners.html'];
test('photographs stand in one row, whole, at one height; on a phone they slide', async ({ page }) => {
  for (const p of PAGES) for (const [width, height] of [[1366, 800], [2200, 1100], [390, 844]]) {
    await page.setViewportSize({ width, height }); await page.goto('/' + p); await page.locator('.ph3').scrollIntoViewIfNeeded();
    const b = await page.locator('.ph3 img').evaluateAll(I => I.map(i => { const r = i.getBoundingClientRect(); return { h: r.height, r: r.width / r.height, want: i.width && +i.getAttribute('width') / +i.getAttribute('height') }; }));
    expect(b).toHaveLength(3); for (const x of b) expect(Math.abs(x.r - x.want)).toBeLessThan(.02);
    if (width > 860) { expect(Math.max(...b.map(x => x.h)) - Math.min(...b.map(x => x.h))).toBeLessThan(8); expect(b[0].h).toBeLessThan(height * .8); }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  }
});
