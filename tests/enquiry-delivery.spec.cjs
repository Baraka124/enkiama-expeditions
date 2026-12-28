const { test, expect } = require('@playwright/test');

// An enquiry is the business. The page may say "received" only when it was.
const API = 'https://trhwjbavwiiqujcsjppo.supabase.co/rest/v1/';

async function stub(page, table, status) {
  const sent = [];
  await page.route('**/*', async route => {
    const req = route.request(), url = req.url();
    if (url.startsWith('http://127.0.0.1:4173') || url.startsWith('data:')) return route.continue();
    if (url.startsWith(API + table) && req.method() === 'POST') {
      sent.push(req.postDataJSON());
      return route.fulfill({ status, body: '', headers: { 'access-control-allow-origin': '*' } });
    }
    if (url.startsWith(API) && req.method() === 'OPTIONS') {
      return route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' } });
    }
    return route.abort('blockedbyclient');
  });
  return sent;
}

test('begin: a saved enquiry is confirmed', async ({ page }) => {
  const sent = await stub(page, 'enquiries', 201);
  await page.goto('/begin.html');
  await page.fill('#lfEmail', 'traveller@gmail.com');
  await page.fill('#lfMsg', 'Two of us, September, first time in Tanzania.');
  await page.click('#lfSend'); await page.click('.rc-go');
  await expect(page.locator('#lfThanks')).toBeVisible();
  expect(sent).toHaveLength(1);
  expect(sent[0].contact).toBe('traveller@gmail.com');
});

test('begin: a failed save is never shown as received, and keeps the words', async ({ page }) => {
  await stub(page, 'enquiries', 500);
  await page.goto('/begin.html');
  await page.fill('#lfEmail', 'traveller@gmail.com');
  await page.fill('#lfMsg', 'Two of us, September, first time in Tanzania.');
  await page.click('#lfSend'); await page.click('.rc-go');
  await expect(page.locator('.rc-read')).toContainText('did not reach us');
  await expect(page.locator('#lfThanks')).toBeHidden();
  await expect(page.locator('#lfMsg')).toHaveValue(/September/);
  await expect(page.locator('.rc-go')).toBeEnabled();
  await expect(page.locator('.rc-read [data-wa]')).toHaveAttribute('data-wa-text', /September/);
});

test('companions: a contact is required, and failure is honest', async ({ page }) => {
  await stub(page, 'companions', 500);
  await page.goto('/companions.html');
  await page.fill('#scJourney', 'Serengeti and Zanzibar, slowly, in February.');
  await page.click('#scSend'); await expect(page.locator('#scContactMsg')).toContainText('We need your email address');
  await page.fill('#scContact', 'traveller@gmail.com');
  await page.click('#scSend'); await page.click('.rc-go');
  await expect(page.locator('.rc-read')).toContainText('did not reach us');
  await expect(page.locator('#scThanks')).toBeHidden();
  await expect(page.locator('#scJourney')).toHaveValue(/Zanzibar/);
});
