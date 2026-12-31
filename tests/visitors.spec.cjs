const { test, expect } = require('@playwright/test');
/* The desk counts people: a stand-in database, no real rows. */
const FAKE = `
const at=(d,h,m=0,s=0)=>new Date(Date.UTC(2027,0,d,h,m,s)).toISOString();
const pv=(k,path,t,r='')=>({session_key:k,path,viewed_at:t,referrer_host:r,lang:'en-GB',country:'GB'});
const st=(k,step,detail,t)=>({session_key:k,step,detail,at:t,lang:'en'});
const T={page_views:[pv('ana000','/',at(3,10),'l.instagram.com'),pv('ana000','/your-journey.html',at(3,10,1)),pv('luis00','/',at(4,9),'l.instagram.com'),pv('eva000','/summer.html',at(4,11)),pv('robot1','/care.html',at(4,3)),pv('robot2','/faq.html',at(4,3,1)),pv('robot3','/a.html',at(4,3)),pv('robot3','/b.html',at(4,3,0,1))],
 visit_steps:[st('ana000','person',null,at(3,10)),st('ana000','drew','1129100',at(3,10,1)),st('ana000','changed','1117100',at(3,10,2)),st('ana000','walked',null,at(3,10,3)),st('ana000','asked','ruaha:other',at(3,10,3)),st('ana000','letter',null,at(3,10,4)),st('ana000','sent','1117100',at(3,10,5)),st('luis00','person',null,at(4,9)),st('luis00','drew','1129100',at(4,9,1)),st('eva000','person',null,at(4,11))]};
function from(t){const q={select(){return q},order(){return q},limit(){return q},range(){return q},gte(){return q},eq(){return q},insert(){return q},then(a,b){return Promise.resolve({data:T[t]||[],error:null}).then(a,b)}};return q;}
const session={user:{email:'desk@example.com'}};
export const createClient=()=>({from,rpc:async()=>({data:[],error:null}),auth:{getSession:async()=>({data:{session}}),getUser:async()=>({data:session}),onAuthStateChange(f){setTimeout(()=>f('SIGNED_IN',session));return{data:{subscription:{unsubscribe(){}}}}},signOut:async()=>({})}});
`;
test('the desk counts people, shows how far they got, and never counts its own device', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-04T15:00:00Z'));
  await page.route(u => !/127\.0\.0\.1|localhost/.test(u.hostname), r => /supabase-js/.test(r.request().url()) ? r.fulfill({ status: 200, contentType: 'text/javascript', body: FAKE, headers: { 'access-control-allow-origin': '*' } }) : r.abort());
  await page.goto('/admin.html'); await page.click('.tab[data-view="analytics"]');
  const row = t => page.locator('#barFunnel .bar-row', { hasText: t }).locator('.bar-val');
  await expect(page.locator('#statCards .stat-n').nth(0)).toHaveText('2'); await expect(page.locator('#statCards .stat-n').nth(2)).toHaveText('3'); await expect(page.locator('#statCards .stat-n').nth(3)).toHaveText('3');
  await expect(row('Touched the page')).toContainText('3'); await expect(row('Drew a journey')).toContainText('2'); await expect(row('Drew a journey')).toContainText('67%'); await expect(row('Sent the drawn journey')).toContainText('1');
  await expect(page.locator('#barDrew')).toContainText('two weeks'); await expect(page.locator('#barAsked')).toContainText('Ruaha, another journey');
  expect(await page.evaluate(() => localStorage.getItem('enkiama.ours'))).toBe('1'); await expect(page.locator('#oursLine')).toContainText('is not counted');
  await page.click('#oursLine button'); await expect(page.locator('#oursLine')).toContainText('is being counted');
});
