const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.route('**/*', r => r.request().url().startsWith('http://127.0.0.1') ? r.continue() : r.abort());
});

for (const width of [390, 1440]) {
  test(`six taps write a letter and open a personal journey at ${width}px`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', e => { if (!/ViewTransition/.test(e.message)) errors.push(e.message); });
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/compose.html');
    for (const [k, v] of [['pull', 'spectacle'], ['time', 'mid'], ['month', '9'], ['pace', 'slow'], ['coast', 'yes'], ['who', 'couple']]) {
      await page.click(`.tc-step.on [data-k="${k}"][data-v="${v}"]`);
    }
    await expect(page.locator('#tcLetter')).toHaveText('We are coming for the wildlife. We have ten days in September. We like to go slowly. We want to end at the ocean. There are two of us.');
    await page.fill('#tcNames', 'Ana & Luis');
    await page.click('.tc-sign button');
    await expect(page).toHaveURL(/your-journey\.html#1/);
    await expect(page.locator('h1#yjNames')).toHaveText('Ana & Luis');
    await expect(page.locator('#yjSub')).toHaveText('Ten days in September');
    await expect(page.locator('#yjTicks button')).toHaveCount(10);
    await expect(page.locator('#yjMoons li')).toHaveCount(30);
    const wa = decodeURIComponent(await page.locator('#yjWhats').getAttribute('href'));
    expect(wa).toContain('wa.me/34659447627');
    expect(wa).toContain('Ana & Luis');
    expect(wa).toMatch(/your-journey\.html#1/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test(`scrolling walks through the days at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/your-journey.html#1019000~Ana');
    const names = await page.locator('.yj-stop h2').allTextContents();
    for (const day of [1, 10]) {
      await page.locator('#yjTicks button').nth(day - 1).evaluate(b => b.click());
      await expect(page.locator('#yjTicks [aria-current]')).toHaveText(String(day));
      await expect(page.locator('.yj-stop.on h2')).toHaveText(day === 1 ? names[0] : names[names.length - 1]);
      await expect(page.locator('.yj-stop.on h2')).toBeInViewport();
    }
  });
}

test('changing one word redraws the journey and the link', async ({ page }) => {
  await page.goto('/your-journey.html#1129100~Ana+%26+Luis');
  const before = page.url();
  await page.selectOption('.yj-pick [data-k="time"]', 'short');
  await expect(page.locator('#yjTicks button')).toHaveCount(7);
  await expect(page.locator('#yjSub')).toHaveText('A week in September');
  expect(page.url()).not.toBe(before);
  await page.selectOption('.yj-pick [data-k="coast"]', 'maybe');
  await page.click('#yjBoth [data-ocean="0"]');
  await expect(page.locator('#yjLine')).not.toContainText('Zanzibar');
  await page.click('#yjBoth [data-ocean="1"]');
  await expect(page.locator('#yjLine')).toContainText('Zanzibar');
});

test('a damaged link explains itself', async ({ page }) => {
  await page.goto('/your-journey.html#1129');
  await expect(page.locator('#yjEmpty')).toBeVisible();
  await expect(page.locator('#yjEmpty a')).toHaveAttribute('href', 'compose.html');
});
