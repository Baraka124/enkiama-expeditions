const { test, expect } = require('@playwright/test');
const FAKE = `const rows={proposals:[{booking_id:'b',price:29560,days:[{place:'moshi',title:'Ana lands',sleep:'Secret Lodge'},{place:'selela',title:'x'},{place:'serengeti',title:'x'},{place:'serengeti',title:'Home',home:true}]}]};
const from=t=>{const q={then:(a,b)=>Promise.resolve({data:rows[t]||[],error:null}).then(a,b)};for(const k of ['select','order','limit','range','gte','eq','in','insert','update','delete'])q[k]=()=>q;return q};
const session={user:{email:'desk@example.com'}};export const createClient=()=>({from,rpc:async()=>({data:[]}),auth:{getSession:async()=>({data:{session}}),onAuthStateChange(f){setTimeout(()=>f('SIGNED_IN',session));},signOut:async()=>({}),signInWithOtp:async()=>({})}});`;
const lit = page => page.evaluate(() => { const c = document.getElementById('poCanvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, s = new Set(); for (let i = 0; i < d.length; i += 40004) s.add((d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4)); return [c.width, c.height, s.size]; });
for (const width of [360, 1280]) test(`desk: a poster is drawn, changed and saved ${width}`, async ({ page }) => {
  test.setTimeout(90000); const errors = []; page.on('pageerror', e => errors.push(e.message)); await page.setViewportSize({ width, height: 850 });
  await page.route('https://esm.sh/**', r => r.fulfill({ contentType: 'text/javascript', body: FAKE, headers: { 'access-control-allow-origin': '*' } })); await page.goto('/admin.html'); if (width < 861) await page.click('#tabMore'); await page.locator('.tab[data-view=posters]').click();
  const c = page.locator('#poCanvas'), done = async (re) => { await expect(c).toHaveAttribute('aria-label', re, { timeout: 15000 }); }; await done(/Two lions, one road.*Serengeti, Tanzania.*enkiama\.com/);
  const [w, h, n] = await lit(page); expect([w, h]).toEqual([1080, 1350]); expect(n).toBeGreaterThan(8);
  await page.locator('[data-set=lang][value=es]').click(); await expect(page.locator('#poWords')).not.toHaveValue(/Two lions/); await page.fill('#poWords', 'Mis palabras.'); await page.fill('#poAddress', 'agent.example.com'); await done(/Mis palabras\..*agent\.example\.com/);
  await page.locator('[data-set=size][value=story]').click(); await expect.poll(async () => (await lit(page))[1]).toBe(1920); await expect(page.locator('#poWords')).toHaveValue('Mis palabras.');   // changing the size keeps the words
  await page.locator('[data-set=kind][value=route]').click(); await page.selectOption('#poPlan', 'p0'); await done(/4 días en Tanzania\. Moshi, Serengeti\./);
  expect(await page.locator('#posterDesk').innerText()).not.toMatch(/29560|Ana|Secret|Selela/);
  const [file] = await Promise.all([page.waitForEvent('download'), page.locator('[data-po=save]').click()]); expect(file.suggestedFilename()).toBe('enkiama-journey-story.jpg');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0); expect(errors).toEqual([]);
});
