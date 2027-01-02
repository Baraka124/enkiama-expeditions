const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
/* the live site, from disk: it answers to /climb and to /climb.html, as GitHub Pages does */
async function live(page) {
  const lost = [], counted = [];
  await page.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'enkiama.com') { if (/page_views/.test(u.pathname) && r.request().method() === 'POST') counted.push(r.request().postDataJSON().path); return r.fulfill({ status: 200, contentType: 'application/json', body: '[]', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } }); }
    let f = path.join(ROOT, decodeURIComponent(u.pathname)); if (u.pathname.endsWith('/')) f += 'index.html'; else if (!path.extname(f)) f += '.html';
    if (!fs.existsSync(f)) { lost.push(u.pathname); return r.fulfill({ status: 404, body: '' }); }
    return r.fulfill({ status: 200, contentType: TYPE[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  return { lost, counted };
}
const PAGES = fs.readdirSync(ROOT).filter(f => f.endsWith('.html') && !/^(google|admin|desk|parks|reflections|404|(night|noche|routes|rutas|august|agosto)\.)/.test(f)).map(f => f.slice(0, -5));

test('every page opens without .html, in both languages, and leads only to pages that exist', async ({ page }) => {
  test.setTimeout(240000); const L = await live(page), wrong = [], known = new Set(PAGES.map(p => '/' + p)); known.add('/').add('/es/').add('/404');
  for (const p of PAGES) for (const at of ['/', '/es/']) {
    if (!fs.existsSync(path.join(ROOT, at, p + '.html'))) continue;
    await page.goto('https://enkiama.com' + at + p + '.html', { waitUntil: 'domcontentloaded' });
    const got = await page.evaluate(() => ({ here: location.pathname, canonical: (document.querySelector('link[rel=canonical]') || {}).href || '', links: [...document.querySelectorAll('a[href]')].map(a => new URL(EnkAddress(a.getAttribute('href')), location.href)).filter(u => u.hostname === 'enkiama.com').map(u => u.pathname) }));
    if (got.here !== (p === 'index' ? at : at + p)) wrong.push(p + ' stays at ' + got.here); if (/\.html/.test(got.canonical)) wrong.push(p + ' canonical ' + got.canonical);
    for (const l of new Set(got.links)) if (!known.has(l.replace(/^\/es\//, '/')) && !/^\/(assets|admin)/.test(l)) wrong.push(at + p + ' -> ' + l);
  }
  expect(wrong).toEqual([]); expect(L.lost.filter(x => !/favicon|cdn-cgi/.test(x))).toEqual([]);
});

test('old links arrive whole, links tidy themselves, and visits are counted under the same name', async ({ page }) => {
  test.setTimeout(90000); const L = await live(page);
  await page.addInitScript(() => { Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }); Object.defineProperty(Navigator.prototype, 'userAgent', { get: () => 'Mozilla/5.0 (Macintosh) Safari/605' }); });
  await page.goto('https://enkiama.com/prepare.html?a=1#lemosho/2027-09-15/Ana'); await expect(page).toHaveURL('https://enkiama.com/prepare?a=1#lemosho/2027-09-15/Ana'); await expect(page.locator('#ppWho')).toHaveText('Ana');
  await expect.poll(() => L.counted).toContain('/prepare.html');
  await page.locator('#ppNight').hover(); await expect(page.locator('#ppNight')).toHaveAttribute('href', 'summit-night#lemosho/2027-09-15/Ana');
  await page.locator('#ppChange').click(); await page.locator('#ppNames').fill('Luz'); await page.locator('#ppForm button').click(); await expect(page).toHaveURL('https://enkiama.com/prepare#lemosho/2027-09-15/Luz');
  await page.goto('https://enkiama.com/serengeti'); await expect(page.locator('a[href="serengeti.html"][aria-current="page"], a[href="serengeti"][aria-current="page"]').first()).toBeAttached();
  await page.locator('footer a[href="faq.html"]').click(); await expect(page).toHaveURL('https://enkiama.com/faq');
  await page.locator('footer a[href="index.html"]').first().click(); await expect(page).toHaveURL('https://enkiama.com/');
  await page.goto('https://enkiama.com/messages#k=abcdefabcdefabcdefabcdefabcdefab'); await page.locator('footer a.lang').click(); await expect(page).toHaveURL(/enkiama\.com\/es\/messages#k=abcdef/);
});

test('the desk keeps its exact address', async ({ page }) => {
  await live(page); await page.goto('https://enkiama.com/admin.html', { waitUntil: 'domcontentloaded' }); await expect(page).toHaveURL('https://enkiama.com/admin.html');
});
