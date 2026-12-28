const { test, expect } = require('@playwright/test');

test('every animal is there once, says where it lives, and says where it was photographed', async ({ page }) => {
  const bad = []; page.on('pageerror', e => bad.push(e.message));
  await page.goto('/animals.html');
  const { animals } = await (await page.request.get('/data/animals.json')).json();
  await expect(page.locator('.an-one')).toHaveCount(animals.length);
  for (const a of animals) {
    const one = page.locator('#' + a.id); await expect(one.locator('.an-where a')).toHaveCount(a.places.length);
    expect((await page.request.head('/' + a.large[0])).ok(), a.id).toBe(true); expect((await page.request.head('/' + a.small[0])).ok(), a.id).toBe(true);
    if (a.taken) await expect(one.locator('small')).toContainText(a.taken);
  }
  // every picture really opens
  for (const i of await page.locator('.an-one img').all()) { await i.scrollIntoViewIfNeeded(); await expect.poll(() => i.evaluate(e => e.complete && e.naturalWidth > 0)).toBe(true); }
  // no row is left with a single picture
  for (const wall of await page.locator('.an-wall').all()) expect(await wall.locator('li').count() % 3).toBe(0);
  for (const width of [340, 768, 1440, 2200]) { await page.setViewportSize({ width, height: 900 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), String(width)).toBeLessThanOrEqual(0); }
  expect(bad).toEqual([]);
});

test('ring a few, read where to go, and the letter is started', async ({ page }) => {
  await page.goto('/animals.html'); const say = page.locator('.an-say'); await expect(say).toBeHidden();
  await page.locator('#hyena img').click({ force: true }); await expect(say).toContainText('Spotted hyena. For this we would go to Ngorongoro.');
  await page.locator('#serval input').check({ force: true }); await expect(say).toContainText('we would go to Ngorongoro.');
  await page.locator('#wild-dog input').check({ force: true }); await expect(say).toContainText('Ngorongoro and Ruaha'); await expect(say).toContainText('small plane');
  await say.locator('a').click(); await expect(page.locator('#tkMsg')).toHaveValue(/spotted hyena, African wild dog and serval|spotted hyena, serval and African wild dog/);
});

test('in Spanish the sentence is Spanish', async ({ page }) => {
  await page.goto('/es/animals.html'); await page.locator('#hyena input').check({ force: true });
  await expect(page.locator('.an-say')).toContainText('Para esto iríamos al Ngorongoro.');
});

test('each place shows who lives there', async ({ page }) => {
  for (const p of ['serengeti', 'ngorongoro', 'manyara', 'zanzibar', 'ruaha']) { await page.goto(`/${p}.html`); expect(await page.locator('.an-here li').count(), p).toBeGreaterThan(2); }
  await page.setViewportSize({ width: 390, height: 844 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
