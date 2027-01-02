const { test, expect } = require('@playwright/test');

// The desk against a stand-in database: no real rows are read or written.
const FAKE = `
const T = window.__db = {
  open_journeys: [{id:'j1',name:'Old one',season:'July',description:'x',route:['A'],seats:'10',status:'draft',program:'open',languages:[],created_at:'2026-01-01T00:00:00Z'}],
  journey_interest: [{id:'i1',journey_id:'j1',program:'open',name:'Test person',contact:'t@example.com',words:'<i>hello</i>',status:'new',created_at:'2026-01-02T00:00:00Z'}],
};
function from(t){
  const rows = T[t] = T[t] || [];
  let op='select', val, f=()=>true;
  const q = {
    select(){return q}, order(){return q}, limit(){return q}, range(){return q}, gte(){return q},
    eq(k,v){ const g=f; f=r=>g(r)&&r[k]===v; return q },in(k,v){const g=f;f=r=>g(r)&&v.includes(r[k]);return q},
    insert(v){op='insert';val=v;return q}, update(v){op='update';val=v;return q}, delete(){op='delete';return q},
    then(ok,no){
      let data;
      if(op==='insert'){ data=[{id:'n'+rows.length,created_at:'2026-01-03T00:00:00Z',...val}]; rows.push(...data); }
      else { data=rows.filter(f); if(op==='update') data.forEach(r=>Object.assign(r,val)); if(op==='delete') T[t]=rows.filter(r=>!f(r)); }
      return Promise.resolve({data,error:null}).then(ok,no);
    }
  };
  return q;
}
const session = {user:{email:'desk@example.com'}};
export const createClient = () => ({ from, rpc: async()=>({data:[],error:null}), auth:{ getSession:async()=>({data:{session}}), getUser:async()=>({data:session}), onAuthStateChange(f){ setTimeout(()=>f('SIGNED_IN',session)); return {data:{subscription:{}}}; }, signOut:async()=>({}), signInWithOtp:async()=>({}) } });
`;

test('desk: a shared journey needs agreement, can be edited, and shows who asked', async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.route('https://esm.sh/**', r => r.fulfill({ contentType: 'text/javascript', body: FAKE, headers: { 'access-control-allow-origin': '*' } }));
  await page.goto('/admin.html');
  await expect(page.locator('#todayLede')).toHaveText('One thing needs you.');
  await page.locator('.tab[data-view=journeys]').click();
  await page.locator('#jMore summary').click();

  await page.fill('#jSeason', 'February'); await page.fill('#jName', 'Slow north'); await page.fill('#jTravellers', '4'); await page.fill('#jPlaces', '2');
  await page.selectOption('#jStatus', 'open');
  await page.click('#jSave');
  expect(await page.evaluate(() => window.__db.open_journeys.length)).toBe(1);
  await page.check('#jConsent'); await page.click('#jSave');
  await expect(page.locator('#jList')).toContainText('4 travelling · 2 free');
  const made = await page.evaluate(() => window.__db.open_journeys[1]);
  expect(made.slug).toMatch(/^slow-north-/); expect(made.consent_at).toBeTruthy();

  await page.locator('[data-jedit=j1]').click();
  await expect(page.locator('#jName')).toHaveValue('Old one');
  await page.fill('#jName', 'Better name'); await page.click('#jSave');
  await expect(page.locator('#jList')).toContainText('Better name');
  expect(await page.evaluate(() => window.__db.open_journeys.length)).toBe(2);

  page.once('dialog', d => d.dismiss());
  await page.locator('[data-j=j1]').click();
  expect(await page.evaluate(() => window.__db.open_journeys[0].status)).toBe('draft');
  page.once('dialog', d => d.accept());
  await page.locator('[data-j=j1]').click();
  await expect.poll(() => page.evaluate(() => window.__db.open_journeys[0].status + !!window.__db.open_journeys[0].consent_at)).toBe('opentrue');

  await page.locator('.tab[data-view=people]').click();
  await expect(page.locator('#peOne')).toContainText('Asks to join Better name'); await expect(page.locator('#peOne')).toContainText('<i>hello</i>');
  await page.locator('[data-pe=answered]').click(); await expect(page.locator('#cPeople')).toBeHidden();
  expect(errors).toEqual([]);
  if (process.env.SHOT) await page.locator('#v-journeys').screenshot({ path: process.env.SHOT });
});
