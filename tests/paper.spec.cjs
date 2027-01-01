const { test, expect } = require('@playwright/test');
const change = (page, v) => page.evaluate(v => {
  const form = document.querySelector('#paper form'), f = form.elements, fire = e => e.dispatchEvent(new Event('input', { bubbles: true }));
  for (const k in v) {
    if (typeof v[k] === 'boolean') { f[k].checked = v[k]; fire(f[k]); } else { f[k].value = v[k]; fire(f[k]); }
  }
}, v);

test('the front page is set from what the reader chooses, and goes to Enkiama in words', async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('/index.html');
  await expect(page.locator('.gz-ears b')).toHaveText('Enkiama Expeditions');
  await change(page, { nights: 24, name: 'Amina', people: 4, when: '2027-07-24', climb: '2', back: 'villages', nights: 18 });
  await expect(page.locator('.gz-head')).toHaveText('Four leave for Tanzania.');
  await expect(page.locator('.gz-for')).toHaveText('One copy, for Amina');
  await expect(page.locator('.gz-send')).toHaveCount(2);
  await expect(page.locator('.gz-plan li')).toContainText(['Moshi those who climb', 'Kilimanjaro', 'Moshi those who do not', 'Arusha those who do not', 'Arusha', 'Mto wa Mbu', 'Central Serengeti', 'Northern Serengeti', 'The Maasai valley', 'Above Lake Manyara', 'Stone Town', 'The north coast of Zanzibar']);
  await change(page, { nights: 9 });
  await expect(page.locator('.gz-note')).toContainText('To fit, we left out');
  await change(page, { parks: 'herds', back: 'natron' });
  await expect(page.locator('.gz-note')).toContainText('That makes it');
  await change(page, { people: 1, nights: 14, climb: '0' });
  await expect(page.locator('.gz-opts label:visible', { hasText: 'Some land later' })).toHaveCount(0);
  await page.click('.gz-send');
  await expect(page.locator('#tkMsg')).toHaveValue(/One person, fourteen nights from Saturday 24 July 2027, landing in the morning\. The route: .*Lake Natron/);
  expect(errors).toEqual([]);
});

test('sun and moon on the page are the real ones', async ({ page }) => {
  await page.goto('/index.html');
  /* new moons at the total solar eclipses of 12 August 2026 (17:37 UTC) and 2 August 2027 (10:05 UTC) */
  const off = await page.evaluate(() => [[2026, 7, 12, 17, 37], [2027, 7, 2, 10, 5]].map(d => Math.abs(EnkiamaPaper.newMoon(Date.UTC(...d)) - Date.UTC(...d)) / 6e4));
  off.forEach(m => expect(m).toBeLessThan(5));
  /* the films: glowing horizon at 06:47, sun clear of the hills at 07:24 on 10 July 2026 */
  const up = await page.evaluate(() => EnkiamaPaper.sun(Date.UTC(2026, 6, 9, 21))[0]);
  expect(up).toBeGreaterThan(400); expect(up).toBeLessThan(410);
});

test('the paper fits every screen', async ({ page }) => {
  for (const width of [340, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/index.html');
    await change(page, { name: 'Maximiliana Wolfeschlegel', people: 8, nights: 24, late: true, early: true, cake: true });
    for (const n of [0, 6, 14]) { await page.locator('.gz-walk').evaluate((w, n) => { w.value = n; w.dispatchEvent(new Event('input', { bubbles: true })); }, n);
    expect(await page.evaluate(() => [...document.querySelectorAll('#paper *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && !e.closest('svg') && r.right > innerWidth + 1; }).length), String(width)).toBe(0); }
  }
});

test('no invented voices or empty frames on the pages about us', async ({ page }) => {
  for (const p of ['why', 'how', 'family', 'partners', 'stories', 'notes']) {
    await page.goto(`/${p}.html`);
    const t = await page.locator('main').innerText();
    expect(t, p).not.toMatch(/2024|Marina|Blanca|Patricia|Casilda|\[ /);
    await expect(page.locator('main h1')).toHaveCount(1);
    await expect(page.locator('main [data-talk]').first()).toBeVisible();
  }
});

const open = (page, n) => page.locator('.gz-walk').evaluate((w, n) => { w.value = n; w.dispatchEvent(new Event('input', { bubbles: true })); }, n);

test('one page for each day: the place, its picture, that night, and both stories when the party is in two places', async ({ page }) => {
  const errors = [], lost = []; page.on('pageerror', e => errors.push(e.message)); page.on('response', r => { if (r.status() >= 400) lost.push(r.url()); });
  await page.goto('/index.html');
  await change(page, { nights: 24, people: 5, when: '2027-07-24', climb: '2', back: 'villages', nights: 17 });
  await open(page, 7);
  await expect(page.locator('.gz-head')).toHaveText('The top of Africa, at sunrise.');
  await expect(page.locator('.gz-n')).toHaveText('Day 7 of 18');
  await expect(page.locator('.gz-pic img')).toHaveAttribute('src', /kili-summit-dawn/);
  await expect(page.locator('.gz-else')).toContainText('Meanwhile, below');
  await expect(page.locator('.gz-bed')).toContainText('3,100 metres');
  await open(page, 10); /* 2 August 2027, the night of the total eclipse's new moon */
  await expect(page.locator('.gz-moon h4')).toHaveText('No moon tonight.');
  await expect(page.locator('.gz-else')).toBeHidden();
  await page.click('.gz-next'); await expect(page.locator('.gz-page:not(.gz-leaf) .gz-n')).toHaveText('Day 11 of 18');
  await expect(page.locator('.gz-leaf')).toHaveCount(0);
  await page.click('.gz-prev'); await expect(page.locator('.gz-page:not(.gz-leaf) .gz-n')).toHaveText('Day 10 of 18');
  await expect(page.locator('.gz-leaf')).toHaveCount(0);
  /* no day is printed twice in a row, whatever the journey */
  for (const v of [{ climb: '0', nights: 20, end: 'town' }, { climb: '0', nights: 12, parks: 'short', back: 'fly', end: 'home' }, { climb: 'all', nights: 24, end: 'sea', parks: 'herds' }]) {
    await change(page, v); const all = +await page.locator('.gz-walk').getAttribute('max'); let last = '';
    for (let n = 1; n <= all; n++) { await open(page, n); const h = await page.locator('.gz-head').textContent(); expect(h, `${JSON.stringify(v)} day ${n}`).not.toBe(last); expect(h).not.toMatch(/undefined|NaN/); last = h; }
    expect(last).toBe('You fly home.'); await expect(page.locator('.gz-last .gz-send')).toBeVisible();
  }
  expect(errors).toEqual([]); expect(lost).toEqual([]);
});

test('the headline stays one sentence for screen readers, and a calm reader gets no turning', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/index.html');
  await change(page, { people: 3, name: '' });
  expect(await page.locator('.gz-head').textContent()).toBe('Three leave for Tanzania.');
  await page.click('.gz-next'); expect(await page.locator('.gz-leaf').count()).toBe(0);
  await expect(page.locator('.gz-n')).toHaveText(/^Day 1 of/);
});
