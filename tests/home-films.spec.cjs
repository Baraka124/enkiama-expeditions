const { test, expect } = require('@playwright/test');
const fs = require('fs'), path = require('path');
const films = p => p.evaluate(() => [...document.querySelectorAll('.fr video')].map(v => ({ src: v.src, muted: v.muted, paused: v.paused })));

test('the morning films wait, stay silent and stop with one button', async ({ page }) => {
  await page.goto('/index.html');
  expect((await films(page)).every(v => !v.src && v.muted)).toBe(true);
  await page.locator('#morning .fr-row').scrollIntoViewIfNeeded();
  await expect.poll(async () => (await films(page)).filter(v => v.src).length).toBeGreaterThan(0);
  await page.locator('.fr-stop').click();
  await expect(page.locator('.fr-stop')).toHaveText('Play the films');
  expect((await films(page)).every(v => v.paused)).toBe(true);
});

test('nothing moves for people who asked for less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/index.html');
  await page.locator('#morning .fr-row').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  expect((await films(page)).every(v => !v.src)).toBe(true);
  await expect(page.locator('.fr-stop')).toHaveText('Play the films');
});

test('four films together stay light', () => {
  const d = path.join(__dirname, '..', 'assets', 'video');
  expect(fs.readdirSync(d).filter(f => f.startsWith("morning")).reduce((n, f) => n + fs.statSync(path.join(d, f)).size, 0)).toBeLessThan(3.6e6);
});
