const { test, expect } = require('@playwright/test');
const NAMES = ['Sadick', 'Charles', 'Dorene', 'Abel', 'Baraka'];

for (const l of ['', 'es/']) test(`the team is named in order, with the founder last, and every link lands ${l}`, async ({ page }) => {
  const bad = []; page.on('pageerror', e => bad.push(e.message));
  page.on('response', r => { if (r.status() >= 400 && r.url().includes('127.0.0.1')) bad.push(r.url()); });
  for (const width of [340, 768, 1280, 1920]) {
    await page.setViewportSize({ width, height: 850 }); await page.goto(`/${l}family.html`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), String(width)).toBeLessThanOrEqual(0);
  }
  await expect(page.locator('.tm-names b')).toHaveText(NAMES);
  await expect(page.locator('.tm-say h2')).toHaveText(NAMES);
  for (const n of NAMES) await expect(page.locator(await page.locator('.tm-names a', { hasText: n + ' ' }).first().getAttribute('href'))).toContainText(n);
  expect(bad).toEqual([]);
});

test('the people follow the places you choose, and so does the message', async ({ page }) => {
  await page.goto('/family.html');
  const seen = () => page.locator('.tm-with li:visible b').allTextContents();
  const pick = v => page.locator('.tm-pick label', { has: page.locator(`input[value=${v}]`) }).click();
  expect(await seen()).toEqual(['Sadick', 'Charles', 'Abel', 'Baraka']);
  for (const v of ['mountain', 'rift']) await pick(v);
  expect(await seen()).toEqual(['Baraka']);
  await pick('maasai');
  expect(await seen()).toEqual(['Dorene', 'Baraka']);
  await page.click('.tm-pick .hs-btn');
  await expect(page.locator('#tkMsg')).toHaveValue(/Maasai country/);
});
