/* The order of the days, checked on every combination the page can offer. */
const { test, expect } = require('@playwright/test');
const fs = require('fs'), vm = require('vm'), path = require('path');
const box = { window: {}, Date }; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../assets/js/paper-plan.js'), 'utf8'), box);
const P = box.window.EnkiamaPlan;
const base = { t: Date.UTC(2027, 6, 3) - 108e5, arr: 'am', people: 5, climb: '0', parks: 'serengeti', back: 'villages', end: 'sea', trips: ['coffee', 'city'], nights: 13 };
const ids = v => Array.from(P.plan({ ...base, ...v }).stops, s => `${s.id}${s.n}`).join(' ');

test('nights always add up and places always come in an order that can be driven', () => {
  let n = 0;
  for (let m = 0; m < 12; m++) for (const arr of ['am', 'pm']) for (const people of [1, 2, 5]) for (const climb of ['0', '1', '2', 'all']) for (const parks of ['short', 'serengeti', 'herds'])
    for (const back of ['fly', 'villages', 'natron']) for (const end of ['home', 'town', 'sea']) for (const trips of [[], ['coffee'], ['springs', 'city'], ['duluti', 'giraffes', 'city']]) for (const late of [true, false]) for (const nights of [5, 9, 14, 24]) {
      const v = P.fit({ t: Date.UTC(2027, m, 5), arr, people, climb, parks, back, end, trips, late, early: true, cake: true, nights }), p = P.plan(v), k = Array.from(p.stops).filter(s => s.who !== 'low').map(s => s.id);
      const ok = p.total === nights && k[k.findIndex(x => x === 'karatu' || x === 'mto') - 1] === 'arusha' && (!k.includes('natron') || k.includes('north')) && (!k.includes('coast') || k[k.indexOf('coast') - 1] === 'town') && (end !== 'home' || k[k.length - 1] === 'last');
      if (!ok) throw new Error(JSON.stringify(v) + k); n++;
    }
  expect(n).toBeGreaterThan(80000);
});

test('the hour of landing changes the first days', () => {
  expect(ids({})).toMatch(/^moshi1 arusha1 karatu2 /);          // coffee the same day, the city the next
  expect(ids({ arr: 'pm' })).toMatch(/^moshi2 arusha1 karatu2 /); // dinner and bed first
  expect(ids({ trips: [] })).toMatch(/^arusha1 karatu2 /);
  expect(ids({ climb: '2', nights: 18 })).toMatch(/^moshi1 mountain6 moshi6 arusha1 arusha1 /);
  expect(ids({ climb: '2', nights: 19, arr: 'pm', late: true })).toMatch(/^moshi2 mountain6 arusha1 karatu2 /);
});

test('the herds and Lake Natron follow the month', () => {
  expect(ids({ parks: 'herds', back: 'natron', nights: 14 })).toContain('north');
  expect(ids({ parks: 'herds', back: 'natron', nights: 14 })).toContain('natron1 selela1 escarp1 town1 coast');
  expect(ids({ parks: 'herds', back: 'natron', t: Date.UTC(2027, 1, 5) })).not.toContain('natron');
  expect(ids({ parks: 'herds', t: Date.UTC(2027, 1, 5) })).toContain('south');
});
