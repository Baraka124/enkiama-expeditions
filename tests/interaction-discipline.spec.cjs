const { test, expect } = require('@playwright/test');

const surfaces = [
  { path: 'trip.html?slug=july-five-travellers-2026', selector: '.eh-bar a[href]' },
  { path: 'kilimanjaro-route.html?route=machame', selector: '.route-nav a[href]' },
];

for (const surface of surfaces) {
  test(surface.path + ' keyboard focus', async ({ page }) => {
    await page.goto('/' + surface.path, { waitUntil: 'domcontentloaded' });
    const target = page.locator(surface.selector).first();
    await expect(target).toBeVisible();
    await target.focus();

    const focusStyle = await target.evaluate(el => {
      const s = getComputedStyle(el);
      return {
        outlineStyle: s.outlineStyle,
        outlineWidth: s.outlineWidth,
        outlineColor: s.outlineColor,
        outlineOffset: s.outlineOffset,
      };
    });

    expect(focusStyle.outlineStyle).not.toBe('none');
    expect(parseFloat(focusStyle.outlineWidth || '0')).toBeGreaterThan(0);
  });
}

