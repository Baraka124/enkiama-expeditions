const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');


test('Kilimanjaro atlas remains contained and readable at 390px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/kilimanjaro.html', { waitUntil: 'domcontentloaded' });

  const metrics = await page.evaluate(() => ({
    viewport: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    panel: document.querySelector('#kmRoutePanel').getBoundingClientRect(),
    register: document.querySelector('#kmRouteNav').getBoundingClientRect(),
  }));

  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.viewport + 2);
  expect(metrics.panel.right).toBeLessThanOrEqual(metrics.viewport + 1);
  expect(metrics.panel.left).toBeGreaterThanOrEqual(-1);
  expect(metrics.register.right).toBeLessThanOrEqual(metrics.viewport + 1);
});


test('capture Kilimanjaro visual diagnostics', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1792, height: 1000 });
  await page.goto('/kilimanjaro.html', { waitUntil: 'networkidle' });
  await page.screenshot({
    path: testInfo.outputPath('kilimanjaro-desktop-full.png'),
    fullPage: true,
  });
  await page.locator('#routes').screenshot({
    path: testInfo.outputPath('kilimanjaro-desktop-atlas.png'),
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/kilimanjaro.html', { waitUntil: 'networkidle' });
  await page.screenshot({
    path: testInfo.outputPath('kilimanjaro-mobile-full.png'),
    fullPage: true,
  });
  await page.locator('#routes').screenshot({
    path: testInfo.outputPath('kilimanjaro-mobile-atlas.png'),
  });
});


test('27F carries mountain composer direction into Begin without repetition', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/kilimanjaro.html#mountain-composer', { waitUntil: 'networkidle' });

  await page.locator('.km-question[data-key="days"] button[data-v="8"]').click();
  await page.locator('.km-question[data-key="priority"] button[data-v="acclimatisation"]').click();
  await page.locator('.km-question[data-key="experience"] button[data-v="first"]').click();
  await page.locator('.km-question[data-key="camp"] button[data-v="camping"]').click();

  await expect(page.locator('#kmResult h3')).toHaveText('8-day Lemosho');
  await expect(page.locator('#kmResult .km-result__continue')).toBeVisible();

  const stored = await page.evaluate(() => JSON.parse(sessionStorage.getItem('enkiama.kilimanjaro.direction')));
  expect(stored.type).toBe('kilimanjaro_route_direction');
  expect(stored.recommended.slug).toBe('lemosho');
  expect(stored.alternative.slug).toBe('northern-circuit');
  expect(stored.labels.days).toBe('8 mountain days');
  expect(stored.labels.priority).toBe('Acclimatisation');
  expect(stored.labels.experience).toBe('First high-altitude trek');
  expect(stored.labels.camp).toBe('Camping');
  expect(stored.score).toBeUndefined();

  await page.locator('#kmResult .km-result__continue').click();
  await page.waitForURL(/begin\.html\?kilimanjaro=direction/);

  await expect(page.locator('#beginHeroIssue')).toHaveText('Your Kilimanjaro direction');
  await expect(page.locator('#lfCarried')).toBeVisible();
  await expect(page.locator('#lfCarriedTitle')).toHaveText('8-day Lemosho');
  await expect(page.locator('#lfCarriedRoute')).toContainText('Lemosho · compare Northern Circuit');
  await expect(page.locator('#lfCarriedMeta span')).toHaveCount(4);
  await expect(page.locator('#lfCarriedReturn')).toHaveAttribute('href','kilimanjaro.html#mountain-composer');
  await expect(page.locator('#lfMsg')).toHaveValue('');
  await expect(page.locator('#lfMsgLabel')).toContainText('who is climbing');
});

test('27F serializes Kilimanjaro direction through the existing enquiry schema', async ({ page }) => {
  let saved = null;
  await page.route('https://trhwjbavwiiqujcsjppo.supabase.co/rest/v1/enquiries', async route => {
    saved = JSON.parse(route.request().postData() || '{}');
    await route.fulfill({ status: 201, body: '' });
  });

  await page.goto('/kilimanjaro.html#mountain-composer', { waitUntil: 'networkidle' });
  await page.locator('.km-question[data-key="days"] button[data-v="8"]').click();
  await page.locator('.km-question[data-key="priority"] button[data-v="acclimatisation"]').click();
  await page.locator('.km-question[data-key="experience"] button[data-v="first"]').click();
  await page.locator('.km-question[data-key="camp"] button[data-v="camping"]').click();
  await page.locator('#kmResult .km-result__continue').click();
  await page.waitForURL(/begin\.html\?kilimanjaro=direction/);

  await page.locator('#lfEmail').fill('traveller@gmail.com');
  await page.locator('#lfMsg').fill('We are considering late August and would like to understand the preparation sequence.');
  await page.locator('#lfSend').click(); await page.click('.rc-go');

  await expect.poll(() => saved).not.toBeNull();
  expect(saved.source_page).toBe('begin');
  expect(saved.composed_journey).toContain('KILIMANJARO_DIRECTION_V1');
  expect(saved.composed_journey).toContain('Recommended: Lemosho | 8 days | preferred');
  expect(saved.composed_journey).toContain('Alternative: Northern Circuit | 9 days');
  expect(saved.composed_journey).toContain('Acclimatisation');
  expect(saved).not.toHaveProperty('kilimanjaro_direction');
});


test('27G public metadata contains no unverified legacy Kilimanjaro claims', async ({ page }) => {
  await page.goto('/kilimanjaro.html', { waitUntil: 'domcontentloaded' });

  const head = await page.locator('head').innerText().catch(() => '');
  const html = await page.locator('head').evaluate(node => node.innerHTML);

  expect(html).not.toMatch(/crew paid fairly and named/i);
  expect(html).not.toMatch(/fairly paid, fairly loaded/i);
  expect(html).not.toMatch(/matched to your fitness, time and season/i);
  expect(html).not.toMatch(/ethical, unhurried kilimanjaro climb/i);

  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /seven real routes/i
  );
});

test('27G flagship remains composed on a short 1366x650 laptop', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 650 });
  await page.goto('/kilimanjaro.html', { waitUntil: 'networkidle' });

  const metrics = await page.evaluate(() => ({
    viewport: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    atlas: document.querySelector('#routes')?.getBoundingClientRect(),
    operations: document.querySelector('#operations')?.getBoundingClientRect(),
    composer: document.querySelector('#mountain-composer')?.getBoundingClientRect(),
  }));

  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.viewport + 2);
  expect(metrics.atlas.right).toBeLessThanOrEqual(metrics.viewport + 1);
  expect(metrics.operations.right).toBeLessThanOrEqual(metrics.viewport + 1);
  expect(metrics.composer.right).toBeLessThanOrEqual(metrics.viewport + 1);

  await page.locator('#mountain-composer').scrollIntoViewIfNeeded();
  await expect(page.locator('#mountain-composer .km-question')).toHaveCount(4);
  await expect(page.locator('#kmResult')).toBeVisible();
});

test('27G flagship remains readable in 844x390 mobile landscape', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('/kilimanjaro.html', { waitUntil: 'networkidle' });

  const metrics = await page.evaluate(() => ({
    viewport: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.viewport + 2);

  await page.locator('#routes').scrollIntoViewIfNeeded();
  await expect(page.locator('#kmRouteNav .km-route')).toHaveCount(7);
});

test('27G route catalogue failure degrades without breaking the flagship shell', async ({ page }) => {
  await page.route('**/data/kilimanjaro-routes.json', route =>
    route.fulfill({ status: 503, contentType: 'application/json', body: '{}' })
  );
  await page.goto('/kilimanjaro.html', { waitUntil: 'domcontentloaded' });

  await expect(page.locator('#kmRouteNav')).toContainText('Route catalogue could not be loaded.');
  await expect(page.locator('.ki-name')).toBeVisible();
  await expect(page.locator('#mountain-composer')).toBeVisible();
});

test('27G route dossier exposes a clear fallback when route data fails', async ({ page }) => {
  await page.route('**/data/kilimanjaro-routes.json', route =>
    route.fulfill({ status: 503, contentType: 'application/json', body: '{}' })
  );
  await page.goto('/kilimanjaro-route.html?route=lemosho', { waitUntil: 'domcontentloaded' });

  await expect(page.locator('#routePage')).toBeHidden();
  await expect(page.locator('#routeError')).toBeVisible();
  await expect(page.locator('#routeError')).toContainText('could not be loaded');
});

test('27G short landscape lets the Kilimanjaro header scroll away instead of cutting content', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('/kilimanjaro.html', { waitUntil: 'networkidle' });

  const position = await page.locator('#ehBar').evaluate(el => getComputedStyle(el).position);
  expect(position).toBe('absolute');

  await page.locator('#routes').scrollIntoViewIfNeeded();
  const headerBox = await page.locator('#ehBar').boundingBox();
  expect(headerBox).not.toBeNull();
  expect(headerBox.y + headerBox.height).toBeLessThanOrEqual(1);
});

test('27G Kilimanjaro Begin intro acknowledges the carried route instead of restarting discovery', async ({ page }) => {
  await page.goto('/kilimanjaro.html#mountain-composer', { waitUntil: 'networkidle' });
  await page.locator('.km-question[data-key="days"] button[data-v="8"]').click();
  await page.locator('.km-question[data-key="priority"] button[data-v="acclimatisation"]').click();
  await page.locator('.km-question[data-key="experience"] button[data-v="first"]').click();
  await page.locator('.km-question[data-key="camp"] button[data-v="camping"]').click();
  await page.locator('#kmResult .km-result__continue').click();
  await page.waitForURL(/begin\.html\?kilimanjaro=direction/);

  await expect(page.locator('#lfIntroTitle')).toHaveText('When, and who is climbing?');
  await expect(page.locator('#lfIntroCopy')).toContainText('Your route is attached');
  await expect(page.locator('#lfIntroCopy')).not.toContainText('the route can wait');
});


test('28A composer hash returns as a composed section rather than under the masthead', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto('/kilimanjaro.html#mountain-composer', { waitUntil: 'networkidle' });
  await expect(page.locator('.ki-real')).toHaveCount(1, { timeout: 20000 }); await page.waitForTimeout(400);

  const top = await page.locator('#mountain-composer h2').evaluate(el => el.getBoundingClientRect().top);
  expect(top).toBeGreaterThanOrEqual(70);
  expect(top).toBeLessThan(320);
  await expect(page.locator('#mountain-composer .km-question')).toHaveCount(4);
});

test('28A route dossier decision frame is dense, non-sticky and four-across on desktop', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/kilimanjaro-route.html?route=lemosho', { waitUntil: 'networkidle' });

  const state = await page.evaluate(() => {
    const grid = document.querySelector('.route-grid').getBoundingClientRect();
    const aside = document.querySelector('.route-aside');
    const stat = document.querySelector('.route-stat').getBoundingClientRect();
    const stats = [...document.querySelectorAll('.route-stat')].map(el => el.getBoundingClientRect());
    const distinctRows = [...new Set(stats.map(r => Math.round(r.top)))];
    return {
      gridHeight: grid.height,
      asidePosition: getComputedStyle(aside).position,
      firstStatHeight: stat.height,
      rows: distinctRows.length
    };
  });

  expect(state.asidePosition).not.toBe('sticky');
  expect(state.rows).toBe(2);
  expect(state.gridHeight).toBeLessThan(470); // readable 14–15px labels since December 2026
  expect(state.firstStatHeight).toBeLessThan(210);
});

test('28A route dossier trims billboard-scale body sections without losing readability', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/kilimanjaro-route.html?route=lemosho', { waitUntil: 'networkidle' });

  const metrics = await page.evaluate(() => ({
    routeSections: [...document.querySelectorAll('.route-section')].map(el => el.getBoundingClientRect().height),
    intelligenceRows: [...document.querySelectorAll('.route-intelligence article')].map(el => el.getBoundingClientRect().height),
    compareHeight: document.querySelector('.route-compare').getBoundingClientRect().height
  }));

  for (const height of metrics.routeSections) expect(height).toBeLessThan(500);
  for (const height of metrics.intelligenceRows) expect(height).toBeLessThan(350);
  expect(metrics.compareHeight).toBeLessThan(620);
});

test('28A route density remains contained at 390px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/kilimanjaro-route.html?route=lemosho', { waitUntil: 'networkidle' });

  const geometry = await page.evaluate(() => ({
    viewport: innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    gridRight: document.querySelector('.route-grid').getBoundingClientRect().right,
    compareRight: document.querySelector('.route-compare').getBoundingClientRect().right
  }));

  expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.viewport + 2);
  expect(geometry.gridRight).toBeLessThanOrEqual(geometry.viewport + 1);
  expect(geometry.compareRight).toBeLessThanOrEqual(geometry.viewport + 1);
});

test('28A capture reading-flow release surfaces', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/kilimanjaro.html#routes', { waitUntil: 'networkidle' });
  await page.waitForTimeout(220);
  await page.screenshot({
    path: testInfo.outputPath('28a-routes-anchor-desktop.png'),
    fullPage: false
  });

  await page.goto('/kilimanjaro-route.html?route=lemosho', { waitUntil: 'networkidle' });
  await page.locator('.route-grid').screenshot({
    path: testInfo.outputPath('28a-route-decision-desktop.png')
  });
  await page.locator('.route-intelligence').screenshot({
    path: testInfo.outputPath('28a-route-intelligence-desktop.png')
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/kilimanjaro.html#routes', { waitUntil: 'networkidle' });
  await page.waitForTimeout(220);
  await page.screenshot({
    path: testInfo.outputPath('28a-routes-anchor-mobile.png'),
    fullPage: false
  });
});


test('28B all seven Kilimanjaro routes expose the shared five-part mountain shape', async () => {
  const catalogue = require('../data/kilimanjaro-routes.json');
  expect(catalogue.routes).toHaveLength(7);

  const keys = ['opening','traverse','convergence','summit','descent'];
  for (const route of catalogue.routes) {
    expect(route.mountain_shape).toBeTruthy();
    expect(Object.keys(route.mountain_shape)).toEqual(keys);
    for (const key of keys) {
      expect(route.mountain_shape[key].label).toBeTruthy();
      expect(route.mountain_shape[key].note).toBeTruthy();
      expect(route.mountain_shape[key].note.length).toBeGreaterThan(20);
    }
  }
});

test('28B full route dossier renders mountain-shape intelligence from the same data source', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/kilimanjaro-route.html?route=lemosho', { waitUntil: 'networkidle' });

  await expect(page.locator('.route-mountain-shape')).toBeVisible();
  await expect(page.locator('.route-shape-part')).toHaveCount(5);
  await expect(page.locator('.route-shape-part[data-shape="opening"] strong')).toHaveText('Forest opening');
  await expect(page.locator('.route-shape-part[data-shape="convergence"] strong')).toHaveText('Southern Circuit');
  await expect(page.locator('.route-shape-part[data-shape="summit"] strong')).toHaveText('Barafu');
});

test('28B mountain-shape system remains contained at 390px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/kilimanjaro-route.html?route=northern-circuit', { waitUntil: 'networkidle' });

  const geometry = await page.evaluate(() => ({
    viewport: innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    shapeRight: document.querySelector('.route-mountain-shape').getBoundingClientRect().right,
    parts: document.querySelectorAll('.route-shape-part').length
  }));

  expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.viewport + 2);
  expect(geometry.shapeRight).toBeLessThanOrEqual(geometry.viewport + 1);
  expect(geometry.parts).toBe(5);
});

test('28B capture mountain intelligence surfaces', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/kilimanjaro.html#routes', { waitUntil: 'networkidle' });
  await page.waitForTimeout(180);
  await page.locator('#kmRoutePanel').screenshot({
    path: testInfo.outputPath('28b-atlas-mountain-shape-desktop.png')
  });

  await page.goto('/kilimanjaro-route.html?route=lemosho', { waitUntil: 'networkidle' });
  await page.locator('.route-mountain-shape').screenshot({
    path: testInfo.outputPath('28b-dossier-mountain-shape-desktop.png')
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/kilimanjaro-route.html?route=northern-circuit', { waitUntil: 'networkidle' });
  await page.locator('.route-mountain-shape').screenshot({
    path: testInfo.outputPath('28b-dossier-mountain-shape-mobile.png')
  });
});


test('28B route dossier header yields during mountain-shape reading', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/kilimanjaro-route.html?route=northern-circuit', { waitUntil: 'networkidle' });

  const shapeY = await page.locator('.route-mountain-shape').evaluate(el => el.offsetTop + 120);
  await page.evaluate(y => window.scrollTo(0, y), shapeY);
  await page.waitForTimeout(180);

  await expect(page.locator('.route-nav')).toHaveClass(/km-yield/);

  const overlap = await page.evaluate(() => {
    const nav = document.querySelector('.route-nav').getBoundingClientRect();
    const head = document.querySelector('.route-mountain-shape__head').getBoundingClientRect();
    return Math.min(nav.bottom, head.bottom) - Math.max(nav.top, head.top);
  });
  expect(overlap).toBeLessThanOrEqual(0);
});
