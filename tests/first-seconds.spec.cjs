const { test, expect } = require('@playwright/test');
const API = 'https://trhwjbavwiiqujcsjppo.supabase.co/rest/v1/';

for (const [utc, light, words] of [['20:30', 'night', 'It is 23:30 in Tanzania. The camp is asleep.'], ['03:30', 'dawn', 'It is 6:30 in Tanzania. The sun is coming up'], ['09:30', 'day', 'It is 12:30 in Tanzania. Too hot for the lions.'], ['15:50', 'dusk', 'It is 18:50 in Tanzania. The sun has just gone.']])
  test(`the mountain stands in the light of ${words.slice(6, 11).trim()}`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(`2026-12-26T${utc}:00Z`));
    await page.goto('/index.html');
    await expect(page.locator('#home')).toHaveAttribute('data-light', light);
    await expect(page.locator('#hkNow')).toContainText(words);
  });

for (const status of [201, 500]) test(`a letter from somebody who is back, when saving answers ${status}`, async ({ page }) => {
  const sent = [];
  await page.route(API + '**', r => { if (r.request().method() === 'POST' && r.request().url().includes('letters')) sent.push(r.request().postDataJSON()); return r.fulfill({ status, body: '', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } }); });
  await page.goto('/barua.html');
  await page.click('#bSend'); await expect(page.locator('#bSay')).toContainText('A sentence or two'); expect(sent).toHaveLength(0);
  await page.fill('#bLetter', 'The morning nobody spoke in the car.');
  await page.click('#bSend'); await expect(page.locator('#bSay')).toContainText('We need your email address');
  await page.fill('#bMail', 'ana@gmail.com'); await page.click('#bSend'); await expect(page.locator('.rc-read')).toContainText('it stays private'); await page.click('.rc-go');
  if (status === 201) { await expect(page.locator('#bThanks')).toBeVisible(); expect(sent[0]).toMatchObject({ letter: 'The morning nobody spoke in the car.', contact: 'ana@gmail.com', consent_to_publish: false }); }
  else { await expect(page.locator('.rc-read')).toContainText('did not reach us'); await expect(page.locator('#bLetter')).toHaveValue(/nobody spoke/); await expect(page.locator('.rc-go')).toBeEnabled(); }
});
