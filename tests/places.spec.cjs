const { test, expect } = require('@playwright/test');
const PLACES = ['kilimanjaro', 'great-rift', 'serengeti', 'ngorongoro', 'tarangire', 'manyara', 'arusha', 'ruaha', 'nyerere', 'mahale', 'zanzibar', 'stonetown'];

for (const [width, height] of [[360, 640], [390, 844], [768, 1024], [1440, 900], [2560, 1080]]) {
  test(`every place opens with its whole name at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    for (const p of PLACES) {
      await page.goto(`/${p}.html`, { waitUntil: 'domcontentloaded' });
      await page.evaluate(() => document.fonts.ready);
      const g = await page.evaluate(() => {
        const b = q => { const r = document.createRange(); r.selectNodeContents(document.querySelector(q)); const x = r.getBoundingClientRect(); return { l: x.left, r: x.right, t: x.top, b: x.bottom, w: x.width }; };
        return { name: b('.pl-name'), line: b('.pl-line'), lede: b('.pl-lede'), hero: document.querySelector('.pl').getBoundingClientRect().bottom };
      });
      expect(g.name.l, p).toBeGreaterThanOrEqual(-6);
      expect(g.name.r, p).toBeLessThanOrEqual(width + 2);
      expect(g.line.b, `${p} line`).toBeLessThanOrEqual(g.hero);
      expect(g.line.r, `${p} line`).toBeLessThanOrEqual(width);
      expect(g.lede.w, `${p} text is never squeezed`).toBeGreaterThan(Math.min(300, width * .7));
    }
  });
}

test('no block of text is cut off or squeezed on phones', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const p of [...PLACES, 'tanzania', 'parks', 'journeys', 'society-and-culture', 'how', 'family', 'companions', 'why', 'partners']) {
    await page.goto(`/${p}.html`, { waitUntil: 'domcontentloaded' });
    const bad = await page.evaluate(() => [...document.querySelectorAll('main :is(h1,h2,h3,p)')].filter(e => {
      if (!e.offsetHeight || e.textContent.trim().length < 40 || getComputedStyle(e).visibility === 'hidden') return false;
      for (let a = e; a; a = a.parentElement) if (['auto', 'scroll'].includes(getComputedStyle(a).overflowX)) return false;
      const r = e.getBoundingClientRect();
      return r.width < 105 || r.right > innerWidth + 2;
    }).map(e => e.textContent.trim().slice(0, 40)));
    expect(bad, p).toEqual([]);
  }
});
