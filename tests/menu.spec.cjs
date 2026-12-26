const { test, expect } = require('@playwright/test');

test('menu: choosing a place changes the view and stays there', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/index.html', { waitUntil: 'domcontentloaded' });
  await page.click('#ehTrigger');
  for (const [key, name] of [['tarangire', 'Tarangire'], ['mahale', 'Mahale'], ['zanzibar', 'Zanzibar']]) {
    await page.hover(`.mn-places a[data-place="${key}"]`);
    await page.waitForTimeout(150);
    await expect(page.locator('#mnName')).toHaveText(name);
    await expect(page.locator(`.mn-pin[data-place="${key}"]`)).toHaveClass(/on/);
  }
});

test('menu: photographs are not fetched until the menu needs them', async ({ page }) => {
  const asked = [];
  page.on('request', r => asked.push(r.url()));
  await page.goto('/faq.html', { waitUntil: 'load' });
  expect(asked.filter(u => /images\/(ruaha|tarangire|manyara)/.test(u))).toEqual([]);
});

for (const width of [360, 390, 768, 1024, 1440]) {
  test(`menu: every link is reachable without sideways scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/serengeti.html', { waitUntil: 'domcontentloaded' });
    await page.click('#ehTrigger');
    const menu = page.locator('#ehOverlay');
    expect(await menu.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
    await expect(menu.locator('a[href="serengeti.html"]')).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('#ehClose')).toBeFocused(); // the menu has settled
    const last = menu.locator('.mn-rest a').last();
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport();
    await expect(menu.locator('.mn-begin')).toHaveCSS('color', 'rgb(251, 243, 226)');
  });
}

test('keyboard focus reaches the menu even when it is slow to appear', async ({ page }) => {
  await page.goto('/begin.html');
  await page.addStyleTag({ content: '#ehOverlay{transition:none!important}#ehOverlay.late{visibility:hidden!important}' });
  await page.evaluate(() => {
    const ov = document.getElementById('ehOverlay');
    ov.classList.add('late');
    document.getElementById('ehTrigger').addEventListener('click', () => setTimeout(() => ov.classList.remove('late'), 450));
  });
  await page.locator('#ehTrigger').click();
  await expect(page.locator('#ehClose')).toBeFocused();
});
