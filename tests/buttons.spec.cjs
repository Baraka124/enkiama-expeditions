const { test, expect } = require('@playwright/test');
const PLACES = ['arusha', 'great-rift', 'mahale', 'manyara', 'ngorongoro', 'nyerere', 'ruaha', 'serengeti', 'stonetown', 'tarangire', 'zanzibar', 'kilimanjaro'];

test('the letter can start itself from what was read, in this tab only', async ({ page }) => {
  await page.goto('/ruaha.html'); await page.goto('/tarangire.html');
  await page.evaluate(() => { const r = document.querySelector('.sm input'); r.value = 8; r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); });
  await page.click('.eh-talk');
  await expect(page.locator('#tkTitle')).toHaveText('Write to Enkiama Expeditions');
  await page.click('.tk-help button');
  await expect(page.locator('#tkMsg')).toHaveValue('We have been reading about Ruaha and Tarangire, and thinking of September. We are ');
  expect(await page.evaluate(() => Object.keys(localStorage).filter(k => /trail/.test(k)))).toEqual([]);
});

test('an answer from a planner can be sent as it stands', async ({ page }) => {
  await page.goto('/tarangire.html');
  await page.waitForTimeout(300);
  await page.evaluate(() => document.querySelectorAll('.tg-q').forEach(g => g.querySelectorAll('button')[1].click()));
  await page.click('.ans-send');
  await expect(page.locator('#tkMsg')).toHaveValue(/About Tarangire\. We chose: .+ Your page answered: “.+” We are/);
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
