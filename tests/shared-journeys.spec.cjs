const { test, expect } = require('@playwright/test');
const API = 'https://trhwjbavwiiqujcsjppo.supabase.co/rest/v1/';
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
const ID = '11111111-1111-4111-8111-111111111111';

async function stub(page) {
  const sent = [];
  await page.route(API + '**', r => {
    const q = r.request();
    if (q.method() === 'POST') { sent.push([q.url().slice(API.length), q.postDataJSON()]); return r.fulfill({ status: 201, body: '', headers: cors }); }
    if (q.method() === 'GET' && q.url().includes('open_journeys')) return r.fulfill({ json: [{ id: ID, slug: 'slow-north', name: 'A slow north', season: 'February', program: 'group', travellers: 4, places: 2, nights: 9, languages: ['Spanish', 'English'], route: ['Tarangire', 'Serengeti'], description: '<b>Slowly</b>' }], headers: cors });
    return r.fulfill({ status: 200, body: '', headers: cors });
  });
  return sent;
}

test('an open journey says who is going, has its own link, and a letter about it is kept with it', async ({ page }) => {
  const sent = await stub(page);
  await page.goto('/companions.html#journey-slow-north');
  const j = page.locator('#journey-slow-north');
  await expect(j).toContainText('4 people are going. 2 places are free. They speak Spanish and English.');
  await expect(j).toContainText('<b>Slowly</b>');
  await expect(j).toBeInViewport();
  await j.getByText('Ask about this journey').click();
  await page.fill('#tkMail', 'ana@gmail.com');
  await page.click('.tk-form .tk-send'); await page.click('.rc-go');
  await expect(page.locator('.tk-done')).toBeVisible();
  const [table, row] = sent.find(s => !s[0].startsWith('page_views'));
  expect(table).toBe('journey_interest');
  expect(row).toMatchObject({ journey_id: ID, program: 'group', contact: 'ana@gmail.com' });
  expect(row.words).toContain('A slow north');
});

test('group pages ask to join; the general letter stays an enquiry', async ({ page }) => {
  const sent = await stub(page);
  for (const [path, program] of [['/summer.html', 'summer'], ['/climb-together.html', 'climb'], ['/es/together.html', 'group']]) {
    await page.goto(path);
    await expect(page.locator(`main [data-talk-program="${program}"]`)).toHaveCount(program === 'summer' ? 2 : 1);
  }
  await page.goto('/summer.html');
  await page.locator('main [data-talk-program]').first().click();
  await page.keyboard.press('Escape');
  await page.locator('.eh-talk').click();
  await page.fill('#tkMsg', 'A question'); await page.fill('#tkMail', 'ana@gmail.com');
  await page.click('.tk-form .tk-send'); await page.click('.rc-go');
  await expect(page.locator('.tk-done')).toBeVisible();
  expect(sent.filter(s => !s[0].startsWith('page_views')).map(s => s[0])).toEqual(['enquiries']);
});
