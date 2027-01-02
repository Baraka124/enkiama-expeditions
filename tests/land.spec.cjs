const { test, expect } = require('@playwright/test');
const offline = page => page.route(u => !/127\.0\.0\.1|localhost/.test(u.hostname), r => r.abort());
/* One journey on the home page: the sentence, the land and the month say the same, and the drawing opens that very route. */
for (const [w, h] of [[1440, 800], [390, 760]]) test(`the land follows the sentence, and is the same route as the drawing, at ${w}`, async ({ page }) => {
  const bad = []; page.on('pageerror', e => /ViewTransition/.test(e.message) || bad.push(e.message)); await offline(page); await page.setViewportSize({ width: w, height: h }); await page.goto('/index.html');
  const all = () => page.locator('#ldView button b').evaluateAll(b => b.map(x => x.textContent));
  await expect(page.locator('#ldName')).toHaveText('Serengeti'); expect(await all()).toEqual(['Arusha', 'Tarangire', 'Ngorongoro', 'Serengeti', 'Stone Town', 'Zanzibar']);
  await page.selectOption('#hkPull', '2'); await expect(page.locator('#ldPull')).toHaveValue('2'); expect((await all())[0]).toBe('Kilimanjaro');
  await page.selectOption('#ldMonth', '2'); await expect(page.locator('#hkMonth')).toHaveValue('2'); await expect(page.locator('#seasonMonth')).toHaveText('February');
  await page.locator('.yr-months button').nth(7).click(); await expect(page.locator('#ldMonth')).toHaveValue('8'); await expect(page.locator('#ldOpen')).toHaveAttribute('href', 'your-journey.html#1228100'); await expect(page.locator('#seasonDraw')).toHaveAttribute('href', 'your-journey.html#1228100');
  await expect(page.locator('#ldWhy')).toContainText('August');
  while (await page.locator('#ldPrev').isEnabled()) await page.click('#ldPrev'); await expect(page.locator('#ldMove')).toHaveText('The journey begins here.');
  const seen = [await page.locator('#ldName').innerText()]; while (await page.locator('#ldNext').isEnabled()) { await page.click('#ldNext'); seen.push(await page.locator('#ldName').innerText()); }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.click('#ldOpen'); await expect(page).toHaveURL(/your-journey\.html#1228100$/); await expect.poll(() => page.locator('#yjLine button').allInnerTexts()).toEqual(seen); expect(bad).toEqual([]);
});
test('every photograph fills its piece of land, and every name has room', async ({ page }) => {
  await offline(page); await page.goto('/index.html');
  for (const [w, h] of [[1901, 830], [1100, 700], [390, 760]]) { await page.setViewportSize({ width: w, height: h }); for (const [p, t] of [['1', '2'], ['2', '2'], ['0', '2'], ['3', '1'], ['1', '0']]) {
    await page.selectOption('#hkPull', p); await page.selectOption('#hkTime', t); const high = page.locator('#ldView button', { hasText: 'Ngorongoro' }); if (await high.count()) await high.evaluate(b => b.click()); await page.waitForTimeout(760);
    const r = await page.evaluate(() => { const v = document.querySelector('#ldView'), l = v.querySelector('.ld-line'), L = l.getTotalLength(), out = [];
      const im = [...v.querySelectorAll('image')].map(i => ['x', 'y', 'width', 'height'].map(k => +i.getAttribute(k)));
      for (let i = 0; i <= 200; i++) { const q = l.getPointAtLength(L * i / 200); if (q.x < 1 || q.x > v.clientWidth - 1) continue; if (!im.some(b => q.x >= b[0] - 1 && q.x <= b[0] + b[2] + 1 && q.y >= b[1] - 2 && v.clientHeight <= b[1] + b[3] + 2)) out.push('hole at ' + q.x.toFixed(0)); }
      const n = [...v.querySelectorAll('button span')].filter(e => e.offsetWidth).map(e => { const g = document.createRange(); g.selectNodeContents(e.firstChild); return g.getBoundingClientRect(); });
      const say = document.querySelector('.ld-head').getBoundingClientRect().bottom; if (n.some(a => a.top < say - 2 && a.left < innerWidth && a.right > document.querySelector('.ld-say').getBoundingClientRect().left)) out.push('a name meets the sentence');
      n.forEach((a, i) => n.slice(i + 1).forEach(b => { if (a.right > b.left + 1 && a.left < b.right && a.bottom > b.top && a.top < b.bottom) out.push('names meet'); })); return out; });
    expect(r, `${w} ${p}${t}`).toEqual([]); } }
});
test('the land speaks Spanish', async ({ page }) => {
  await offline(page); await page.goto('/es/index.html'); await expect(page.locator('.ld-say')).toHaveText(/Venimos por.*Tenemos.*en/s); await expect(page.locator('#ldWhen')).toHaveText('Días 6 a 9, cuatro noches');
  while (await page.locator('#ldNext').isEnabled()) { await page.click('#ldNext'); expect(await page.locator('.ld-foot').innerText()).not.toMatch(/\b(the|nights?|days?|road|and|with)\b/i); }
});
