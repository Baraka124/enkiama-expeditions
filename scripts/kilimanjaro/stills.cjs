/* The summit night in pictures, for devices that cannot draw it. With a server on 4199: node scripts/kilimanjaro/stills.cjs, then the webp are written from /tmp/night-*.png */
const { chromium } = require('@playwright/test');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const L = [1.5, 2, 1.9, 1.9, 2, 1.9, 2, 1.8, 3.6];
  for (const [q, list] of [['lemosho/2027-09-30', [[0, .1], [1, .5], [2, .45], [3, .4], [4, .75], [5, .5], [6, .8], [7, .5], [8, .35]]], ['marangu/2027-08-30', [[4, .75, 'n'], [6, .3, 'n']]]]) {
    const p = await b.newPage({ viewport: { width: 1400, height: 840 } });
    await p.addInitScript(() => { const g = WebGL2RenderingContext.prototype.getParameter; WebGL2RenderingContext.prototype.getParameter = function (x) { return x === 0x9246 ? 'GPU' : g.call(this, x); }; const r = requestAnimationFrame.bind(window); let T = 0; window.requestAnimationFrame = f => r(() => f(T += 16)); });
    await p.goto('http://127.0.0.1:4199/summit-night.html#' + q + '/'); await p.waitForSelector('.sn-real', { timeout: 90000 }); await p.waitForTimeout(9000);
    await p.addStyleTag({ content: '.sn-words,.sn-tools,.sn-hud,.eh-bar,.sn-stage::after,.sn-thin{display:none!important}' });
    for (const [i, f, n = ''] of list) { await p.evaluate(([L, i, f]) => { let y = 0; for (let k = 0; k < i; k++) y += L[k]; scrollTo({ top: (y + L[i] * f) * innerHeight + 1, behavior: 'instant' }); }, [L, i, f]); await p.waitForTimeout(9000); await p.screenshot({ path: `/tmp/night-${i}${n}.png`, timeout: 120000 }); }
    await p.close();
  }
  await b.close();
})();
