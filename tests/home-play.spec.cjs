const { test, expect } = require('@playwright/test');
const top = (page, q, o = 0) => page.evaluate(([q, o]) => scrollTo({ top: document.querySelector(q).getBoundingClientRect().top + scrollY + o, behavior: 'instant' }), [q, o]);

test('taking the sun moves the day', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/index.html');
  await page.evaluate(() => { const d = document.getElementById('day'); scrollTo({ top: d.getBoundingClientRect().top + scrollY + (d.offsetHeight - innerHeight) / 3, behavior: 'instant' }); });
  await expect(page.locator('.dy-m.on time')).toHaveText('09:10');
  await page.waitForTimeout(500);
  const s = await page.locator('.dy-sun').boundingBox();
  await page.mouse.move(s.x + s.width / 2, s.y + s.height / 2); await page.mouse.down();
  await page.mouse.move(1300, 300, { steps: 10 });
  await expect(page.locator('.dy-clock')).toHaveText('18:34');
  await page.mouse.move(20, 300, { steps: 10 });
  await expect(page.locator('.dy-clock')).toHaveText('06:26');
  await page.mouse.up();
});

test('the route reads the true height under the pointer', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/index.html');
  await top(page, '.rl-stage', -60);
  for (const [at, low, high] of [[.09, 5800, 5900], [.255, 1330, 1470], [.552, 560, 680], [.76, 1420, 1600]]) {
    await page.mouse.move(1440 * at, 300);
    const m = +(await page.locator('.rl-here span').textContent()).replace(/\D/g, '');
    expect(m).toBeGreaterThanOrEqual(low); expect(m).toBeLessThanOrEqual(high);
  }
});

test('the five worlds can be jumped between', async ({ page }) => {
  await page.goto('/index.html');
  await top(page, '.wd-stack');
  await page.locator('.wd-nav a').nth(3).click();
  await expect(page.locator('.wd-nav [aria-current]')).toHaveText('Culture');
});
