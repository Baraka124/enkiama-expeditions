const { test, expect } = require('@playwright/test');
/* A drawn journey: the way on is on the first screen, and sending takes an address and one more look. */
const API = 'https://trhwjbavwiiqujcsjppo.supabase.co/rest/v1/';
async function api(page) {
  const sent = [];
  await page.route(u => !/127\.0\.0\.1|localhost/.test(u.hostname), r => r.abort());
  await page.route(API + '**', r => { if (r.request().method() === 'POST' && !/page_views/.test(r.request().url())) sent.push(r.request().postDataJSON()); return r.fulfill({ status: 201, body: '', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } }); });
  return sent;
}
for (const [width, height] of [[390, 760], [1366, 768]]) test(`from the first screen to a sent letter at ${width}px`, async ({ page }) => {
  const sent = await api(page); await page.setViewportSize({ width, height }); await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/your-journey.html#1129100~Ana+%26+Luis'); await expect(page.locator('#yjBar')).toBeInViewport(); await expect(page.locator('#yjBarSay')).toHaveText('Two weeks in September');
  await page.click('#yjBarSend'); await expect(page.locator('#send')).toBeInViewport(); await expect(page.locator('#yjBar')).not.toBeInViewport(); expect(page.url()).toContain('#1129100');
  await page.selectOption('.yj-pick [data-k="who"]', 'family'); await expect(page.locator('#yjWho')).toHaveValue('Ana & Luis');
  await page.click('.yj-check'); await expect(page.locator('#yjErr')).not.toBeEmpty(); expect(sent).toHaveLength(0);
  await page.fill('#yjMail', 'ana@gmail.com'); await page.click('.yj-check'); await expect(page.locator('.rc-read')).toContainText('Nothing has been sent yet.'); await expect(page.locator('.rc-read blockquote')).toContainText('We have two weeks in September.'); expect(sent).toHaveLength(0);
  await page.click('.rc-back'); await expect(page.locator('#yjText')).toBeVisible(); await page.click('.yj-check'); await page.click('.rc-go');
  await expect(page.locator('#yjDone')).toContainText('One last step, Ana & Luis: open your email.'); expect(sent).toHaveLength(1);
  expect(sent[0]).toMatchObject({ contact: 'ana@gmail.com', name: 'Ana & Luis', answer_by: 'email', source_page: 'begin' }); expect(sent[0].composed_journey).toContain('Journey they drew: Arusha'); expect(sent[0].composed_journey).toContain('your-journey.html#');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
for (const es of ['', 'es/']) test(`a kept journey waits on the home page, until it is forgotten ${es}`, async ({ page }) => {
  const sent = await api(page); await page.setViewportSize({ width: 390, height: 760 }); await page.goto(`/${es}index.html`); await expect(page.locator('#hkKept')).toBeHidden();
  await page.goto(`/${es}your-journey.html#1129100`); await page.click('#yjBarKeep'); await expect(page.locator('#yjBarKeep')).toHaveAttribute('aria-pressed', 'true');
  await page.goto(`/${es}index.html`); await expect(page.locator('#hkKept a')).toHaveText(es ? 'El viaje que guardasteis: dos semanas en septiembre' : 'The journey you kept: two weeks in September');
  await page.click('#hkKept a'); await expect(page).toHaveURL(/your-journey\.html#1129100$/); await page.goBack(); await page.click('#hkKept button'); await expect(page.locator('#hkKept')).toBeHidden(); await page.reload(); await expect(page.locator('#hkKept')).toBeHidden(); expect(sent).toHaveLength(0);
});
test('the bar never covers the days', async ({ page }) => {
  await api(page); await page.setViewportSize({ width: 390, height: 760 }); await page.goto('/your-journey.html#1129100'); await page.evaluate(() => { const d = document.querySelector('#days'); scrollTo({ top: d.offsetTop + d.offsetHeight / 2, behavior: 'instant' }); });
  await expect.poll(() => page.evaluate(() => document.querySelector('.yj-ticks').getBoundingClientRect().bottom <= document.querySelector('.yj-bar').getBoundingClientRect().top + 1)).toBe(true);
});
