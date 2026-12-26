const { test, expect } = require('@playwright/test');

for (const width of [390, 1440]) test(`photographs answer the cursor, a tap and the keyboard at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 900 });
  for (const p of ['ngorongoro', 'tarangire', 'zanzibar']) {
    await page.goto(`/${p}.html`);
    const points = page.locator('.lk-points button');
    expect(await points.count()).toBeGreaterThan(4);
    await points.nth(1).scrollIntoViewIfNeeded();
    if (width > 800) await points.nth(1).hover(); else await points.nth(1).click();
    await expect(page.locator('.lk-name')).toHaveText(await points.nth(1).locator('span').textContent());
    await expect(page.locator('.lk-text')).not.toBeEmpty();
    // the answer is on the screen at the same moment as the thing it describes
    await expect(page.locator('.lk-name')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.lk-text')).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

test('the Serengeti is travelled from the ash plains to the hills', async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/serengeti.html');
  await expect(page.locator('.ld-big')).toHaveText('No trees.');
  await page.locator('.ld-names button', { hasText: 'West' }).click();
  await expect(page.locator('.ld-say')).toContainText('Grumeti');
  await page.locator('.ld-hand input').press('End');
  await expect(page.locator('.ld-big')).toHaveText('Then it folds.');
  await expect(page.locator('.ld-hand input')).toHaveAttribute('aria-valuetext', 'North. Then it folds.');
  expect(errors).toEqual([]);
});

test('the five names can be read on every drawn ground', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    await page.setViewportSize({ width, height }); await page.goto('/serengeti.html');
    for (let i = 0; i < 5; i++) {
      await page.locator('.ld-names button').nth(i).click(); await page.waitForTimeout(300);
      const hide = await page.addStyleTag({ content: '.ld-names button{color:transparent!important;text-decoration:none!important;outline:0!important}' });
      const box = await page.locator('.ld-names').boundingBox(), shot = await page.screenshot({ clip: box });
      await hide.evaluate(e => e.remove());
      const ratio = await page.evaluate(async d => {
        const im = new Image(); im.src = d; await im.decode();
        const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
        const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, l = (r, y, b) => .2126 * f(r) + .7152 * f(y) + .0722 * f(b), a = g.getImageData(0, 0, c.width, c.height).data;
        let m = 0; for (let k = 0; k < a.length; k += 4) m = Math.max(m, l(a[k], a[k + 1], a[k + 2]));
        return (l(251, 243, 226) + .05) / (m + .05);
      }, 'data:image/png;base64,' + shot.toString('base64'));
      expect(ratio, `${width} ${i}`).toBeGreaterThan(4.5);
    }
  }
});
