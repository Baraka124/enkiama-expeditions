const { test, expect } = require('@playwright/test');

/* The plan as a small book: every word of it, on pages that a printer can fold. */
const K = 'c'.repeat(32), long = 'Salís temprano y volvéis tarde. '.repeat(60).trim();
const B = { traveller_name: 'Ana <i>y</i> Tom', journey_title: 'La montaña y el mar', depart_date: '2099-07-10', return_date: '2099-07-15', status: 'accepted' };
const P = { version: 1, state: 'accepted', lang: 'es', note: 'Hola.\nEsta es la carta.', prices: 'full', price: 6000, deposit: 600, balance_due: '2099-05-01', currency: 'EUR', guide: 'Sadick.', who_answers: 'Enkiama.', included: ['Las camas'], not_included: ['Los vuelos'], if_plans_change: 'Escrito aquí.', people: [],
  days: [{ place: 'moshi', title: 'Aterrizáis.', words: 'Cena.', sleep: 'Una casa' }, { place: 'tarangire', title: 'Elefantes.', words: long, sleep: 'Un campamento', meals: 'Todas', img: 'baobab-elephants' }, { place: 'tarangire', title: 'Otra vez.', words: 'Más.', sleep: 'El mismo' }, { place: 'zanzibar', title: 'El mar.', words: 'Nada.', sleep: 'Una casa', fly: true }, { place: 'zanzibar', title: 'A casa.', words: 'Volvéis.', home: true }] };
async function open(page, plan = P) {
  await page.route('**/rest/v1/rpc/get_booking', r => r.fulfill({ json: [B] })); await page.route('**/rest/v1/rpc/get_proposal', r => r.fulfill({ json: plan }));
  await page.goto('/booklet.html?k=' + K); await page.waitForFunction(() => document.documentElement.dataset.ready, null, { timeout: 30000 });
}
test('booklet: all the words, inside the pages, in fours, and the price only when asked', async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message)); await open(page);
  const look = () => page.evaluate(() => ({ n: document.querySelectorAll('.pg').length, text: [...document.querySelectorAll('.pg')].map(p => p.textContent).join(' '), out: [...document.querySelectorAll('.in')].filter(e => e.scrollHeight > e.clientHeight + 1).length, wide: document.documentElement.scrollWidth - innerWidth }));
  let r = await look(); expect(r.n % 4).toBe(0); expect(r.out).toBe(0); expect(r.wide).toBeLessThanOrEqual(0);
  expect(r.text.split('Salís temprano y volvéis tarde.').length - 1).toBe(60); for (const w of ['Ana <i>y</i> Tom', 'Del 10 al 15 de julio de 2099.', 'Esta es la carta.', 'A casa.', 'Las camas', 'Los vuelos', 'enkiama.com']) expect(r.text).toContain(w);
  expect(r.text).not.toMatch(/6\.000/); expect(r.text).not.toContain(K); await page.check('#bkPrice'); await expect(page.locator('#bkPages')).toContainText('6.000'); r = await look(); expect(r.n % 4).toBe(0); expect(r.out).toBe(0);
  await expect(page.locator('#bkBack')).toHaveAttribute('href', /^journey(\.html)?\?k=c{32}$/); expect(errors).toEqual([]);
});
test('booklet: a hidden price stays hidden, a wrong link says so, and the page of the journey leads here', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await open(page, { ...P, prices: 'hidden', price: null }); await expect(page.locator('#bkPriceBox')).toBeHidden(); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.goto('/booklet.html'); await expect(page.locator('#bkSay h1')).toHaveText('This booklet needs its own link.');
  await page.goto('/journey.html#example'); await page.locator('#jyBookOpen').click(); await expect(page.locator('.cover h1')).toHaveText('Two old friends and a plain');
});
