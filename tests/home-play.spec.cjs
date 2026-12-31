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
  await page.goto('/how.html');
  await top(page, '.rl-stage', -60);
  for (const [at, low, high] of [[.09, 5800, 5900], [.255, 1330, 1470], [.552, 560, 680], [.76, 1420, 1600]]) {
    await page.mouse.move(1440 * at, 300);
    const m = +(await page.locator('.rl-here span').textContent()).replace(/\D/g, '');
    expect(m).toBeGreaterThanOrEqual(low); expect(m).toBeLessThanOrEqual(high);
  }
});

test('on a phone the five worlds slide, and can be jumped between', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/index.html'); await top(page, '.wd-nav');
  await expect(page.locator('.wd-open').first()).toBeHidden(); const h = await page.locator('.wd-stack').evaluate(e => e.offsetHeight / innerHeight); expect(h).toBeLessThan(1);
  await page.locator('.wd-nav a').nth(3).click(); await expect(page.locator('.wd-nav [aria-current]')).toHaveText('Culture');
  await expect.poll(() => page.locator('#world-culture').evaluate(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; })).toBe(true);
  for (const p of await page.locator('.wd').all()) expect(await p.evaluate(e => { const t = e.querySelector('.wd-text').getBoundingClientRect(), b = e.getBoundingClientRect(); return t.right <= b.right + 1 && t.top > b.top + 60 && e.querySelector('h3').scrollWidth <= e.offsetWidth; })).toBe(true);
});

test('on a computer one world is open, and a click or the keyboard opens another', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 800 }); await page.goto('/index.html'); await top(page, '.wd-stack', -60);
  await expect(page.locator('.wd.on')).toHaveCount(1); await expect(page.locator('#world-savannas .wd-text')).toBeVisible(); await expect(page.locator('#world-coast .wd-text')).toBeHidden();
  await page.locator('#world-coast .wd-open').click(); await expect(page.locator('#world-coast .wd-text')).toBeVisible(); await expect(page.locator('#world-savannas .wd-text')).toBeHidden();
  await page.locator('#world-rift .wd-open').focus(); await page.keyboard.press('Enter'); await expect(page.locator('#world-rift .wd-go a')).toBeFocused();
});

test('the home page does not tire anyone: at most seventeen screens on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/index.html'); await page.waitForTimeout(1500);
  for (let y = 0; y < 16000; y += 800) { await page.evaluate(y => scrollTo(0, y), y); await page.waitForTimeout(40); }
  expect(await page.evaluate(() => document.documentElement.scrollHeight / innerHeight)).toBeLessThan(17);
});
