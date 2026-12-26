const { test, expect } = require('@playwright/test');
test('tests and previews are never counted as visitors', async ({ page }) => {
  const sent = []; await page.route('**/rest/v1/page_views*', r => { sent.push(r.request().url()); return r.fulfill({ status: 201, body: '' }); });
  await page.goto('/index.html'); await page.goto('/album.html'); await page.waitForTimeout(2500);
  expect(sent).toEqual([]);
});
