const { test, expect } = require('@playwright/test');
const API = 'https://trhwjbavwiiqujcsjppo.supabase.co/rest/v1/';
async function api(page) {
  const sent = [];
  await page.route(API + '**', r => { if (r.request().method() === 'POST' && !/page_views/.test(r.request().url())) sent.push(r.request().postDataJSON()); return r.fulfill({ status: 201, body: '', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } }); });
  return sent;
}

test.describe('from a phone in Spain', () => {
  test.use({ timezoneId: 'Europe/Madrid', viewport: { width: 390, height: 844 }, hasTouch: true });

  test('three taps and a number are a letter, on one screen', async ({ page }) => {
    const sent = await api(page); await page.goto('/index.html'); await page.click('.eh-talk');
    expect(await page.evaluate(() => { const d = document.querySelector('.tk'); return document.querySelector('.tk-form .tk-send').getBoundingClientRect().bottom - innerHeight; })).toBeLessThanOrEqual(0);
    const s = page.locator('.tk .st-pick select');
    await s.nth(0).selectOption('2'); await s.nth(1).selectOption('September'); await s.nth(2).selectOption('as');
    await expect(page.locator('#tkTo')).toHaveValue('+34 ');
    await page.fill('#tkTo', '600 111 222'); await page.click('.tk-form .tk-send');
    await expect(page.locator('.tk-done p').first()).toContainText('+34 600 111 222');
    expect(sent[0].message).toBe('We are two people, thinking of September. Most of all, we want the animals and the sea.\n\nAnswer by: WhatsApp');
    expect(sent[0].contact).toBe('+34 600 111 222');
  });

  test('a choice made in one letter is there in the next, and gone once it is sent', async ({ page }) => {
    const sent = await api(page); await page.goto('/index.html'); await page.click('.eh-talk');
    await page.locator('.tk .st-pick select').first().selectOption('5'); await page.goto('/begin.html');
    await expect(page.locator('#lfForm .st-pick').first()).toContainText('five people');
    await page.click('#lfSend'); await expect(page.locator('#lfReady')).toContainText('a way to reach you');
    await page.fill('#lfEmail', '600111222'); await page.click('#lfSend'); await expect(page.locator('#lfThanks')).toBeVisible();
    expect(sent[0]).toMatchObject({ message: 'We are five people.', contact: '+34 600111222' });
    await page.reload(); await expect(page.locator('#lfForm .st-pick').first()).toContainText('how many?');
  });

  test('the paper is near the top of the page where you write', async ({ page }) => {
    await page.goto('/begin.html'); expect(await page.locator('#lfForm').evaluate(e => e.getBoundingClientRect().top)).toBeLessThan(600);
  });
});

test('a question is only a question, and a month already named is not asked again', async ({ page }) => {
  await page.goto('/foundation.html'); await page.locator('main [data-talk]').last().click(); await expect(page.locator('.tk .st-say')).toBeHidden(); await page.keyboard.press('Escape');
  await page.goto('/tanzania.html'); await page.click('#wgAsk'); await expect(page.locator('.tk .st-pick').first()).toBeVisible(); await expect(page.locator('.tk .st-pick').nth(1)).toBeHidden();
});

test('in Spanish the sentence is Spanish', async ({ page }) => {
  const sent = await api(page); await page.goto('/es/zanzibar.html'); await page.click('.eh-talk');
  const s = page.locator('.tk .st-pick select'); await s.nth(0).selectOption('f'); await s.nth(1).selectOption('August'); await s.nth(2).selectOption('k');
  await page.fill('#tkTo', '+34 600 000 000'); await page.click('.tk-form .tk-send'); await expect(page.locator('.tk-done')).toBeVisible();
  expect(sent[0].message).toContain('Somos una familia con niños, pensando en agosto. Sobre todo, queremos el Kilimanjaro.');
});
