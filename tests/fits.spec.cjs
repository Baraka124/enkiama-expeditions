const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path');
(0, eval)(fs.readFileSync(path.join(__dirname, '../assets/js/trip-engine.js'), 'utf8'));
const T = globalThis.EnkiamaTrip;
test('no drawing jumps from one circuit to another, hurries Natron or the Serengeti, or drives longer than a day', () => {
  const C = T.CODE, bad = [];
  for (const pull of C.pull) for (const time of C.time) for (let month = 0; month < 13; month++) for (const pace of C.pace) for (const coast of C.coast) for (const who of C.who) for (const ocean of [true, false]) {
    const t = T.build({ pull, time, month, pace, coast, who }, { ocean }), id = T.encode(t.answers), k = t.stops.map(s => s.key);
    if (new Set(k.map(x => T.CIRCUIT[x]).filter(x => x !== 'coast')).size !== 1) bad.push(id + ' crosses circuits: ' + k);
    if (t.stops.some(s => s.key === 'great-rift' && s.nights < 2)) bad.push(id + ' one night at Natron');
    if (time !== 'short' && t.stops.some(s => s.key === 'serengeti' && s.nights < 3)) bad.push(id + ' hurries the Serengeti');
    if (t.stops.some(s => s.move && s.move.hours > 7)) bad.push(id + ' drives too long');
    if (k.length > { short: 4, mid: 6, long: 7 }[time]) bad.push(id + ' too many beds: ' + k);
    for (const x of Object.keys(T.CIRCUIT)) { const w = T.weigh(t, x); if (!k.includes(x) && (!w || /undefined|NaN|\{/.test(w.text))) bad.push(id + ' no answer for ' + x); }
  }
  expect(bad.slice(0, 5)).toEqual([]);
});
test('asking for one place more gets a straight answer', () => {
  const t = T.build({ pull: 'spectacle', time: 'long', month: 9, pace: 'balanced', coast: 'yes' });
  expect(t.stops.map(s => s.key)).not.toContain('ruaha');
  expect(T.weigh(t, 'ruaha').fits).toBe('other'); expect(T.weigh(t, 'mahale').fits).toBe('other'); expect(T.weigh(t, 'manyara').fits).toBe('yes');
  expect(T.weigh(T.build({ pull: 'spectacle', time: 'long', month: 4 }), 'great-rift').fits).toBe('no');
  expect(T.weigh(T.build({ pull: 'spectacle', time: 'short', month: 9, coast: 'yes' }), 'great-rift').fits).toBe('tight');
});
for (const es of ['', 'es/']) test('the question goes into the letter, in the right language ' + es, async ({ page }) => {
  const sent = [], H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  await page.route(u => !/127\.0\.0\.1|localhost/.test(u.hostname), r => r.abort());
  await page.route('**/rest/v1/**', r => { if (r.request().method() === 'POST') sent.push([r.request().url(), r.request().postDataJSON()]); return r.fulfill({ status: 201, body: '', headers: H }); });
  await page.setViewportSize({ width: 390, height: 800 }); await page.goto('/' + es + 'your-journey.html#1129100');
  await expect(page.locator('#yjAsks div')).toHaveCount(3); await page.locator('#yjMore button', { hasText: 'Ruaha' }).click(); await expect(page.locator('#yjWeigh')).toContainText(es ? 'es otro viaje' : 'is another journey');
  await page.locator('#yjMore button', { hasText: 'Natron' }).click(); if (es) await expect(page.locator('#yjAsks')).toContainText('al Serengeti'); await expect(page.locator('#yjWeigh')).toContainText(es ? 'Cabe' : 'It fits');
  if (es) expect(await page.locator('#fit').innerText()).not.toMatch(/\b(the|nights|would|journey)\b/);
  await page.fill('#yjMail', 'ana@gmail.com'); await page.click('.yj-check'); await expect(page.locator('.rc-read')).toContainText('Ruaha, '); await page.click('.rc-go');
  await expect(page.locator('#yjDone')).toBeVisible(); const L = sent.filter(x => /enquiries/.test(x[0])); expect(L).toHaveLength(1); expect(L[0][1].composed_journey).toContain('They also asked about: Ruaha, Lake Natron');
  expect(sent.filter(x => /visit_steps|page_views/.test(x[0]))).toHaveLength(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('each place opens a journey that goes there, in the month it says', () => {
  const M = T.MONTHS, seen = [];
  for (const [file, key] of Object.entries({ arusha: 'arusha', tarangire: 'tarangire', manyara: 'manyara', ngorongoro: 'ngorongoro', serengeti: 'serengeti', 'great-rift': 'great-rift', zanzibar: 'zanzibar', stonetown: 'stonetown', 'kilimanjaro-park': 'kilimanjaro' })) {
    const m = fs.readFileSync(path.join(__dirname, '../' + file + '.html'), 'utf8').match(/class="end-see"><a href="your-journey\.html(#\w+)">([^<]+)</), a = T.decode(m[1]), t = T.build(a);
    expect(t.stops.map(s => s.key), file).toContain(key); expect(m[2], file).toContain('two weeks in ' + M[a.month - 1]); expect(a.time).toBe('long'); seen.push(file);
  }
  expect(seen).toHaveLength(9);
});
