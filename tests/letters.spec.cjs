const { test, expect } = require('@playwright/test');
const API = 'https://trhwjbavwiiqujcsjppo.supabase.co/rest/v1/';
async function api(page) {
  const sent = [];
  await page.route(API + '**', r => { if (r.request().method() === 'POST' && !/page_views/.test(r.request().url())) sent.push(r.request().postDataJSON()); return r.fulfill({ status: 201, body: '', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } }); });
  return sent;
}

test.describe('from a phone in Spain', () => {
  test.use({ timezoneId: 'Europe/Madrid', viewport: { width: 390, height: 844 }, hasTouch: true });

  test('three taps and an address are a letter, on one screen', async ({ page }) => {
    const sent = await api(page); await page.goto('/index.html'); await page.click('.eh-talk');
    expect(await page.evaluate(() => { const d = document.querySelector('.tk'); return document.querySelector('.tk-form .tk-send').getBoundingClientRect().bottom - innerHeight; })).toBeLessThanOrEqual(0);
    const s = page.locator('.tk .st-pick select');
    await s.nth(0).selectOption('2'); await s.nth(1).selectOption('September'); await s.nth(2).selectOption('as');
    await page.fill('#tkMail', 'ana@gmail.com'); await page.locator('.tk input[value=whatsapp]').check({ force: true });
    await expect(page.locator('#tkPhone')).toHaveValue('+34 ');
    await page.fill('#tkPhone', '600 111 222'); await page.click('.tk-form .tk-send'); await page.click('.rc-go');
    await expect(page.locator('.tk-done p').first()).toContainText('We have sent an email to');
    expect(sent[0].message).toBe('We are two people, thinking of September. Most of all, we want the animals and the sea.\n\nAnswer by: WhatsApp, +34 600 111 222');
    expect(sent[0]).toMatchObject({ contact: 'ana@gmail.com', phone: '+34 600 111 222' });
  });

  test('a choice made in one letter is there in the next, and gone once it is sent', async ({ page }) => {
    const sent = await api(page); await page.goto('/index.html'); await page.click('.eh-talk');
    await page.locator('.tk .st-pick select').first().selectOption('5'); await page.goto('/begin.html');
    await expect(page.locator('#lfForm .st-pick').first()).toContainText('five people');
    await page.click('#lfSend'); await expect(page.locator('#lfReady')).toContainText('We need your email address');
    await page.fill('#lfEmail', 'ana@gmail.com'); await page.click('#lfSend'); await page.click('.rc-go'); await expect(page.locator('#lfThanks')).toBeVisible();
    expect(sent[0]).toMatchObject({ message: 'We are five people.', contact: 'ana@gmail.com', answer_by: 'email', phone: null });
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
  await page.fill('#tkMail', 'ana@gmail.com'); await page.click('.tk-form .tk-send'); await expect(page.locator('.rc-read')).toContainText('Todavía no se ha enviado nada'); await page.click('.rc-go'); await expect(page.locator('.tk-done')).toBeVisible();
  expect(sent[0].message).toContain('Somos una familia con niños, pensando en agosto. Sobre todo, queremos el Kilimanjaro.');
});

test('how they like to sleep is asked only after the rest, and never needed', async ({ page }) => {
  const sent = await api(page); await page.setViewportSize({ width: 390, height: 844 }); await page.goto('/index.html'); await page.click('.eh-talk'); const s = page.locator('.tk .st-pick select');
  await expect(page.locator('.tk .st-pick').nth(3)).toBeHidden(); await s.nth(0).selectOption('2'); await s.nth(1).selectOption('June'); await s.nth(2).selectOption('a'); await expect(page.locator('.tk .st-pick').nth(3)).toBeVisible();
  await s.nth(3).selectOption('special'); await page.fill('#tkMail', 'ana@gmail.com'); await page.click('.tk-form .tk-send'); await page.click('.rc-go'); await expect(page.locator('.tk-done')).toBeVisible();
  expect(sent[0].message).toContain('Most of all, we want the animals. At night, we would like somewhere special.');
});
