const { test, expect } = require('@playwright/test');
const LONG = [1.5, 2, 1.9, 1.9, 2, 1.9, 2, 1.8, 2.4];
const go = (page, i, f) => page.evaluate(([L, i, f]) => { let y = 0; for (let k = 0; k < i; k++) y += L[k]; scrollTo({ top: (y + L[i] * f) * innerHeight + 2, behavior: 'instant' }); }, [LONG, i, f]);
const open = async (page, u) => { const bad = []; page.on('pageerror', e => { if (!/ViewTransition|transition was/i.test(e.message)) bad.push(e.message); }); await page.goto(u); await page.waitForSelector('.sn-real', { timeout: 60000 }); return bad; };

for (const [w, h] of [[1366, 800], [390, 844]]) test(`the night goes from camp to sunrise at ${w}x${h}`, async ({ page }) => {
  test.setTimeout(120000); await page.setViewportSize({ width: w, height: h });
  const bad = await open(page, '/summit-night.html?route=lemosho&top=2027-09-15');
  await expect(page.locator('.sn-place').first()).toHaveText('Barafu, 4,672 m'); await expect(page.locator('.sn-date')).toHaveValue('2027-09-15');
  const clock = page.locator('.sn-hud p').nth(0), high = page.locator('.sn-hud p').nth(1); let before = -1;
  for (const i of [1, 3, 5, 6, 8]) {
    await go(page, i, i === 8 ? .3 : .5); await expect(page.locator('.sn')).toHaveAttribute('data-at', String(i)); await expect(page.locator('.sn-words.on')).toHaveCount(1); await page.waitForTimeout(700);
    const m = +(await high.textContent()).replace(/\D/g, ''); expect(m).toBeGreaterThan(before); before = m;
    /* what is on the screen is whole, and nothing lies over the controls */
    const o = await page.evaluate(() => { const b = e => document.querySelector(e).getBoundingClientRect(), x = b('.sn-words.on'), t = b('.sn-tools'); return { top: x.top, low: x.bottom, tools: t.top, wide: document.documentElement.scrollWidth - innerWidth }; });
    expect(o.top).toBeGreaterThan(70); expect(o.low).toBeLessThanOrEqual(o.tools + 1); expect(o.wide).toBeLessThanOrEqual(0);
  }
  expect(before).toBe(5895); expect((await clock.textContent()).slice(0, 2)).toBe('06');
  await page.locator('.sn-names').fill('Ana and Tom'); await expect(page.locator('.sn-keep')).toHaveAttribute('href', 'climb.html#lemosho/2027-09-15/Ana%20and%20Tom');
  /* stay a little: the sun climbs, and there is a note */
  await go(page, 8, .8); await expect(page.locator('.sn-hongera')).toBeVisible(); await expect(page.locator('.sn-to')).toHaveText('Ana and Tom, you are on top of Kilimanjaro.'); await page.waitForTimeout(1200);
  expect(await page.evaluate(() => document.querySelector('.sn-words.on').getBoundingClientRect().top)).toBeGreaterThan(70);
  await expect(page.locator('.sn-words.on .sn-ask')).toHaveAttribute('data-talk-topic', /15 September 2027\. We are Ana and Tom/);
  const [pic] = await Promise.all([page.waitForEvent('download'), page.locator('.sn-pic').click()]); expect(pic.suggestedFilename()).toBe('kilimanjaro-enkiama.jpg');
  expect(bad).toEqual([]);
});

test('you may turn round, and the sun still comes up', async ({ page }) => {
  test.setTimeout(120000); const bad = await open(page, '/summit-night.html?route=marangu');
  await expect(page.locator('.sn-place').first()).toHaveText('Kibo Hut, 4,703 m'); await expect(page.locator('.sn-words').nth(6).locator('h2')).toHaveText("Gilman's Point");
  await go(page, 5, .5); await page.waitForTimeout(900); await page.locator('.sn-stop').click(); await expect(page.locator('.sn-down-only h2')).toBeVisible(); await expect(page.locator('.sn-up-only')).toBeHidden();
  await page.waitForTimeout(700); expect((await page.locator('.sn-hud p').first().textContent()).slice(0, 2)).toBe('06');
  await page.locator('.sn-again').click(); await expect(page.locator('.sn-go')).toBeVisible(); await page.waitForTimeout(700); await page.locator('.sn-go').click(); await expect(page.locator('.sn')).toHaveAttribute('data-at', '6');
  expect(bad).toEqual([]);
});

test('it walks by itself until somebody touches the page', async ({ page }) => {
  test.setTimeout(90000); await open(page, '/summit-night.html'); await page.locator('.sn-play').click(); await page.waitForTimeout(2500);
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(40); await page.mouse.move(600, 300); await page.mouse.wheel(0, 30); await expect(page.locator('.sn-play')).toHaveAttribute('aria-pressed', 'false');
});

for (const [w, h] of [[1366, 800], [390, 844]]) test(`without 3D: a word about it, nine pictures, their date, their names and a picture to keep, at ${w}x${h}`, async ({ page }) => {
  await page.setViewportSize({ width: w, height: h }); const bad = []; page.on('pageerror', e => bad.push(e.message)); page.on('response', r => { if (r.status() >= 400) bad.push(r.url()); });
  await page.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
  await page.goto('/summit-night.html#marangu/2027-09-15/Ana%20and%20Tom'); await expect(page.locator('.sn-no3d')).toContainText('Your device does not support the 3D view');
  for (const t of ['Pole pole.', 'He asks how you are.', "Gilman's Point", 'Uhuru Peak']) await expect(page.getByRole('heading', { name: t })).toBeVisible();
  await expect(page.locator('.sn-pict')).toHaveCount(9); await expect(page.locator('.sn-place').first()).toHaveText('Kibo Hut, 4,703 m'); await expect(page.locator('.sn-date')).toHaveValue('2027-09-15'); await expect(page.locator('.sn-moon')).toContainText('The sun rises at');
  await page.locator('.sn-pic').scrollIntoViewIfNeeded(); await expect(page.locator('.sn-to')).toHaveText('Ana and Tom, you are on top of Kilimanjaro.');
  const [pic] = await Promise.all([page.waitForEvent('download'), page.locator('.sn-pic').click()]); expect(pic.suggestedFilename()).toBe('kilimanjaro-enkiama.jpg');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0); expect(bad).toEqual([]);
  await page.goto('/kilimanjaro.html'); await expect(page.locator('.ki-no3d')).toContainText('does not support the 3D view');
});

test('the Kilimanjaro page leads here with the night already chosen', async ({ page }) => {
  await page.goto('/kilimanjaro.html?route=machame&top=2027-09-15'); await expect(page.locator('.ki-walknight')).toHaveAttribute('href', 'summit-night.html?route=machame&top=2027-09-15', { timeout: 20000 });
});

test('a private link prepares one party: their dates, their nights, their two walks', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-06-01T10:00:00Z')); await page.goto('/prepare.html#lemosho/2027-09-15/Ana%20and%20Tom');
  await expect(page.locator('#ppWho')).toHaveText('Ana and Tom'); await expect(page.locator('#ppWhen')).toContainText('You start walking on Thursday 9 September'); await expect(page.locator('#ppDays')).toHaveText('100 days from today');
  await expect(page.locator('.pp-n')).toHaveCount(8); await expect(page.locator('.pp-n.top')).toContainText('5,895 m'); await expect(page.locator('#ppNote')).toContainText('the step to Barafu is bigger');
  await expect(page.locator('#ppNight')).toHaveAttribute('href', 'summit-night.html#lemosho/2027-09-15/Ana%20and%20Tom');
  const by = page.locator('.pr-list .pp-by'); await expect(by.nth(0)).toHaveText('Now'); await expect(by.nth(2)).toHaveText('Before 15 July');
  await page.locator('.pr-list input').nth(2).check(); await expect(page.locator('#ppCount')).toHaveText('6 things left.'); await page.reload(); await expect(page.locator('.pr-list input').nth(2)).toBeChecked();
});

test('the preparation page opens with a form, and the night keeps the names of the link', async ({ page }) => {
  test.setTimeout(90000); await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/es/prepare.html'); await page.locator('#ppNames').fill('<b>Luz</b>'); await page.locator('#ppForm button').click();
  await expect(page.locator('#ppWho')).toHaveText('<b>Luz</b>'); await expect(page.locator('#ppDays')).toContainText('Faltan'); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await open(page, '/summit-night.html#machame/2027-09-15/Ana%20and%20Tom'); await expect(page.locator('.sn-names')).toHaveValue('Ana and Tom'); await expect(page.locator('.sn-date')).toHaveValue('2027-09-15');
});
