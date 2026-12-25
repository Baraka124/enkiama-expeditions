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
