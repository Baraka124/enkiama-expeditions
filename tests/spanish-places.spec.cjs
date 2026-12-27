const { test, expect } = require('@playwright/test');
// what a script writes later must be Spanish too: the simulations, the canvases and the choosers
const ENGLISH = /\b(the|and|with|your|when|see|open|why|nights?|days?|compare|review|wildebeest|send)\b/i;
for (const place of ['serengeti', 'tarangire', 'ngorongoro', 'zanzibar']) test(`Spanish place: nothing is left in English, ${place}`, async ({ page }) => {
  test.setTimeout(60000);
  const bad = []; page.on('pageerror', e => bad.push(e.message)); page.on('response', r => { if (r.status() >= 400 && r.url().includes('127.0.0.1')) bad.push(r.url()); });
  await page.addInitScript(() => { window.__drawn = new Set(); const C = CanvasRenderingContext2D.prototype, o = C.fillText; C.fillText = function (s) { window.__drawn.add(String(s)); return o.apply(this, arguments); }; });
  await page.goto(`/es/${place}.html`); await page.waitForTimeout(500);
  const left = new Set(), look = async () => (await page.evaluate(() => { const out = [...window.__drawn], w = document.createTreeWalker(document.querySelector('main'), 4); while (w.nextNode()) if (!/STYLE|SCRIPT/.test(w.currentNode.parentElement.tagName)) out.push(w.currentNode.data.trim()); return out; })).forEach(s => { if (ENGLISH.test(s) && !/^CC BY/.test(s)) left.add(s); });
  for (let y = 0; y < 30; y++) await page.mouse.wheel(0, 900);
  for (const r of await page.locator('main input[type=range]').all()) for (const k of [0, .3, .6, 1]) { await r.evaluate((e, k) => { e.value = +e.min + (e.max - e.min) * k; e.dispatchEvent(new Event('input', { bubbles: true })); }, k); await page.waitForTimeout(80); await look(); }
  for (let k = 0; k < 12; k++) { await page.evaluate(k => document.querySelectorAll('main [data-k]').forEach((q, i) => { const b = q.querySelectorAll('button'); if (b.length) b[(k + i * (k % 3)) % b.length].click(); }), k); await page.waitForTimeout(20); await look(); }
  await expect(page.locator('main .ans-send').first()).toHaveText('Envíanos esta respuesta');
  expect([...left]).toEqual([]); expect(bad).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
