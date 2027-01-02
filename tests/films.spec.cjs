const { test, expect } = require('@playwright/test');
/* The films made for Instagram, used again where they answer something: each in its own language, silent, with a button to stop it. */
for (const [page_, film] of [['kilimanjaro-ready', 'night'], ['kilimanjaro-nights', 'routes'], ['tanzania', 'seasons']]) for (const es of [0, 1]) test(`film ${film} on ${es ? 'es/' : ''}${page_}`, async ({ page, request }) => {
  await page.setViewportSize(es ? { width: 390, height: 844 } : { width: 1366, height: 768 }); await page.goto((es ? '/es/' : '/') + page_ + '.html'); const f = page.locator('.fm-tall'), v = f.locator('video'), b = f.locator('button');
  await expect(f).toHaveCount(1); expect(await v.getAttribute('src')).toBeNull(); await v.scrollIntoViewIfNeeded(); await expect(v).toHaveAttribute('src', new RegExp(`film-${film}-${es ? 'es' : 'en'}\\.mp4$`));
  for (const u of [await v.evaluate(e => e.src), await v.evaluate(e => e.poster)]) expect((await request.get(u)).status()).toBe(200);
  await expect(b).toHaveText(es ? 'Pausa' : 'Pause'); await b.click(); await expect(b).toHaveText(es ? 'Reproducir' : 'Play'); await expect(f.locator('a')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0); const r = await v.boundingBox(); expect(r.width / r.height).toBeCloseTo(9 / 16, 1); expect(r.height).toBeLessThanOrEqual(es ? 844 : 768);
});
