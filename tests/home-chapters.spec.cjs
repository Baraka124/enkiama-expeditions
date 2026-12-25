const { test, expect } = require('@playwright/test');

const at = (page, k) => page.evaluate(k => {
  const d = document.getElementById('day'), s = d.querySelector('.dy-stage');
  scrollTo({ top: d.getBoundingClientRect().top + scrollY + (d.offsetHeight - s.offsetHeight) * k / 6, behavior: 'instant' });
}, k);

for (const [width, height] of [[360, 640], [390, 844], [820, 1180], [1366, 768], [1920, 1080]]) {
  test(`one day: every hour pins, reads and fits at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/index.html');
    const times = await page.locator('.dy-m time').allTextContents();
    expect(times).toEqual(['05:30', '06:26', '09:10', '12:30', '16:20', '18:34', '20:30']);
    for (let k = 0; k < 7; k++) {
      await at(page, k);
      await expect(page.locator('.dy-m.on time')).toHaveText(times[k]);
      await expect.poll(() => page.locator('.dy-clock').textContent()).toBe(times[k]);
      const g = await page.evaluate(() => {
        const r = q => { const b = document.querySelector(q).getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom }; };
        return { stage: r('.dy-stage'), clock: r('.dy-clock'), text: r('.dy-m.on > div'), ground: r('.dy-ground') };
      });
      expect(Math.abs(g.stage.t), 'the scene stays pinned').toBeLessThanOrEqual(1);
      expect(g.text.b, `hour ${k} fits the screen`).toBeLessThanOrEqual(height);
      expect(g.text.t, 'words stay on the ground, not the sky').toBeGreaterThanOrEqual(g.ground.t);
      const apart = g.clock.r <= g.text.l || g.clock.b <= g.text.t + 1;
      expect(apart, 'clock and words never collide').toBe(true);
    }
  });
}

test('one day: the sun is up between its real hours only', async ({ page }) => {
  await page.goto('/index.html');
  const seen = [];
  for (const k of [0, 3, 6]) { await at(page, k); await page.waitForTimeout(600); seen.push(await page.evaluate(() => [+document.querySelector('.dy-sun').style.opacity, Math.round(+document.querySelector('.dy-stars').style.opacity)])); }
  expect(seen).toEqual([[0, 1], [1, 0], [0, 1]]);
});

test('one day: with reduced motion it is a plain, complete list', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/index.html');
  for (const li of await page.locator('.dy-m').all()) await expect(li).toBeVisible();
  await expect(page.locator('.dy-clock')).toBeHidden();
});

test('the year: each month speaks and opens a journey in that month', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/index.html');
  const buttons = page.locator('.yr-months button'), said = new Set();
  await expect(buttons).toHaveCount(12);
  for (let m = 0; m < 12; m++) {
    await buttons.nth(m).click();
    await expect(buttons.nth(m)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#seasonDraw')).toHaveAttribute('href', 'your-journey.html#132' + (m + 1).toString(16) + '100');
    said.add(await page.locator('#seasonNow').textContent());
    const fits = await page.locator('.yr-month').evaluate(el => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().right <= innerWidth; });
    expect(fits).toBe(true);
  }
  expect(said.size).toBe(12);
  await page.locator('#seasonDraw').click();
  await expect(page).toHaveTitle(/December/);
});

test('menu still locks the page behind it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/index.html');
  await page.locator('#ehTrigger').click();
  expect(await page.evaluate(() => getComputedStyle(document.body).overflowY)).toBe('hidden');
});
