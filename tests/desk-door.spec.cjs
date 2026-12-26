const { test, expect } = require('@playwright/test');

test('the way to the desk shows only where someone has signed in', async ({ page }) => {
  await page.goto('/why.html');
  await expect(page.locator('.eh-talk')).toBeVisible();
  await expect(page.locator('.eh-desk')).toHaveCount(0);
  await page.evaluate(() => localStorage.setItem('sb-trhwjbavwiiqujcsjppo-auth-token', '{}'));
  for (const w of [360, 1280]) {
    await page.setViewportSize({ width: w, height: 740 }); await page.reload();
    await expect(page.locator('.eh-desk')).toBeVisible();
    await expect(page.locator('#ehTrigger')).toBeInViewport();
  }
});
