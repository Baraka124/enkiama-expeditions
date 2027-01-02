const { test, expect } = require('@playwright/test');

/* The guide's page: one journey, read outdoors, with or without signal. The rules of its key are checked in tests/db/guide.mjs. */
const K = 'ab12'.repeat(8), on = n => { const t = new Date(Date.now() + 3 * 36e5); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const days = [{ place: 'moshi', title: 'Aterrizáis.', words: 'Cena y a dormir.', sleep: 'A house with a garden', meals: 'Dinner', yours: 'Airport at 19:40. Two bags each.' }, { place: 'kilimanjaro', title: 'Machame.', words: 'Camináis despacio.', sleep: 'Machame camp', meals: 'All', yours: '' }, { place: 'kilimanjaro', title: 'Shira 2.', words: 'Salís <b>del</b> bosque.', sleep: 'Shira camp', meals: 'All', yours: '' }, { place: 'zanzibar', title: 'El mar.', words: 'Nada.', sleep: '', meals: '', yours: '', fly: true }];
const trip = from => ({ title: 'The mountain and the sea', name: 'Ana and Tom', party: 'two friends', lang: 'es', from: on(from), until: on(from + 3), guide: 'Sadick', who_answers: 'Enkiama answers at any hour.', note: 'Ana walks slowly.\nTom eats no meat.', people: [{ name: 'Ana', from: 1, to: 4 }, { name: 'Tom', from: 2, to: 4 }], days, notes: {} });
async function open(page, answer, said = []) {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.route('**/rest/v1/rpc/get_guide', r => page.__down ? r.abort() : r.fulfill({ json: typeof answer === 'function' ? answer() : answer }));
  await page.route('**/rest/v1/rpc/guide_says', r => { if (page.__down) return r.abort(); said.push(r.request().postDataJSON()); return r.fulfill({ json: { ok: true } }); });
  await page.goto('/guide.html?g=' + K); return errors;
}

test('guide: today first, in the words written for the guide, and never a price', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await open(page, trip(0));
  await expect(page.locator('#gToday h1')).toHaveText('Moshi'); await expect(page.locator('#gToday .w').first()).toContainText('Day 1 of 4'); await expect(page.locator('#gToday .yours')).toContainText('Airport at 19:40'); await expect(page.locator('#gToday dl')).toContainText(/up 0[56]:\d\d, down 1[89]:\d\d/);
  await expect(page.locator('#gToday .n')).toContainText('Kilimanjaro. Machame.'); await expect(page.locator('#gPeople')).toContainText('days 2 to 4'); await expect(page.locator('#gNote')).toContainText('Tom eats no meat'); await expect(page.locator('#gWords')).toBeVisible();
  await page.locator('#gDays details').nth(2).locator('summary').click(); await expect(page.locator('#gDays details').nth(2)).toContainText('<b>del</b>');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0); expect(errors).toEqual([]);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT, fullPage: true });
});

test('guide: it opens without signal, and the evening line waits for it', async ({ page, context }) => {
  const said = []; let t = trip(-2); const errors = await open(page, () => t, said);
  await expect(page.locator('#gToday .w').first()).toContainText('Day 3 of 4'); await expect(page.locator('#gSaved')).toContainText('It opens without signal');
  await page.unrouteAll(); await context.setOffline(true); await page.reload();
  await expect(page.locator('#gToday .t').first()).toHaveText('Shira 2.'); await expect(page.locator('#gState')).toHaveText('No signal. All of it is here.');
  await page.fill('#gLine', 'All well. Tom slept little.'); await page.click('#gKeep'); await expect(page.locator('#gLineSay')).toContainText('Kept on this phone');
  await page.reload(); await expect(page.locator('#gLine')).toHaveValue('All well. Tom slept little.');
  await page.route('**/rest/v1/rpc/guide_says', r => { const b = r.request().postDataJSON(); said.push(b); t.notes = { [b.p_day]: b.p_body }; return r.fulfill({ json: { ok: true } }); });
  await page.route('**/rest/v1/rpc/get_guide', r => r.fulfill({ json: t }));
  await context.setOffline(false); await page.evaluate(() => dispatchEvent(new Event('online')));
  await expect(page.locator('#gLineSay')).toContainText('Enkiama has it'); expect(said).toEqual([{ p_key: K, p_day: 3, p_body: 'All well. Tom slept little.' }]); expect(errors).toEqual([]);
});

test('guide: closed is closed, and nothing stays on the phone', async ({ page }) => {
  let t = trip(3); await open(page, () => t); await expect(page.locator('#gToday .w').first()).toContainText('In 3 days'); await expect(page.locator('#gTonight')).toBeHidden();
  t = null; await page.reload(); await expect(page.locator('#gSay h1')).toHaveText('This page is closed.'); expect(await page.evaluate(() => localStorage.getItem('enkiama.guide'))).toBeNull();
  await page.evaluate(d => localStorage.setItem('enkiama.guide', JSON.stringify({ key: 'x', d, at: 1, wait: {} })), trip(-40)); await page.goto('/guide.html'); await expect(page.locator('#gSay h1')).toHaveText('This page needs its own link.'); expect(await page.evaluate(() => localStorage.getItem('enkiama.guide'))).toBeNull();
});
