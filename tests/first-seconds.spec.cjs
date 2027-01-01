const { test, expect } = require('@playwright/test');
const API = 'https://trhwjbavwiiqujcsjppo.supabase.co/rest/v1/';

for (const [utc, light, words] of [['20:30', 'night', 'It is 23:30 in Tanzania. The camp is asleep.'], ['03:30', 'dawn', 'It is 6:30 in Tanzania. The sun is coming up'], ['09:30', 'day', 'It is 12:30 in Tanzania. Too hot for the lions.'], ['15:50', 'dusk', 'It is 18:50 in Tanzania. The sun has just gone.']])
  test(`the mountain stands in the light of ${words.slice(6, 11).trim()}`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(`2026-12-26T${utc}:00Z`));
    await page.goto('/index.html');
    await expect(page.locator('#home')).toHaveAttribute('data-light', light);
    await expect(page.locator('#hkNow')).toContainText(words);
  });

test('the Gazeti is an example until it is touched, and can be walked night by night', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('.gz-kind')).toHaveText('An example edition');
  /* it is the journey of the sentence above, and follows it */
  await expect(page.locator('#gzNights')).toHaveValue('13'); await expect(page.locator('#gzWhen')).toHaveValue(/-09-0\d$/);
  await page.selectOption('#hkMonth', '2'); await page.selectOption('#hkTime', '1'); await expect(page.locator('#gzWhen')).toHaveValue(/-02-0\d$/); await expect(page.locator('#gzNights')).toHaveValue('9'); await expect(page.locator('#seasonMonth')).toHaveText('February');
  await page.locator('.yr-months button').nth(7).click(); await expect(page.locator('#hkMonth')).toHaveValue('8'); await expect(page.locator('#gzWhen')).toHaveValue(/-08-0\d$/); await expect(page.locator('#seasonDraw')).toHaveAttribute('href', 'your-journey.html#1118100');
  await expect(page.locator('.gz-kind')).toHaveText('An example edition');
  await page.locator('.gz-walk').evaluate(w => { w.value = 2; w.dispatchEvent(new Event('input', { bubbles: true })); });
  await expect(page.locator('.gz-night')).toHaveText(/^Night 2, .* All of you: /);
  await page.locator('#gzPeople').selectOption('5'); await page.locator('#gzNights').selectOption('17'); await page.locator('select[name=climb]').selectOption('2');
  await page.locator('.gz-walk').evaluate(w => { w.value = 6; w.dispatchEvent(new Event('input', { bubbles: true })); });
  await expect(page.locator('.gz-night')).toHaveText(/^Night 6, .* 2 of you: Kilimanjaro, 4,673 m\. 3 of you: Moshi, 900 m\.$/);
  const when = await page.locator('#gzWhen').inputValue(); await page.selectOption('#hkMonth', '1'); await expect(page.locator('#gzWhen')).toHaveValue(when); /* theirs now, so the sentence leaves it alone */
  await expect(page.locator('.gz-kind')).toHaveText('Tomorrow’s news, today');
  await expect(page.locator('.gz-ex')).toHaveText('This edition is yours.');
  await expect(page.locator('#paper')).not.toContainText('Selela');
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
