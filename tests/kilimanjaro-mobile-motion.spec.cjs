const { test, expect } = require('@playwright/test');

test.describe('Phase 29B · Kilimanjaro mobile and motion stability', () => {
  test('small scroll jitter does not oscillate the reading header', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/kilimanjaro-route.html?route=machame', { waitUntil: 'domcontentloaded' });
    // The page jumps to #routes once fonts and layout settle; measure only after it has landed.
    await page.waitForLoadState('load');
    await expect.poll(async () => {
      const a = await page.evaluate(() => scrollY); await page.waitForTimeout(250);
      return a === await page.evaluate(() => scrollY);
    }).toBe(true);

    // Direct hash landings intentionally keep the reading header visible until
    // real user intent is detected. Release that landing lock before testing
    // directional hysteresis rather than relying on programmatic scroll alone.
    await page.locator('body').dispatchEvent('pointerdown'); await page.evaluate(() => window.scrollTo({ top: 600, behavior: 'instant' })); await page.waitForTimeout(150); await page.evaluate(() => window.scrollBy(0, -60)); await page.waitForTimeout(150);

    await page.evaluate(() => window.scrollBy(0, 12));
    await page.waitForTimeout(80);
    await expect(page.locator('#ehBar')).not.toHaveClass(/km-yield/);

    await page.evaluate(() => window.scrollBy(0, 22));
    await page.waitForTimeout(120);
    await expect(page.locator('#ehBar')).toHaveClass(/km-yield/);

    await page.evaluate(() => window.scrollBy(0, -12));
    await page.waitForTimeout(80);
    await expect(page.locator('#ehBar')).toHaveClass(/km-yield/);

    await page.evaluate(() => window.scrollBy(0, -22));
    await page.waitForTimeout(120);
    await expect(page.locator('#ehBar')).not.toHaveClass(/km-yield/);
  });

  for (const path of [
    '/kilimanjaro.html',
    '/kilimanjaro-route.html?route=northern-circuit'
  ]) {
    test('390px containment: '+path, async ({ page }) => {
      await page.setViewportSize({ width:390,height:844 });
      await page.goto(path,{waitUntil:'domcontentloaded'});
      await page.waitForTimeout(150);
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(1);
    });
  }

  test('reduced motion disables smooth document scrolling', async ({ browser }) => {
    const context=await browser.newContext({ reducedMotion:'reduce', viewport:{width:390,height:844} });
    const page=await context.newPage();
    await page.goto('/kilimanjaro.html',{waitUntil:'domcontentloaded'});
    const behavior=await page.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior);
    expect(behavior).toBe('auto');
    await context.close();
  });
});
