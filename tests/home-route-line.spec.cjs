const { test, expect } = require('@playwright/test');

for (const width of [390, 1440]) {
  test(`route line: every stop is reachable and updates the story at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/index.html', { waitUntil: 'domcontentloaded' });
    const stops = page.locator('.rl-stop');
    await expect(stops).toHaveCount(6);
    for (let i = 0; i < 6; i++) {
      await stops.nth(i).click();
      await expect(stops.nth(i)).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.rl-notes li:visible')).toHaveCount(1);
      await expect(page.locator('.rl-photos img.on')).toHaveCount(1);
      const box = await stops.nth(i).boundingBox();
      expect(box.width).toBeGreaterThanOrEqual(44);
    }
    await page.keyboard.press('ArrowLeft');
    await expect(stops.nth(4)).toBeFocused();
  });
}

test('light chapters keep a light ground on phones', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/index.html', { waitUntil: 'domcontentloaded' });
  for (const sel of ['.lp-proof', '.lp-stays', '.lp-people']) {
    const rgb = await page.locator(sel).evaluate(el => getComputedStyle(el).backgroundColor.match(/[\d.]+/g).map(Number));
    expect(rgb.length === 3 || rgb[3] === 1, `${sel} must have a solid ground`).toBe(true);
    expect(Math.min(...rgb.slice(0, 3)), `${sel} carries dark text`).toBeGreaterThan(180);
  }
});
