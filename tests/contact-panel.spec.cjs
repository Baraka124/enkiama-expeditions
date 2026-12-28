const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');

async function api(page, status) {
  const sent = [];
  await page.route('**/rest/v1/**', r => {
    if (r.request().method() === 'POST' && /enquiries/.test(r.request().url())) sent.push(r.request().postDataJSON());
    return r.fulfill({ status: r.request().method() === 'POST' ? status.now : 200, body: '', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
  });
  return sent;
}

test('no page shows, links or publishes the phone number', () => {
  for (const f of fs.readdirSync(ROOT).filter(f => f.endsWith('.html') && f !== 'admin.html' && f !== 'desk.html'))
    expect(/659[\s.-]?447[\s.-]?627/.test(fs.readFileSync(path.join(ROOT, f), 'utf8')), f).toBe(false);
});

test.use({ timezoneId: 'UTC' });

for (const [width, height] of [[360, 640], [390, 844], [1366, 768]]) {
  test(`letter: checks, failure and arrival are honest at ${width}px`, async ({ page }) => {
    const status = { now: 500 }, sent = await api(page, status);
    await page.setViewportSize({ width, height });
    await page.goto('/ruaha.html');
    await page.click('.eh-talk');
    await expect(page.locator('.tk')).toBeVisible();
    await page.click('.tk-form .tk-send');
    await expect(page.locator('#tkErr')).toContainText('Choose a word or two');
    await page.fill('#tkMsg', 'Four friends, February.');
    await page.fill('#tkTo', '600111222');
    await page.click('.tk-form .tk-send');
    await expect(page.locator('#tkErr')).toContainText('country code');
    await page.fill('#tkTo', '+34 600 111 222');
    await page.fill('#tkName', 'Ana');
    await page.click('.tk-form .tk-send');
    await expect(page.locator('#tkErr')).toContainText('did not reach us');
    await expect(page.locator('#tkMsg')).toHaveValue('Four friends, February.');
    await expect(page.locator('.tk-done')).toBeHidden();
    status.now = 201;
    await page.click('.tk-form .tk-send');
    await expect(page.locator('.tk-done h2')).toHaveText('Asante, Ana. Your letter has arrived.');
    const row = sent[sent.length - 1];
    expect(row.contact).toBe('+34 600 111 222');
    expect(row.message).toContain('Answer by: WhatsApp');
    expect(row.composed_journey).toMatch(/Written from: .*Ruaha/);
    expect(await page.evaluate(() => { const d = document.querySelector('.tk'); return d.scrollWidth - d.clientWidth; })).toBeLessThanOrEqual(0);
  });
}

test('email answers need an email address', async ({ page }) => {
  await page.goto('/index.html');
  await page.click('.eh-talk');
  await page.fill('#tkMsg', 'Hello');
  await page.locator('.tk-how label').nth(1).click();
  await expect(page.locator('label[for=tkTo]')).toHaveText('Email address');
  await page.fill('#tkTo', 'ana@');
  await page.click('.tk-form .tk-send');
  await expect(page.locator('#tkErr')).toContainText('email address');
});

test('panel opens from the menu, closes with Escape and gives focus back', async ({ page }) => {
  await page.goto('/index.html');
  await page.click('#ehTrigger');
  await page.click('.mn-wa');
  await expect(page.locator('.tk')).toBeVisible();
  await expect(page.locator('#ehOverlay')).not.toHaveClass(/open/);
  await page.keyboard.press('Escape');
  await expect(page.locator('.tk')).toBeHidden();
  await expect(page.locator('#ehTrigger')).toBeFocused();
});

test('WhatsApp opens only when asked, with the words ready', async ({ page, context }) => {
  await context.route('https://wa.me/**', r => r.fulfill({ status: 200, body: 'ok' }));
  await page.goto('/index.html');
  await page.click('.eh-talk');
  const [tab] = await Promise.all([context.waitForEvent('page'), page.click('.tk-now a')]);
  expect(tab.url()).toMatch(/^https:\/\/wa\.me\/\d+\?text=Hello/);
});
