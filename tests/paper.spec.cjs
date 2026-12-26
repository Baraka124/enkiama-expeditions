const { test, expect } = require('@playwright/test');
const change = (page, v) => page.evaluate(v => {
  const form = document.querySelector('#paper form'), f = form.elements, fire = e => e.dispatchEvent(new Event('input', { bubbles: true }));
  for (const k in v) {
    if (['climb', 'parks', 'back', 'end'].includes(k)) { const e = form.querySelector(`[name=${k}][value="${v[k]}"]`); e.checked = true; fire(e); }
    else if (typeof v[k] === 'boolean') { f[k].checked = v[k]; fire(f[k]); } else { f[k].value = v[k]; fire(f[k]); }
  }
}, v);

test('the front page is set from what the reader chooses, and goes to Enkiama in words', async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('/index.html');
  await expect(page.locator('.gz-ears b')).toHaveText('Enkiama Expeditions');
  await change(page, { name: 'Amina', people: 4, when: '2027-07-24', nights: 18 });
  await expect(page.locator('.gz-head')).toHaveText('Four leave for Tanzania.');
  await expect(page.locator('.gz-for')).toHaveText('One copy, for Amina');
  await expect(page.locator('.gz-moon h4')).toHaveText('No moon on Monday 2 August.');
  await expect(page.locator('.gz-plan li')).toContainText(['Moshi those who climb', 'Kilimanjaro', 'Moshi those who do not', 'Arusha those who do not', 'Arusha', 'Mto wa Mbu', 'Central Serengeti', 'Northern Serengeti', 'Selela', 'Above Lake Manyara', 'Stone Town', 'The north coast of Zanzibar']);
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
    expect(await page.evaluate(() => [...document.querySelectorAll('#paper *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && !e.closest('svg') && r.right > innerWidth + 1; }).length), String(width)).toBe(0);
  }
});

test('no invented voices or empty frames on the pages about us', async ({ page }) => {
  for (const p of ['why', 'how', 'family', 'partners', 'stories', 'notes', 'reflections']) {
    await page.goto(`/${p}.html`);
    const t = await page.locator('main').innerText();
    expect(t, p).not.toMatch(/2024|Marina|Blanca|Patricia|Casilda|\[ /);
    await expect(page.locator('main h1')).toHaveCount(1);
    await expect(page.locator('main [data-talk]').first()).toBeVisible();
  }
});

test('the picture in the paper moves only when it may, and the headline stays one sentence for screen readers', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/index.html');
  await page.locator('.gz-film').scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
  expect(await page.evaluate(() => document.querySelector('.gz-film video').src)).toBe('');
  await page.click('.gz-film button');
  await expect.poll(() => page.evaluate(() => document.querySelector('.gz-film video').src)).toContain('elephants-walking');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/index.html');
  await change(page, { people: 3, name: '' });
  expect(await page.locator('.gz-head').textContent()).toBe('Three leave for Tanzania.');
});
