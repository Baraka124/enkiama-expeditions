const { test, expect } = require('@playwright/test');

test('the way to the desk shows only where someone has signed in, and never in the header', async ({ page }) => {
  await page.goto('/why.html');
  await expect(page.locator('.eh-talk')).toBeVisible();
  await expect(page.locator('.eh-desk,.ef-desk')).toHaveCount(0);
  await page.evaluate(() => localStorage.setItem('sb-trhwjbavwiiqujcsjppo-auth-token', '{}'));
  for (const w of [360, 1280]) {
    await page.setViewportSize({ width: w, height: 740 }); await page.reload();
    await expect(page.locator('#ehBar a[href="/admin.html"]')).toHaveCount(0);
    await page.click('#ehTrigger'); await expect(async () => { await page.locator('.mn-rest .eh-desk').scrollIntoViewIfNeeded({ timeout: 2000 }); await expect(page.locator('.mn-rest .eh-desk')).toBeInViewport({ timeout: 1000 }); }).toPass({ timeout: 20000 }); await page.keyboard.press('Escape');
    await page.locator('.ef-desk').scrollIntoViewIfNeeded(); await expect(page.locator('.ef-desk')).toBeInViewport();
  }
});

// the logo, the letter and the menu never touch, on any phone, in either language
for (const u of ['index', 'kilimanjaro', 'kilimanjaro-route', 'ruaha', 'es/index', 'es/kilimanjaro', 'es/ruaha']) test(`the header has air on every phone, ${u}`, async ({ page }) => {
  test.setTimeout(150000);   // the mountain redraws at every width, and GitHub has no graphics card
  await page.addInitScript(() => localStorage.setItem('sb-trhwjbavwiiqujcsjppo-auth-token', '{}')); await page.goto('/' + u + '.html');
  for (const w of [320, 344, 360, 375, 390, 414, 430, 768, 1024]) for (const y of [0, 600]) {
    await page.setViewportSize({ width: w, height: 800 }); await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await page.waitForTimeout(60);
    const gaps = await page.evaluate(() => { const r = [...document.querySelectorAll('#ehBar>*')].filter(e => e.offsetWidth).map(e => (e.id === 'ehTrigger' && innerWidth <= 480 && e.querySelector('.eh-mark')) || e).map(e => e.getBoundingClientRect()).sort((a, b) => a.left - b.left), g = r.slice(1).map((b, i) => Math.round(b.left - r[i].right)); return [Math.min(...g), Math.round(r[0].left), Math.round(innerWidth - r[r.length - 1].right)]; });
    expect(gaps[0], `gap at ${w}, scrolled ${y}`).toBeGreaterThanOrEqual(16); expect(Math.min(gaps[1], gaps[2])).toBeGreaterThanOrEqual(12);
  }
});
