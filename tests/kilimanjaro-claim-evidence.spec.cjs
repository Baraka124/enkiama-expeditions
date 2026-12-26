const { test, expect } = require('@playwright/test');

test.describe('Phase 28D · Kilimanjaro claim and evidence discipline', () => {
  test('public Kilimanjaro language describes inspectable provision', async ({ page }) => {
    await page.goto('/kilimanjaro.html', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#operations')).toContainText('We have not published these answers yet');
    await expect(page.locator('#operations')).toContainText('Six questions to ask anyone');
    await expect(page.locator('#operations')).not.toContainText('Premium mountain operations');
    await expect(page.locator('#formats')).not.toContainText('Best when');
  });

});
