const { test, expect } = require('@playwright/test');

test('the country name rises behind the summit and stays readable', async ({ page }) => {
  for (const [width, height] of [[360, 640], [390, 844], [820, 1180], [1366, 768], [1920, 1080], [2560, 1080]]) {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/index.html');
    const s = await page.evaluate(() => {
      const r = q => document.querySelector(q).getBoundingClientRect(), z = q => +getComputedStyle(document.querySelector(q)).zIndex;
      return { bar: r('#ehBar').bottom, word: r('.hk-word > span'), size: parseFloat(getComputedStyle(document.querySelector('.hk-word')).fontSize),
        rock: r('.hk-rock'), hero: r('#home'), foot: r('.hk-foot'), layers: [z('.hk-sky'), z('.hk-word'), z('.hk-rock'), z('.hk-foot')] };
    });
    const base = s.word.top + s.size * .97, capTop = base - s.size * .7;
    expect(s.layers).toEqual([...s.layers].sort((a, b) => a - b));
    expect(capTop, `letters clear the logo at ${width}`).toBeGreaterThan(s.bar - 24);
    expect(s.rock.top, `summit overlaps the letters at ${width}`).toBeLessThan(base);
    expect((base - s.rock.top) / s.size, `most of each letter shows at ${width}`).toBeLessThan(.3);
    expect(s.rock.left).toBeLessThanOrEqual(0);
    expect(s.rock.right).toBeGreaterThanOrEqual(width - 1);
    expect(s.rock.bottom, `mountain reaches the ground at ${width}`).toBeGreaterThan(s.hero.bottom - s.hero.height * .3);
  }
});

test('three answers on the first screen open that finished journey', async ({ page }) => {
  await page.goto('/index.html');
  await page.locator('#hkPull').selectOption({ label: 'the people' });
  await page.locator('#hkTime').selectOption({ label: 'ten days' });
  await page.locator('#hkMonth').selectOption({ label: 'October' });
  await expect(page.locator('.hk-letter p')).toContainText('the people');
  await page.getByRole('button', { name: 'Draw our journey' }).click();
  await expect(page).toHaveURL(/your-journey\.html#121a100$/);
  const a = await page.evaluate(() => EnkiamaTrip.decode(location.hash));
  expect([a.pull, a.time, a.month, a.pace, a.coast, a.who]).toEqual(['people', 'mid', 10, 'balanced', 'yes', 'couple']);
  await expect(page.locator('main')).toContainText('October');
});

test('every answer the first screen offers is one the engine understands', async ({ page }) => {
  await page.goto('/index.html');
  const codes = await page.evaluate(() => {
    const v = id => [...document.getElementById(id).options].map(o => o.value), out = [];
    v('hkPull').forEach(p => v('hkTime').forEach(t => v('hkMonth').forEach(m => out.push('1' + p + t + m + '100'))));
    return out;
  });
  expect(codes).toHaveLength(156);
  await page.goto('/your-journey.html');
  expect(await page.evaluate(list => list.filter(c => EnkiamaTrip.encode(EnkiamaTrip.decode('#' + c)) !== c), codes)).toEqual([]);
});

test('world scenes stack, and each one leads somewhere', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('.wd')).toHaveCount(5);
  const top = await page.evaluate(() => document.querySelector('.wd-stack').getBoundingClientRect().top + scrollY);
  await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), top + (await page.viewportSize()).height * 1.5);
  await expect.poll(() => page.evaluate(() => Math.round(document.querySelectorAll('.wd')[1].getBoundingClientRect().top))).toBe(0);
  for (const href of await page.locator('.wd-go a').evaluateAll(a => a.map(x => x.getAttribute('href')))) expect((await page.request.get('/' + href)).status()).toBe(200);
});
