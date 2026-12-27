const { test, expect } = require('@playwright/test');

const month = (page, v) => page.evaluate(v => { const r = document.getElementById('wgMonth'); r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); }, v);
const names = page => page.locator('.wg-answer h3').allTextContents();
const wish = (page, v) => page.locator('.wg-wish label', { has: page.locator(`input[value=${v}]`) }).click();

for (const l of ['', 'es/']) for (const width of [340, 768, 1280, 1920]) test(`where to go: the map and the answer fit ${l}${width}`, async ({ page }) => {
  const bad = []; page.on('pageerror', e => bad.push(e.message));
  page.on('response', r => { if (r.status() >= 400 && r.url().includes('127.0.0.1')) bad.push(r.url()); });
  await page.setViewportSize({ width, height: 850 }); await page.goto(`/${l}tanzania.html`);
  for (let m = 1; m <= 12; m++) { await month(page, m); await expect(page.locator('.wg-answer li')).toHaveCount(3); }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(bad).toEqual([]);
});

test('where to go: month and wishes decide, and the letter carries both', async ({ page }) => {
  await page.goto('/tanzania.html');
  await month(page, 10); await wish(page, 'elephants');
  expect((await names(page)).sort()).toEqual(['Nyerere', 'Ruaha', 'Tarangire']);
  await wish(page, 'elephants'); await wish(page, 'chimps'); expect(await names(page)).toEqual(['Mahale']);
  await month(page, 4); await expect(page.locator('.wg-n')).toHaveText('Not our first choice this month');
  await wish(page, 'chimps'); await wish(page, 'herds'); await month(page, 8);
  await expect(page.locator('.wg-answer li').first()).toContainText('north');
  await month(page, 2); await expect(page.locator('.wg-answer li').first()).toContainText('south');
  await page.locator('.wg-pin').nth(7).focus(); await page.keyboard.press('Enter');
  expect((await names(page))[0]).toBe('Ruaha');
  await page.click('#wgAsk'); await expect(page.locator('#tkMsg')).toHaveValue(/February, for the great herds.*Ruaha/);
});

test('the old park page leads to the new one', async ({ page }) => {
  await page.goto('/parks.html'); await page.waitForURL(/tanzania\.html/);
});

for (const l of ['', 'es/']) test(`who looks after you: one answer at a time ${l}`, async ({ page }) => {
  await page.goto(`/${l}care.html`);
  await expect(page.locator('[data-cr]:visible')).toHaveCount(1);
  const all = page.locator('.cr-pick label');
  for (let i = 0; i < await all.count(); i++) { await all.nth(i).click(); await expect(page.locator('[data-cr]:visible h3')).toContainText((await all.nth(i).innerText()).trim()); }
});

test('before you leave: what is done stays done', async ({ page }) => {
  await page.goto('/practical.html'); await page.locator('.pr-list input').first().check(); await page.locator('.pr-list input').nth(4).check();
  await page.reload(); await expect(page.locator('#prCount')).toHaveText('2 are done, 4 to go.'); await expect(page.locator('.pr-list input').nth(4)).toBeChecked();
});

test('eight scenes, each with its place', async ({ page }) => {
  await page.goto('/experience-view.html'); await expect(page.locator('.sc8 h2')).toHaveCount(8); await expect(page.locator('.sc8 a')).toHaveCount(8);
});
