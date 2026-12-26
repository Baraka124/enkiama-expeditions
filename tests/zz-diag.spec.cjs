const { test } = require('@playwright/test');
for (const kill of ['none', 'ro', 'contain', 'plan']) test('diag ' + kill, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  if (kill === 'ro') await page.addInitScript(() => { const R = window.ResizeObserver; window.ResizeObserver = class { observe() {} disconnect() {} unobserve() {} }; });
  await page.goto('/index.html');
  if (kill === 'contain') await page.addStyleTag({ content: '.gz-page{container-type:normal!important}' });
  if (kill === 'plan') await page.addStyleTag({ content: '.gz-plan,.gz-small{display:none!important}' });
  const out = await page.evaluate(async () => {
    document.querySelectorAll('img').forEach(i => { i.loading = 'eager'; });
    for (let y = 0; y < document.documentElement.scrollHeight; y += 633) { scrollTo(0, y); await new Promise(r => setTimeout(r, 18)); }
    document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, 60);
    const o = [navigator.userAgent.match(/Chrome\/\S+/)[0]];
    for (let i = 0; i < 10; i++) { await new Promise(r => setTimeout(r, 200)); o.push([Math.round(scrollY), document.documentElement.scrollHeight, document.querySelector('.gz-side').offsetHeight, document.querySelector('.gz-page').offsetHeight].join('/')); }
    let n = 0; await Promise.race([new Promise(r => { (function f() { n++; requestAnimationFrame(f); })(); }), new Promise(r => setTimeout(r, 1000))]); o.push('raf ' + n); return o.join(' ');
  });
  console.log('DIAG', kill, out);
});
