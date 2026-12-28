const { test, expect } = require('@playwright/test');
const PAGES = ['index', 'why', 'how', 'begin', 'family', 'partners', 'journeys', 'stories', 'trip', 'faq', 'practical', 'terms', 'privacy'];

test('every Spanish page loads whole, fits, and leads back to its English twin', async ({ page }) => {
  test.setTimeout(120_000);
  const bad = [];
  page.on('pageerror', e => bad.push(e.message));
  page.on('response', r => { if (r.status() >= 400 && r.url().includes('127.0.0.1')) bad.push(r.url()); });
  for (const width of [360, 1440]) for (const p of PAGES) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto(`/es/${p}.html`);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    expect(await page.locator('.mn-rest .lang').getAttribute('href')).toBe(`../${p}.html`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${p} ${width}`).toBeLessThanOrEqual(0);
  }
  expect(bad).toEqual([]);
});

test('the Gazeti is written in Spanish and its map is drawn in its own place', async ({ page }) => {
  await page.goto('/es/index.html');
await page.evaluate(() => { const f = document.querySelector('#paper form').elements; for (const [k, x] of [['name', 'Lucía'], ['people', '4'], ['when', '2027-07-24'], ['nights', '18']]) { f[k].value = x; f[k].dispatchEvent(new Event('input', { bubbles: true })); } });
  await expect(page.locator('.gz-head')).toHaveText('Cuatro salen hacia Tanzania.');
  await expect(page.locator('.gz-for')).toHaveText('Un ejemplar, para Lucía');
  await page.locator('.gz-walk').evaluate(w => { w.value = 10; w.dispatchEvent(new Event('input', { bubbles: true })); });
  await expect(page.locator('.gz-moon h4')).toHaveText('Esta noche no hay luna.');
  await expect(page.locator('#paper')).not.toContainText(/undefined|NaN/);
  expect(await page.locator('.gz-fig svg path').count()).toBe(8);
  await expect(page.locator('.gz-line')).toHaveText(/Somos .*\. Aterrizamos el .* y tenemos /);
  await page.click('.gz-send');
  await expect(page.locator('#tkTitle')).toHaveText('Escribe a Enkiama Expeditions');
  await expect(page.locator('#tkMsg')).toHaveValue(/Cuatro personas, dieciocho noches desde el sábado 24 de julio de 2027, con llegada por la mañana/);
});

test('the letter answers in Spanish and nothing is lost when sending fails', async ({ page }) => {
  await page.route('**/rest/v1/**', r => r.fulfill({ status: 500, body: '' }));
  await page.goto('/es/why.html');
  await page.evaluate(() => EnkiamaTalk.open());
  await page.click('.tk-form .tk-send');
  await expect(page.locator('#tkErr')).toContainText('Elige una palabra o dos');
  await page.fill('#tkMsg', 'Somos cuatro, en julio.'); await page.fill('#tkMail', 'ana@gmail.com');
  await page.click('.tk-form .tk-send'); await page.click('.rc-go');
  await expect(page.locator('.rc-read')).toContainText('no nos ha llegado');
  await expect(page.locator('#tkMsg')).toHaveValue('Somos cuatro, en julio.');
});

test('drawing a journey and choosing a month lead to pages that exist', async ({ page }) => {
  await page.goto('/es/index.html');
  await page.locator('.yr-months button').nth(8).click();
  await expect(page.locator('#seasonMonth')).toHaveText('Septiembre');
  expect(await page.locator('#seasonDraw').evaluate(a => new URL(a.href).pathname)).toBe('/es/your-journey.html');
  await page.click('.hk-go');
  await expect(page).toHaveURL(/127\.0\.0\.1:\d+\/es\/your-journey\.html#1/);
});
