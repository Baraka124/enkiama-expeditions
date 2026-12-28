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

test('menu: every name stands beside its own line, and none covers another', async ({ page }) => {
  for (const [width, height] of [[1120, 700], [1280, 640], [1440, 900], [1920, 1000], [2560, 1300]]) for (const at of ['/why.html', '/es/why.html']) {
    await page.setViewportSize({ width, height }); await page.goto(at); await page.click('#ehTrigger'); await page.waitForTimeout(500);
    const bad = await page.evaluate(() => {
      const L = [...document.querySelectorAll('.mn-places a')].map(a => [a.textContent, a.getBoundingClientRect()]), out = [];
      L.forEach(([t, r], i) => { if (!r.width || r.right > innerWidth + 1) out.push(t + ' outside'); L.slice(i + 1).forEach(([u, q]) => { if (r.left < q.right && q.left < r.right && r.top + 6 < q.bottom && q.top + 6 < r.bottom) out.push(t + ' on ' + u); }); });
      if (document.querySelectorAll('.mn-lead g').length !== 12) out.push('lines'); return out;
    });
    expect(bad, `${at} ${width}x${height}`).toEqual([]);
  }
});

test('menu on a phone: the name in the middle is the place in the picture', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/why.html'); await page.click('#ehTrigger');
  await expect(page.locator('.mn-places a.on')).toHaveText('Kilimanjaro');
  await page.evaluate(() => { const r = document.querySelector('.mn-places ul'), a = r.querySelector('[data-place=ruaha]'); r.scrollTo({ left: a.offsetLeft - r.offsetLeft - (r.clientWidth - a.offsetWidth) / 2, behavior: 'instant' }); });
  await expect(page.locator('.mn-places a.on')).toHaveText('Ruaha'); await expect(page.locator('.mn-pin.on')).toHaveAttribute('data-place', 'ruaha');
});
