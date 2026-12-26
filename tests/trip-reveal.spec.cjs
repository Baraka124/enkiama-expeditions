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
    await page.click('#yjTalk');
    await expect(page.locator('.tk-with span')).toContainText('The journey you drew goes with it: Arusha to');
    await page.locator('.tk-x').click();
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

test('the journey is travelled on the map, and every stop says what to expect', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/your-journey.html#1019000');
  await expect(page.locator('.tm-chart .tm-water')).toHaveCount(7);
  await expect(page.locator('#yjPlate h2')).toHaveText('Arusha', { timeout: 6000 });
  await expect(page.locator('.yj-card-when')).toContainText('On the road to Tarangire', { timeout: 12000 });
  await expect(page.locator('.tm-ride')).toHaveClass(/on/);
  await expect(page.locator('#yjPlate h2')).toHaveText('Tarangire', { timeout: 12000 });
  await page.locator('#yjLine button').last().click();
  await expect(page.locator('#yjPlate h2')).toHaveText('Zanzibar');
  await expect(page.locator('#yjPlate')).toContainText('Nungwi');
  await expect(page.locator('.tm-shot')).toHaveCount(0);                 // no photograph stretched over the country
  for (const li of await page.locator('.yj-stop').all()) expect(await li.locator('.yj-expect li').count()).toBeGreaterThan(2);
});

test('with reduced motion the whole route is there at once and the names still turn the card', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/your-journey.html#1328010');
  await expect(page.locator('#yjPlate h2')).toHaveText('Kilimanjaro foothills');
  await page.locator('#yjLine button').last().click();
  await expect(page.locator('#yjPlate h2')).toHaveText('Serengeti');
});
