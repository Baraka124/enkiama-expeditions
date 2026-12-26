const { test, expect } = require('@playwright/test');

test('the album shows every photograph once, never larger than it is, with its credit', async ({ page }) => {
  const bad = []; page.on('pageerror', e => bad.push(e.message));
  await page.goto('/album.html');
  const { photos } = await (await page.request.get('/data/album.json')).json();
  const { photos: rights } = await (await page.request.get('/data/photos.json')).json();
  await expect(page.locator('.al-wall li')).toHaveCount(photos.length);
  for (const p of photos) { const big = p.f || `assets/images/album/${p.id}.webp`; expect(rights[big], big).toBeTruthy(); expect((await page.request.head('/' + big)).ok(), big).toBe(true); expect((await page.request.head('/' + p.s)).ok(), p.s).toBe(true); expect((await page.request.head(`/${p.page}.html`)).ok(), p.page).toBe(true); }
  for (const width of [340, 768, 1440, 2200]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), String(width)).toBeLessThanOrEqual(0);
    expect(await page.evaluate(() => [...document.querySelectorAll('.al-wall li')].filter(l => l.getBoundingClientRect().width > parseFloat(getComputedStyle(l).getPropertyValue('--n')) + 1).length), String(width)).toBe(0);
  }
  expect(bad).toEqual([]);
});

test('choose a place, open one, walk through, ask to go there', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto('/album.html');
  await page.locator('.al-how label', { hasText: 'Kilimanjaro' }).click();
  expect(await page.locator('.al-wall li:visible').evaluateAll(L => L.every(l => l.dataset.g === 'kili') && L.length)).toBeGreaterThan(20);
  await page.locator('.al-light').click();
  const l = await page.locator('.al-wall:not(.al-wall--small) li:visible').evaluateAll(L => L.map(x => +x.dataset.light));
  expect(l).toEqual([...l].sort((a, b) => a - b));
  await page.locator('.al-wall li:visible a').first().click(); await expect(page.locator('.al-one')).toBeVisible();
  const a = await page.locator('.al-say').textContent(); await page.keyboard.press('ArrowRight'); await expect(page.locator('.al-say')).not.toHaveText(a);
  const b = await page.locator('.al-say').textContent(); await page.click('.al-ask');
  await expect(page.locator('.al-one')).toBeHidden(); await expect(page.locator('#tkMsg')).toHaveValue(new RegExp(b.slice(0, 12)));
});
