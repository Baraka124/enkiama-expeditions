const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const pages = fs.readdirSync(root).filter(f => f.endsWith('.html') && !/^(admin|404)/.test(f)), PLACES = ['tarangire', 'ngorongoro', 'zanzibar', 'serengeti', 'ruaha', 'kilimanjaro', 'stonetown'];
const all = [...pages, ...PLACES.map(p => `es/${p}.html`)];
// scrollTo() moves a page that a visitor cannot move. Only a wheel, a key and a finger prove anything.
const at = page => page.evaluate(() => Math.round(scrollY)), room = page => page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
const offline = page => page.route(u => !/127\.0\.0\.1|localhost/.test(u.hostname), r => r.abort());

for (let i = 0; i < 4; i++) test(`every page scrolls with a mouse wheel, part ${i + 1}`, async ({ page }) => {
  test.setTimeout(180_000); await offline(page); const stuck = [];
  for (const u of all.filter((_, k) => k % 4 === i)) {
    await page.goto('/' + u); await page.waitForTimeout(150); await page.waitForLoadState();
    if (await room(page).catch(() => 0) < 200) continue;
    await page.mouse.move(640, 420); let y = 0;
    for (let k = 0; k < 12 && y < 100; k++) { await page.mouse.wheel(0, 300); await page.waitForTimeout(80); y = await at(page).catch(() => 100); }
    if (y < 100) stuck.push(u);
  }
  expect(stuck).toEqual([]);
});

test('the places scroll with the keyboard', async ({ page }) => {
  test.setTimeout(90_000); await offline(page);
  for (const p of PLACES) { await page.goto(`/${p}.html`); await expect.poll(async () => { await page.keyboard.press('PageDown'); await page.waitForTimeout(400); return at(page); }, { message: p, timeout: 20_000 }).toBeGreaterThan(200); }
});

test('the places scroll under a finger, and stay still behind the open menu', async ({ browser }) => {
  test.setTimeout(240_000); const c = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, baseURL: test.info().project.use.baseURL }), page = await c.newPage(); await offline(page);
  const cdp = await c.newCDPSession(page), touch = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: 195, y }] });
  const swipe = async () => { await touch('touchStart', 650); for (let y = 620; y > 150; y -= 30) { await touch('touchMove', y); await page.waitForTimeout(16); } await touch('touchEnd'); };
  for (const p of PLACES) { await page.goto(`/${p}.html`, { waitUntil: 'load' }); await expect.poll(async () => { await swipe(); await page.waitForTimeout(300); return at(page); }, { message: p, timeout: 60_000 /* the runner draws the 3D mountain without a graphics card */ }).toBeGreaterThan(200); }
  await page.goto('/tarangire.html'); await page.click('#ehTrigger'); await page.waitForTimeout(700); const y = await at(page); await swipe(); await page.waitForTimeout(300); expect(Math.abs(await at(page) - y)).toBeLessThan(5);
  await c.close();
});
