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

const set = (page, v) => page.evaluate(v => { const r = document.querySelector('.sm input[type=range]'); r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); }, v);

test('Kilimanjaro: the air is the published figure', async ({ page }) => {
  await page.goto('/kilimanjaro.html');
  await set(page, 5895);
  await expect(page.locator('.sm-big')).toHaveText('5,895 m');
  await expect(page.locator('.sm-facts')).toContainText('49%');
  await expect(page.locator('.sm-facts')).toContainText('81°C');
});

test('Zanzibar: the tide agrees with published tables', async ({ page }) => {
  await page.goto('/zanzibar.html');
  /* tide-forecast.com and tidetime.org, East Africa Time; heights above a table datum 2.05 m below average */
  const got = await page.evaluate(() => [['2026-12-25T01:33Z', 4.25], ['2026-12-25T08:00Z', .12], ['2026-12-31T06:34Z', 2.88], ['2027-01-10T14:52Z', 3.32], ['2027-01-20T05:43Z', .83]].map(([t, h]) => EnkiamaSim.level(Date.parse(t)) + 2.05 - h));
  got.forEach(d => expect(Math.abs(d)).toBeLessThan(.2));
});

test('Ngorongoro: sunrise is right and the shadow is geometry', async ({ page }) => {
  await page.goto('/ngorongoro.html');
  /* PyEphem: sun 1.84 degrees up at 06:40:14 EAT on 15 September 2027 over the crater */
  expect(await page.evaluate(() => EnkiamaSim.sun(Date.parse('2027-09-15T03:40:14Z'), -3.17, 35.58).alt)).toBeCloseTo(1.6, 0);
  await set(page, 750);
  await expect(page.locator('.sm-facts')).toContainText('Floor in the sun');
  const noon = parseInt(await page.locator('.sm-facts dd').first().textContent());
  expect(noon).toBeGreaterThan(95);
});

for (const [p, v] of [['kilimanjaro', 5895], ['ngorongoro', 430], ['serengeti', 7], ['zanzibar', 660], ['tarangire', 8], ['ruaha', 20], ['great-rift', 4]]) {
  test(`${p}: the scene fits, answers the keyboard and leads to a letter`, async ({ page }) => {
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    for (const [width, height] of [[360, 640], [390, 844], [1366, 768], [1920, 1080]]) {
      await page.setViewportSize({ width, height });
      await page.goto(`/${p}.html`);
      await set(page, v);
      const g = await page.evaluate(() => { const b = q => document.querySelector(q).getBoundingClientRect(); return { sm: b('.sm').bottom, hand: b('.sm-hand').bottom, now: b('.sm-now').bottom, top: b('.sm-hand').top, r: b('.sm-big').right, h2: b('.sm h2').bottom, nowTop: b('.sm-now').top }; });
      expect(g.hand).toBeLessThanOrEqual(g.sm); expect(g.now).toBeLessThanOrEqual(g.top + 1); expect(g.r).toBeLessThanOrEqual(width); expect(g.h2).toBeLessThanOrEqual(g.nowTop + 1);
    }
    const range = page.locator('.sm input[type=range]'), before = await range.getAttribute('aria-valuetext');
    await range.focus(); await page.keyboard.press('Home');
    expect(await range.getAttribute('aria-valuetext')).not.toBe(before);
    await page.click('.sm-ask');
    await expect(page.locator('#tkMsg')).not.toHaveValue('');
    expect(errors).toEqual([]);
  });
}

test('visitors never read our working language', async ({ page }) => {
  for (const p of [...PLACES, 'tanzania']) {
    await page.goto(`/${p}.html`); await page.waitForTimeout(250);
    const text = await page.evaluate(() => [...document.querySelectorAll('main, section')].map(e => e.innerText).join('\n'));
    expect(text.match(/phase \d|\bintelligence\b|\bcomposer\b|operated evidence|\bstance\b|traveller fit|product decision|strategically|(?:year-round-anchor|seasonal-priority|good-minimum|multi-region|zone-dependent|camp-dependent|community-context)/gi) || [], p).toEqual([]);
  }
});

test('Tarangire, Ruaha and the Rift use the published figures', async ({ page }) => {
  await page.goto('/tarangire.html');
  expect(await page.evaluate(() => EnkiamaSim.rain.reduce((a, b) => a + b))).toBe(714);
  const full = await page.evaluate(() => EnkiamaSim.full);
  expect(full[3]).toBeGreaterThan(.9); expect(full[8]).toBe(0);
  await page.goto('/ruaha.html');
  await set(page, 20); await expect(page.locator('.sm-big')).toHaveText('2010'); await expect(page.locator('.sm-facts')).toContainText('169');
  await set(page, 19); await expect(page.locator('.sm-facts')).toContainText('none');
  expect(await page.evaluate(() => EnkiamaSim.dry.length)).toBe(36);
  await page.goto('/great-rift.html');
  expect(await page.evaluate(() => EnkiamaSim.opened(1200))).toBeCloseTo(2.4, 5);
  await set(page, 4); await expect(page.locator('.sm-facts')).toContainText('20 m');
});

test('every line on the place pages can be read against its ground', async ({ page }) => {
  for (const p of [...PLACES, 'tanzania']) {
    await page.goto(`/${p}.html`); await page.waitForTimeout(250);
    const bad = await page.evaluate(() => {
      const lum = c => { const m = c.match(/[\d.]+/g).map(Number), f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return [.2126 * f(m[0]) + .7152 * f(m[1]) + .0722 * f(m[2]), m[3] ?? 1]; }, out = [];
      for (const e of document.querySelectorAll('section *')) {
        if (e.closest('.sm,.ld,.sm-after,.pl,.pl-intro,#ehOverlay,footer') || !e.getBoundingClientRect().width) continue;
        const t = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data.trim()).join(''); if (!t) continue;
        let a = e, bg = null;
        while (a) { const c = getComputedStyle(a); if (c.backgroundImage !== 'none') break; const l = lum(c.backgroundColor); if (l[1] > .5) { bg = l[0]; break; } a = a.parentElement; }
        if (bg === null) continue;
        const f = lum(getComputedStyle(e).color), fg = f[0] * f[1] + bg * (1 - f[1]);
        if ((Math.max(fg, bg) + .05) / (Math.min(fg, bg) + .05) < 4.5) out.push(t.slice(0, 40));
      }
      return out;
    });
    expect(bad, p).toEqual([]);
  }
});
