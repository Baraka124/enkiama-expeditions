const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

(0, eval)(fs.readFileSync(path.join(__dirname, '../assets/js/trip-engine.js'), 'utf8'));
const T = globalThis.EnkiamaTrip;

test('every combination of answers gives a coherent route and survives its own link', () => {
  const C = T.CODE, problems = [];
  for (const pull of C.pull) for (const time of C.time) for (let month = 0; month < 13; month++)
    for (const pace of C.pace) for (const coast of C.coast) for (const who of C.who) for (const ocean of [true, false]) {
      const a = { pull, time, month, pace, coast, who, names: 'Inés & Joel' };
      const t = T.build(a, { ocean }), id = T.encode(a);
      const say = m => problems.push(id + ' ' + m);
      if (t.stops.reduce((s, x) => s + x.nights, 0) !== t.nights) say('nights do not add up');
      if (new Set(t.stops.map(x => x.key)).size !== t.stops.length) say('visits a place twice');
      if (t.stops.some(x => x.nights < 1 || x.nights > 5)) say('stays too long or too short');
      if (/undefined|NaN/.test(JSON.stringify(t))) say('has a hole in it');
      if (coast === 'no' && t.stops.some(x => x.alt < 50)) say('goes to the sea uninvited');
      if ((month === 4 || month === 5) && t.stops.some(x => ['ruaha', 'great-rift'].includes(x.key))) say('needs roads the long rains can close');
      if (JSON.stringify(T.decode('#' + id)) !== JSON.stringify(T.clean(a))) say('is not the same trip after sharing');
    }
  expect(problems.slice(0, 5)).toEqual([]);
});

test('names in a link cannot carry markup or web addresses', () => {
  expect(T.clean({ names: '<img src=x onerror=alert(1)>Ana & José' }).names).toBe('Ana & José');
  expect(T.clean({ names: 'Ana https://bad.example/x' }).names).toBe('Ana');
  expect(T.clean({ names: 'x'.repeat(200) }).names.length).toBeLessThanOrEqual(40);
  for (const bad of ['', '#', '#9', '#1999999', '#1129100x', '#main']) expect(T.decode(bad)).toBeNull();
});

test('moon phases match published dates', () => {
  // Reference: PyEphem. September 2027: full 15 Sep 23:03 UTC, new 30 Sep 02:36 UTC.
  const m = T.moons(2027, 9);
  expect(Math.abs(m.full[0] - Date.UTC(2027, 8, 15, 23, 3))).toBeLessThan(10 * 60e3);
  expect(Math.abs(m.dark[0] - Date.UTC(2027, 8, 30, 2, 36))).toBeLessThan(10 * 60e3);
});

test('every letter in Spanish: the whole journey, and not one word of English', async ({ page }) => {
  test.setTimeout(90000); await page.goto('/es/compose.html');
  const out = await page.evaluate(() => {
    const T = window.EnkiamaTrip, C = T.CODE, left = new Set(), EN = /(?<![À-ÿ])\b(the|and|with|you|your|is|are|of|for|to|from|it|this|when|by|in|we|our|day|days|night|nights|week|weeks|road|about|usually|herds|lions|elephants|people|quiet|January|February|March|April|May|June|July|August|September|October|November|December|Lake|foothills)\b/;
    let n = 0;
    for (const pull of C.pull) for (const time of C.time) for (let month = 0; month < 13; month++) for (const pace of C.pace) for (const coast of C.coast) for (const who of C.who) for (const ocean of [true, false]) {
      const t = T.build({ pull, time, month, pace, coast, who }, { ocean }); n++;
      [t.sentence, t.title, t.subtitle, ...t.stops.flatMap(s => [s.name, s.short, s.why, s.season, s.where, ...s.see, s.move ? s.move.text : ''])].forEach(x => { if (EN.test(x.replace(/The Rock|Kendwa Rocks/g, ''))) left.add(x); if (/\{\w+\}|undefined/.test(x)) left.add(x); });
    }
    return { n, left: [...left], one: T.build({ pull: 'spectacle', time: 'long', month: 8, pace: 'slow', coast: 'maybe', who: 'family' }).sentence };
  });
  expect(out.left).toEqual([]); expect(out.n).toBe(4 * 3 * 13 * 3 * 3 * 4 * 2);
  expect(out.one).toBe('Vamos por los animales. Tenemos dos semanas en agosto. Nos gusta ir despacio. Quizá acabemos en el mar. Somos una familia.');
});

test('Spanish: write the letter, walk the days, and nothing on the page is English', async ({ page }) => {
  test.setTimeout(90000); const bad = []; page.on('pageerror', e => bad.push(e.message)); page.on('response', r => { if (r.status() >= 400 && r.url().includes('127.0.0.1')) bad.push(r.url()); });
  await page.goto('/es/compose.html'); for (const v of ['spectacle', 'mid', '8', 'slow', 'maybe', 'couple']) await page.locator(`.tc-step.on .tc-opts button[data-v="${v}"]`).click();
  await page.fill('#tcNames', 'Ana y Luis'); await page.click('.tc-sign button'); await expect(page).toHaveURL(/\/es\/your-journey\.html#1/); await expect(page.locator('#yjNames')).toHaveText('Ana y Luis');
  await expect(page.locator('#yjSub')).toHaveText('Diez días en agosto'); await page.waitForTimeout(500);
  const left = await page.evaluate(() => { const o = [document.title], w = document.createTreeWalker(document.querySelector('main'), 4); while (w.nextNode()) if (!/STYLE|SCRIPT/.test(w.currentNode.parentElement.tagName)) o.push(w.currentNode.data.trim()); document.querySelectorAll('main [aria-label]').forEach(e => o.push(e.getAttribute('aria-label'))); return o.filter(s => /\b(the|and|with|your|when|night|nights|days?|from|you|road|about|see|month|moon|share|letter)\b/i.test(s.replace('The Rock', ''))); });
  expect(left).toEqual([]); expect(bad).toEqual([]);
});
