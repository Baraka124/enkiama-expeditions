const { test, expect } = require('@playwright/test');
const PLACES = ['arusha', 'great-rift', 'mahale', 'manyara', 'ngorongoro', 'nyerere', 'ruaha', 'serengeti', 'stonetown', 'tarangire', 'zanzibar', 'kilimanjaro'];

test('the letter can start itself from what was read, in this tab only', async ({ page }) => {
  await page.goto('/ruaha.html'); await page.goto('/tarangire.html');
  await page.evaluate(() => { const r = document.querySelector('.sm input'); r.value = 8; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); });
  await page.click('.eh-talk');
  await expect(page.locator('#tkTitle')).toHaveText('Write to Enkiama Expeditions');
  await page.click('.tk-help button');
  await expect(page.locator('#tkMsg')).toHaveValue('We have been reading about Ruaha and Tarangire, and thinking of September. ');
  expect(await page.evaluate(() => Object.keys(localStorage).filter(k => /trail/.test(k)))).toEqual([]);
});

test('every place is drawn once, explained in four parts, and says who is with you', async ({ page }) => {
  const DRAWN = ['ngorongoro', 'tarangire', 'zanzibar', 'stonetown', 'ruaha', 'nyerere', 'mahale', 'arusha', 'great-rift'];
  for (const p of DRAWN) {
    await page.setViewportSize({ width: 1366, height: 800 }); await page.goto(`/${p}.html`);
    await expect(page.locator('.cp-cut svg[role=img]'), p).toHaveCount(1); await expect(page.locator('.cp-four li'), p).toHaveCount(4); await expect(page.locator('#with-you'), p).toContainText('How we look after you');
    expect(await page.locator('#stay .cp-lines li').count(), p).toBeGreaterThan(2);
    // no quiz, no tabs, no boxes: what there is to know is written
    expect(await page.locator('main [data-k], main [id$="Result"], main .pr').count(), p).toBe(0);
  }
  // on a phone the whole drawing goes by, from its first edge to its last, turning to the text that is being read
  test.setTimeout(120000); await page.setViewportSize({ width: 390, height: 844 });
  const read = i => page.evaluate(i => { const l = document.querySelectorAll('.cp-four li')[i]; scrollTo({ top: l.getBoundingClientRect().top + scrollY - 380, behavior: 'instant' }); }, i);
  const edge = k => page.evaluate(k => Math.round(document.querySelector('.cp-cut svg').getBoundingClientRect()[k]), k);
  for (const p of DRAWN) { await page.goto(`/${p}.html`); await read(0); await expect.poll(() => edge('left'), p).toBe(0); await expect.poll(async () => (await read(3), await page.waitForTimeout(700), Math.abs(await edge('right') - 390)), { message: p, timeout: 15000 }).toBeLessThan(3); }
});

test('an answer from the mountain can be sent as it stands', async ({ page }) => {
  for (const [l, send] of [['', 'Send us this answer'], ['es/', 'Envíanos esta respuesta']]) {
    await page.goto(`/${l}kilimanjaro.html`); await page.waitForTimeout(800);
    await page.evaluate(() => document.querySelectorAll('.km-question').forEach(q => q.querySelectorAll('button')[1].click()));
    await expect(page.locator('.ans-send')).toContainText(send);
  }
  await page.goto('/kilimanjaro.html'); await page.waitForTimeout(800);
  await page.evaluate(() => { document.querySelectorAll('.km-question').forEach(q => q.querySelectorAll('button')[1].click()); }); await page.waitForSelector('.ans-send', { state: 'attached' });
  await page.evaluate(() => document.querySelector('.ans-send').click());
  await expect(page.locator('#tkMsg')).toHaveValue(/About Kilimanjaro\. We chose: .+ Your page answered: “.+”/);
});

test('every place ends with a way to write, and nothing touches the edge of the screen', async ({ page }) => {
  for (const width of [390, 1440]) for (const p of [...PLACES, 'partners', 'society-and-culture']) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`/${p}.html`); await page.waitForTimeout(150);
    if (PLACES.includes(p)) await expect(page.locator('.end .end-go .e-flap, main > .hs-dark:not(.ki-gate) .hs-btn .e-flap')).toHaveCount(1);
    const bad = await page.evaluate(() => [...document.querySelectorAll('section :is(h2,h3,p),footer :is(a,p)')].filter(e => {
      if (e.closest('.sm-days,#ehOverlay,dialog') || !e.textContent.trim() || getComputedStyle(e).visibility === 'hidden') return false;
      const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect(); return r.width > 0 && r.left >= -1 && r.left < 12;
    }).map(e => e.textContent.trim().slice(0, 30)));
    expect(bad, `${p} ${width}`).toEqual([]);
  }
});
