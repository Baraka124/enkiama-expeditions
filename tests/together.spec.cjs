const { test, expect } = require('@playwright/test');
const PAGES = ['together', 'summer', 'climb-together', 'your-group', 'invite', 'foundation'];

test('the program pages load whole and fit, in both languages', async ({ page }) => {
  test.setTimeout(120_000); const bad = [];
  page.on('pageerror', e => bad.push(e.message));
  page.on('response', r => { if (r.status() >= 400 && r.url().includes('127.0.0.1')) bad.push(r.url()); });
  for (const width of [360, 1280]) for (const p of PAGES) for (const l of ['', 'es/']) {
    await page.setViewportSize({ width, height: 850 }); await page.goto(`/${l}${p}.html`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), l + p + width).toBeLessThanOrEqual(0);
    await expect(page.locator('main')).not.toContainText(/€|\$|\bprice from\b/i);
  }
  expect(bad).toEqual([]);
});

test('an invitation travels in its own link and comes back whole', async ({ page }) => {
  await page.goto('/your-group.html');
  await page.click('.iv-copy'); await expect(page.locator('.iv-note')).toContainText('name first');
  await page.fill('#ivG', 'The Tuesday hikers'); await page.fill('#ivB', 'Ana'); await page.fill('#ivT', 'Señores, ya está bien. 🐘'); await page.fill('#ivM', '1');
  const link = await page.locator('.iv-see').getAttribute('href');
  for (const [url, lead, room] of [[link, 'Come to Tanzania with the Tuesday hikers.', 'There is room for one more.'], [link.replace('/invite', '/es/invite'), 'Ven a Tanzania con The Tuesday hikers.', 'Queda sitio para una más.']]) {
    await page.goto('about:blank'); await page.goto(url);
    await expect(page.locator('.iv-lead')).toHaveText(lead);
    await expect(page.locator('.iv-card')).toContainText(room);
    await expect(page.locator('.iv-words')).toHaveText('Señores, ya está bien. 🐘');
  }
  await page.goto('about:blank'); await page.goto(link); await page.click('.iv-foot a');
  await expect(page.locator('#tkMsg')).toHaveValue(/Tuesday hikers \(Ana\)/);
});

test('an invitation cannot carry markup, links or nonsense', async ({ page }) => {
  await page.goto('/your-group.html');
  const hash = await page.evaluate(() => EnkiamaInvite.pack({ g: '<img src=x onerror=alert(1)>', b: 'A', w: 99, y: 1, l: -4, k: 999, n: 9e9, m: 0, t: 'pay at https://bad.example/now please' }));
  await page.goto('/invite.html#' + hash); await page.reload();
  expect(await page.locator('.iv-card img').count()).toBe(1);
  await expect(page.locator('.iv-words')).toHaveText('pay at  please');
  await expect(page.locator('.iv-card')).not.toContainText(/undefined|NaN|999/);
  await page.goto('about:blank'); await page.goto('/invite.html#broken');
  await expect(page.locator('.iv-empty')).toBeVisible(); await expect(page.locator('.iv-read')).toBeHidden();
});

test('the table seats as many as are coming', async ({ page }) => {
  await page.goto('/summer.html');
  for (const [n, cars] of [[1, '1'], [6, '1'], [7, '2'], [10, '2']]) {
    await page.locator('.tb input').fill(String(n));
    await expect(page.locator('.tb .seat:not(.host):not(.off)')).toHaveCount(n);
    await expect(page.locator('.tb-facts dd').first()).toHaveText(cars);
  }
});

test('films on the place pages are silent and stop when asked', async ({ page }) => {
  for (const p of ['serengeti', 'manyara']) {
    await page.goto(`/${p}.html`); const f = page.locator('.fm').first();
    await f.scrollIntoViewIfNeeded();
    expect(await page.locator('.fm video').evaluateAll(a => a.every(v => v.muted && !v.autoplay))).toBe(true);
    // the browser in CI has no H.264, so look for the request to load, not for moving pictures
    await expect(f.locator('video').first()).toHaveAttribute('src', /assets\/video\//);
    await expect(f.locator('button')).toHaveText('Pause');
    await f.locator('button').click(); await expect(f.locator('button')).toHaveText('Play');
    expect(await f.locator('video').first().evaluate(v => v.paused)).toBe(true);
  }
});

test('each new film stays light', () => {
  const fs = require('fs'), d = require('path').join(__dirname, '..', 'assets', 'video');
  for (const [f, max] of [['enkiama-car', .9e6], ['serengeti-gate', 1.7e6], ['july9-0820', 1.3e6], ['july9-1057', 1.3e6], ['july9-1102', 1.3e6], ['bird-1136', 1.3e6], ['rift-road', 1.2e6]]) expect(fs.statSync(`${d}/${f}.mp4`).size, f).toBeLessThan(max);
});
