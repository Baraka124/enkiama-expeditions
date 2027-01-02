const { test, expect } = require('@playwright/test');
/* Three pages that answer what people search before they choose a company. */
const PAGES = ['machame-or-lemosho', 'february-or-august', 'tanzania-with-children'];
test.describe('The questions people search', () => {
  test('each one is found: its own address, both languages, the sitemap and a link from the footer', async ({ request }) => {
    const map = await (await request.get('/sitemap.xml')).text();
    for (const p of PAGES) for (const es of ['', 'es/']) {
      const html = await (await request.get(`/${es}${p}.html`)).text();
      expect(html).toContain(`rel="canonical" href="https://enkiama.com/${es}${p}"`);
      expect(html).toContain(`hreflang="es" href="https://enkiama.com/es/${p}"`);
      expect(map).toContain(`<loc>https://enkiama.com/${es}${p}</loc>`);
      expect(html.match(/<h1/g).length).toBe(1);
      expect(html).not.toMatch(/\d\s?(€|euros|USD|dollars)/i);
      for (const q of PAGES) expect(html).toContain(`href="${q}.html"`);
    }
  });
  test('without scripts every answer is in the page', async ({ browser }) => {
    const c = await browser.newContext({ javaScriptEnabled: false }), q = await c.newPage();
    await q.goto('/es/machame-or-lemosho.html');
    await expect(q.locator('.tw-days li')).toHaveCount(7);
    for (const li of await q.locator('.tw-days li').all()) await expect(li).toBeVisible();
    await expect(q.locator('.tw-hand')).toBeHidden();
    await c.close();
  });
  test('the two climbs say what the measured days say', async ({ page, request }) => {
    const d = (await (await request.get('/data/kilimanjaro-days.json')).json()).routes, up = (r, n) => d[r].slice(0, n).reduce((a, x) => a + x[1], 0);
    await page.goto('/machame-or-lemosho.html');
    const row = (i) => page.locator('.aw-table tbody tr').nth(i).locator('td').allTextContents();
    const n = (x) => x.toLocaleString('en-GB') + ' m';
    expect(await row(1)).toEqual([n(up('lemosho', 2)), n(up('machame', 2))]);
    expect(await row(2)).toEqual([n(up('lemosho', 8)), n(up('machame', 7))]);
  });
  test('one hand moves both climbs, and the age changes what is possible', async ({ page }) => {
    await page.goto('/es/machame-or-lemosho.html');
    const hand = page.locator('.tw-hand'); await hand.fill('0');
    await expect(page.locator('.tw-days li.on')).toContainText('Moshi');
    await hand.fill('6'); await expect(page.locator('.tw-days li.on')).toContainText('5.895 m');
    await page.goto('/es/tanzania-with-children.html');
    const age = page.locator('#agAge'), top = page.locator('.ag li').nth(3);
    await age.fill('9'); await expect(top.locator('.ag-is')).toHaveText(/Todavía no/, { useInnerText: true });
    await age.fill('10'); await expect(top.locator('.ag-is')).toHaveText('Sí', { useInnerText: true });
  });
  for (const width of [360, 1901]) test(`nothing sticks out at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 830 });
    for (const p of PAGES) { await page.goto(`/es/${p}.html`); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0); }
  });
});

test('films: each address said at the end of a film leads to its page', async ({ page }) => {
  for (const [from, to] of [['night', '/summit-night.html'], ['noche', '/es/summit-night.html'], ['routes', '/machame-or-lemosho.html'], ['rutas', '/es/machame-or-lemosho.html'], ['august', '/february-or-august.html'], ['agosto', '/es/february-or-august.html']]) {
    await page.goto('/' + from + '.html', { waitUntil: 'commit' }); await page.waitForURL(u => u.pathname === to);
  }
});
