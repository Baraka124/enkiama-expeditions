const { test, expect } = require('@playwright/test');

/* The morning in the crater, and the herd: two landscapes you move through. */
test.describe.configure({ mode: 'serial' });
async function open(page, url) {
  const bad = []; page.on('pageerror', e => { if (!/ViewTransition|Transition was/.test(e.message)) bad.push(e.message); });
  await page.emulateMedia({ reducedMotion: 'reduce' }); await page.goto(url); await page.waitForFunction(() => document.querySelector('.sn').dataset.ready || document.querySelector('.sn-still'), null, { timeout: 90000 }); return bad;
}
async function at(page, long, p) { await page.evaluate(([long, p]) => { const i = Math.floor(p); scrollTo({ top: (long.slice(0, i).reduce((a, b) => a + b, 0) + (p - i) * long[i]) * innerHeight, behavior: 'instant' }); }, [long, p]); await expect.poll(() => page.evaluate(() => EnkDay.now().cur), { timeout: 30000 }).toBeCloseTo(p, 1); }
const CR = [1.5, 1.6, 1.9, 1.8, 1.9, 1.9, 1.9, 1.9, 2.4], HD = [1.5, 1.6, 2, 2, 1.9, 1.9, 1.9, 2, 2.4];
const light = page => page.evaluate(() => { const c = document.querySelector('.sn canvas'), g = c.getContext('webgl2'); return [c.width > 100, g.getError()]; });

test('crater: the real road down, the hour, the height and the cold of the day you choose', async ({ page }) => {
  test.setTimeout(150000); const bad = await open(page, '/crater-morning.html?day=2027-07-14');
  await expect(page.locator('.sn-date')).toHaveValue('2027-07-14'); await expect(page.locator('.sn-moon')).toContainText('In July, about 9 mornings in ten start in wet air'); await expect(page.locator('.cr-cloud')).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => { const c = EnkCrater; return [c.rises(), c.line()]; })).toEqual([expect.closeTo(6.74, 1), expect.any(Number)]);
  const line = await page.evaluate(() => EnkCrater.line()), rise = await page.evaluate(() => EnkCrater.rises()); expect(line).toBeGreaterThan(rise); expect(line).toBeLessThan(rise + 1);
  await at(page, CR, 2.4); await expect(page.locator('.sn-words.on h2')).toHaveText('Down, and it opens.'); await expect(page.locator('.sn-hud p').nth(1)).toHaveText(/^1,[89]\d\d m$/); await expect(page.locator('.sn-hud p').nth(2)).toHaveText(/^\d+° is usual now$/);
  await at(page, CR, 8.6); await expect(page.locator('.sn-hud p').nth(1)).toHaveText(/^2,[12]\d\d m$/); await expect(page.locator('.sn-words [data-talk]')).toHaveAttribute('data-talk-topic', /around 14 July 2027/);
  expect(await light(page)).toEqual([true, 0]); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0); expect(bad).toEqual([]);
});
test('herd: the counter does its sum, in Spanish too', async ({ page }) => {
  test.setTimeout(150000); const bad = await open(page, '/es/the-herd.html'); await expect(page.locator('.sn h1')).toHaveText('Dentro de la manada.');
  await at(page, HD, 3.3); await expect(page.locator('.sn-hud p').nth(0)).toHaveText('08:12'); await expect(page.locator('.sn-hud p').nth(1)).toHaveText('5.940'); await expect(page.locator('.sn-hud p').nth(2)).toHaveText('de 1.300.000');
  expect(await light(page)).toEqual([true, 0]); expect(bad).toEqual([]);
});
test('without 3D both are told in photographs, and say why', async ({ page }) => {
  for (const [u, n] of [['/crater-morning.html?still', 9], ['/es/the-herd.html?still', 9]]) {
    const bad = await open(page, u); await expect(page.locator('.sn-no3d')).toBeVisible(); await expect(page.locator('.sn-pict')).toHaveCount(n); await expect(page.locator('.sn-hud')).toBeHidden();
    expect(await page.evaluate(() => Promise.all([...document.querySelectorAll('.sn-pict')].map(i => { i.loading = 'eager'; return i.decode().then(() => 1, () => i.src); })))).toEqual(Array(n).fill(1)); expect(bad).toEqual([]);
  }
});
