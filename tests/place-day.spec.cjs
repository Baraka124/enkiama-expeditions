const { test, expect } = require('@playwright/test');
const DAYS = ['serengeti', 'ngorongoro', 'tarangire', 'kilimanjaro-park', 'zanzibar'];
const open = async (page, p) => { await page.goto(`/${p}.html`); await page.waitForFunction(() => window.EnkiamaPlaceDay); };

test('every day: the clock says sunrise when the sun is on the horizon', async ({ page }) => {
  for (const p of DAYS) {
    await open(page, p);
    const h = await page.evaluate(() => { const d = document.querySelector('.pd').dataset; return [EnkiamaPlaceDay.height(+d.rise), EnkiamaPlaceDay.height(+d.set)]; });
    h.forEach(x => expect(Math.abs(x + .83), p).toBeLessThan(.3));
  }
});

test('the slider, the hours and the words agree', async ({ page }) => {
  await open(page, 'serengeti');
  const day = page.locator('.pd');
  await day.scrollIntoViewIfNeeded();
  await day.locator('.pd-times button', { hasText: '10:20' }).click();
  await expect(day.locator('.pd-clock')).toHaveText('10:20');
  await expect(day.locator('.pd-m.on h3')).toHaveText('Breakfast on the bonnet.');
  const range = day.locator('input[type=range]');
  await range.focus();
  await page.keyboard.press('End');
  await expect(range).toHaveAttribute('aria-valuetext', /^20:40\. Dinner/);
});

test('Nungwi: low water at ten, high water after four, as written', async ({ page }) => {
  await open(page, 'zanzibar');
  const t = await page.evaluate(() => { let lo = 0, hi = 0; for (let m = 400; m < 1200; m += 5) { if (EnkiamaPlaceDay.tide(m) < EnkiamaPlaceDay.tide(lo || 400)) lo = m; if (EnkiamaPlaceDay.tide(m) > EnkiamaPlaceDay.tide(hi || 400)) hi = m; } return [lo, hi]; });
  expect(Math.abs(t[0] - 600)).toBeLessThan(20);
  expect(Math.abs(t[1] - 980)).toBeLessThan(20);
});

for (const [width, height] of [[360, 640], [390, 844], [1440, 900]]) {
  test(`the words of the day never touch the clock or the slider at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const p of DAYS) {
      await open(page, p);
      const bad = await page.evaluate(() => {
        const out = [], hand = document.querySelector('.pd-hand').getBoundingClientRect(), box = document.querySelector('.pd').getBoundingClientRect(), clock = document.querySelector('.pd-clock').getBoundingClientRect();
        EnkiamaPlaceDay.times.forEach(m => { EnkiamaPlaceDay.at(m); const r = document.querySelector('.pd-m.on>div').getBoundingClientRect(); if (r.bottom > hand.top + 1 || r.right > innerWidth || (innerWidth <= 860 && r.top < clock.bottom - 1)) out.push(m); });
        if (hand.bottom > box.bottom + 1) out.push('hand');
        return out;
      });
      expect(bad, p).toEqual([]);
    }
  });
}

test('without scripts the day is a plain list', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto('http://127.0.0.1:4173/tarangire.html');
  await expect(page.locator('.pd-m')).toHaveCount(7);
  await expect(page.locator('.pd-m').nth(2)).toContainText('With elephants');
});
