const { test, expect } = require('@playwright/test');
// what a script writes later must be Spanish too: the simulations, the canvases and the choosers
const ENGLISH = /\b(the|and|with|your|when|see|open|why|nights?|days?|compare|review|wildebeest|send|route|checked|summit|huts?|from|you)\b/i;
for (const place of ['serengeti', 'tarangire', 'ngorongoro', 'zanzibar', 'manyara', 'arusha', 'great-rift', 'ruaha', 'nyerere', 'mahale', 'stonetown']) test(`Spanish place: nothing is left in English, ${place}`, async ({ page }) => {
  test.setTimeout(60000);
  const bad = []; page.on('pageerror', e => bad.push(e.message)); page.on('response', r => { if (r.status() >= 400 && r.url().includes('127.0.0.1')) bad.push(r.url()); });
  await page.addInitScript(() => { window.__drawn = new Set(); const C = CanvasRenderingContext2D.prototype, o = C.fillText; C.fillText = function (s) { window.__drawn.add(String(s)); return o.apply(this, arguments); }; });
  await page.goto(`/es/${place}.html`); await page.waitForTimeout(500);
  const left = new Set(), look = async () => (await page.evaluate(() => { const out = [...window.__drawn], w = document.createTreeWalker(document.querySelector('main'), 4); while (w.nextNode()) if (!/STYLE|SCRIPT/.test(w.currentNode.parentElement.tagName)) out.push(w.currentNode.data.trim()); return out; })).forEach(s => { if (ENGLISH.test(s) && !/^CC BY/.test(s)) left.add(s); });
  for (let y = 0; y < 30; y++) await page.mouse.wheel(0, 900);
  for (const r of await page.locator('main input[type=range]').all()) for (const k of [0, .3, .6, 1]) { await r.evaluate((e, k) => { e.value = +e.min + (e.max - e.min) * k; e.dispatchEvent(new Event('input', { bubbles: true })); }, k); await page.waitForTimeout(80); await look(); }
  for (let k = 0; k < 12; k++) { await page.evaluate(k => document.querySelectorAll('main [data-k]').forEach((q, i) => { const b = q.querySelectorAll('button'); if (b.length) b[(k + i * (k % 3)) % b.length].click(); }), k); await page.waitForTimeout(20); await look(); }
  // the answer to "how long" is written on the page
  const calm = { manyara: 'Tarangire', ngorongoro: 'segundo día', serengeti: 'avioneta', tarangire: 'cráter', zanzibar: 'madrugando', stonetown: 'perdeos', ruaha: 'primer viaje', nyerere: 'Hipopótamos', mahale: 'protege', arusha: 'primer día', 'great-rift': 'Natron' };
  await expect(page.locator('#stay .cp-say')).toContainText(calm[place]);
  // single words in the short lists: "lions", "photographs"
  expect(await page.evaluate(async () => { const out = [], words = new Set((await (await fetch('/i18n/es.txt')).text()).split('\n').filter((l, i, a) => /^[a-z]+$/.test(l) && (a[i + 1] || '').startsWith('= ') && a[i + 1] !== '= ' + l)); for (const b of document.querySelectorAll('main button')) { b.click(); await new Promise(r => setTimeout(r, 5)); const w = document.createTreeWalker(document.querySelector('main'), 4); while (w.nextNode()) if (!/STYLE|SCRIPT/.test(w.currentNode.parentElement.tagName)) w.currentNode.data.split(' · ').forEach(x => { if (words.has(x.trim())) out.push(x.trim()); }); } return [...new Set(out)]; })).toEqual([]);
  expect([...left]).toEqual([]); expect(bad).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

// Kilimanjaro: the mountain, its nights, the bag, the park and all seven routes
const CLIMB = ['kilimanjaro', 'kilimanjaro-nights', 'kilimanjaro-ready', 'kilimanjaro-park', ...['lemosho', 'northern-circuit', 'machame', 'rongai', 'marangu', 'shira', 'umbwe'].map(r => 'kilimanjaro-route.html?route=' + r)];
for (const u of CLIMB) test(`Spanish Kilimanjaro: nothing is left in English, ${u}`, async ({ page }) => {
  test.setTimeout(60000);
  const bad = []; page.on('pageerror', e => bad.push(e.message)); page.on('response', r => { if (r.status() >= 400 && r.url().includes('127.0.0.1')) bad.push(r.url()); });
  await page.goto('/es/' + (u.includes('?') ? u : u + '.html')); await page.waitForTimeout(600);
  const left = new Set(), look = async () => (await page.evaluate(() => { const out = [document.title], m = document.querySelector('main'), w = document.createTreeWalker(m, 4); while (w.nextNode()) { const e = w.currentNode.parentElement; if (!/STYLE|SCRIPT/.test(e.tagName) && !e.closest('[lang=en]')) out.push(w.currentNode.data.trim()); }
    m.querySelectorAll('*').forEach(e => ['::before', '::after'].forEach(k => { const c = getComputedStyle(e, k).content; if (/[a-z]{3}/i.test(c) && !/url|counter|attr/.test(c)) out.push(c); })); return out; })).forEach(s => { if (ENGLISH.test(s) && !/^CC BY|^School Hut$/.test(s)) left.add(s); });
  await look();
  for (const r of await page.locator('main input[type=range]').all()) for (const k of [0, .25, .5, .75, 1]) { await r.evaluate((e, k) => { e.value = +e.min + (e.max - e.min) * k; e.dispatchEvent(new Event('input', { bubbles: true })); }, k); await page.waitForTimeout(60); await look(); }
  if (u === 'kilimanjaro') for (let k = 0; k < 14; k++) { await page.evaluate(k => { const r = document.querySelectorAll('main .km-route'); r[k % r.length].click(); document.querySelectorAll('main .km-question').forEach((q, i) => { const b = q.querySelectorAll('button'); b[(k + i * (k % 3)) % b.length].click(); }); }, k); await page.waitForTimeout(30); await look(); }
  expect([...left].filter(s => !/School Hut y baja por Mweka/.test(s))).toEqual([]); expect(bad).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
