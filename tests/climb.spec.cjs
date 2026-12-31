const { test, expect } = require('@playwright/test');
/* climb.html: one climb, written in its own link. */
const offline = page => page.route(u => !/127\.0\.0\.1|localhost/.test(u.hostname), r => r.abort());

test('names, a route and a morning become a link that opens their climb', async ({ page }) => {
  test.setTimeout(120_000); await offline(page); const errors = []; page.on('pageerror', e => errors.push(e.message)); await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/climb.html'); await expect(page.locator('#cmRoute option')).toHaveCount(7); await page.click('#cmForm button'); await expect(page.locator('#cmMsg')).toContainText('at least one name');
  await page.fill('#cmNames', "Marta & Tom O'Neill"); await page.selectOption('#cmRoute', 'machame'); await page.fill('#cmTop', '2028-02-10');
  await expect(page.locator('#cmSaid')).toContainText('You start walking on Saturday 5 February and are down on Friday 11 February.');
  await page.click('#cmForm button'); await expect(page.locator('h1.ki-name')).toHaveText("Marta & Tom O'Neill", { timeout: 40_000 }); expect(page.url()).toMatch(/#machame\/2028-02-10\/Marta%20%26%20Tom%20O%27Neill$/);
  await expect(page.locator('.ki-step')).toHaveCount(8, { timeout: 40_000 }); await expect(page.locator('.ki-night-out')).toContainText('10 February 2028'); await expect(page.locator('.ki-word')).toHaveCount(0);
  await expect(page.locator('.ki-pick')).toBeHidden(); await expect(page.locator('#cmDoor')).toBeHidden(); await expect(page.locator('#cmAsk')).toHaveAttribute('data-talk-topic', /Machame, reaching the top on Thursday,? 10 February 2028/);
  await page.click('#cmChange'); await expect(page.locator('#cmNames')).toHaveValue("Marta & Tom O'Neill"); await expect(page.locator('#cmRoute')).toHaveValue('machame'); await expect(page.locator('#cmTop')).toHaveValue('2028-02-10');
  expect(errors).toEqual([]);
});

test('the names never leave the browser, and nothing in a link is obeyed', async ({ page }) => {
  test.setTimeout(90_000); const asked = []; await page.route(u => !/127\.0\.0\.1/.test(u.hostname), r => { asked.push(r.request().url() + (r.request().postData() || '')); r.abort(); }); page.on('request', r => asked.push(r.url().split('#')[0]));
  await page.goto('/climb.html#lemosho/2028-02-10/' + encodeURIComponent('Zorana<img src=x onerror=alert(1)> https://bad.example')); await expect(page.locator('h1.ki-name')).toContainText('Zorana<img', { timeout: 40_000 });
  expect(await page.locator('h1.ki-name img').count()).toBe(0); await expect(page.locator('h1.ki-name')).not.toContainText('bad.example'); expect(asked.filter(u => /Zorana/.test(u))).toEqual([]);
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex, nofollow'); expect(await (await page.request.get('/sitemap.xml')).text()).not.toContain('climb.html');
  for (const bad of ['lemosho/2028-02-31/Ana', 'nowhere/2028-02-10/Ana', 'lemosho/2028-02-10/%', '%%%']) { await page.goto('about:blank'); await page.goto('/climb.html#' + bad); await expect(page.locator('#cmDoor')).toBeVisible(); await expect(page.locator('#cmRoute option')).toHaveCount(7); await expect(page.locator('#cmClimb')).toBeHidden(); }
});

test('in Spanish the climb speaks to all of them, and the rains are mentioned', async ({ page }) => {
  test.setTimeout(90_000); await offline(page); await page.goto('/es/climb.html#lemosho/2028-04-20/Ana%20y%20Luis'); await expect(page.locator('.ki-step')).toHaveCount(9, { timeout: 40_000 });
  await expect(page.locator('.ki-ours')).toHaveText('Esta es vuestra mañana, Ana y Luis.'); await expect(page.locator('.ki-night-out')).toContainText('lluvias largas');
  const left = await page.evaluate(() => { const o = [], w = document.createTreeWalker(document.querySelector('main'), 4); while (w.nextNode()) { const e = w.currentNode.parentElement; if (!/STYLE|SCRIPT/.test(e.tagName) && !e.closest('[hidden],.ki-pick,.ki-date-l,.ki-moons')) o.push(w.currentNode.data.trim()); } return o.filter(s => /\b(the|and|with|your|when|see|night|days?|from|you|sunrise|moon)\b/i.test(s)); }); expect(left).toEqual([]);
});

test('the night chosen on the mountain page goes along', async ({ page }) => {
  test.setTimeout(90_000); await offline(page); await page.goto('/kilimanjaro.html?route=rongai&top=2028-02-10'); await expect(page.locator('.ki-own')).toHaveAttribute('href', 'climb.html#rongai/2028-02-10/', { timeout: 30_000 });
  await page.goto('/climb.html#rongai/2028-02-10/'); await expect(page.locator('#cmRoute')).toHaveValue('rongai'); await expect(page.locator('#cmTop')).toHaveValue('2028-02-10');
});
