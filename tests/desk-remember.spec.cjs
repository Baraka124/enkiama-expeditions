const { test, expect } = require('@playwright/test');
/* What the desk remembers, against a stand-in database: no real rows are read or written. */
const ago = d => new Date(Date.now() - d * 864e5).toISOString(), day = d => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10), R = c => c.repeat(32);
const B = (id, more) => ({ id, token: R(id.at(-1)), traveller_name: id, lang: 'en', contact: id + '@mail.com', status: 'confirmed', booked: false, payments: [], costs: [], created_at: ago(60), ...more });
const P = (id, more) => ({ id: 'p-' + id, booking_id: id, version: 1, state: 'accepted', price: 1000, deposit: 200, currency: 'EUR', people: [], days: [], ...more });
const all = [{ who: 'x', amount: 1000 }], paid = id => [{ who: id, amount: 1000 }];
const ROWS = {
  enquiries: [{ id: 'e1', name: 'Julia', contact: 'julia@mail.com', message: 'Hola, somos dos y queremos ir en julio', status: 'replied', created_at: ago(12), room: R('a'), confirm_key: 'k', confirmed_at: ago(12) }],
  messages: [{ id: 'm1', room: R('a'), author: 'enkiama', body: 'Julio es buen mes.', seen_at: null, created_at: ago(6) }],
  bookings: [
    B('quiet1', { status: 'proposed', lang: 'es' }), B('fresh2', { status: 'proposed' }), B('month3', { depart_date: day(20), return_date: day(30), payments: paid('month3') }),
    B('home4', { status: 'complete', depart_date: day(-15), return_date: day(-5), payments: paid('home4') }), B('money5', { depart_date: day(60), return_date: day(70), payments: [{ who: 'money5', amount: 200 }] }),
    B('closed6', { booked: true, depart_date: day(25), contact: '+34 600 000 000' })],
  proposals: [P('quiet1', { state: 'sent', sent_at: ago(6), valid_until: day(20) }), P('fresh2', { state: 'sent', sent_at: ago(2), valid_until: day(20) }), P('month3'), P('home4'), P('money5', { balance_due: day(-2) }), P('closed6', { state: 'draft', prices: 'hidden' })],
};
const FAKE = rows => `const T=window.__db=${JSON.stringify(rows)};function from(t){T[t]=T[t]||[];let op='select',val,f=()=>true;const q={};for(const k of ['select','order','limit','range','gte'])q[k]=()=>q;
q.eq=(k,v)=>{const g=f;f=r=>g(r)&&r[k]===v;return q};q.in=(k,v)=>{const g=f;f=r=>g(r)&&v.includes(r[k]);return q};q.insert=v=>{op='insert';val=v;return q};q.update=v=>{op='update';val=v;return q};q.delete=()=>{op='delete';return q};
q.then=(a,b)=>{let d;if(op==='insert'){d=[{id:'n'+T[t].length,created_at:new Date().toISOString(),...val}];T[t].push(...d)}else{d=T[t].filter(f);if(op==='update')d.forEach(r=>Object.assign(r,val))}return Promise.resolve({data:d,error:null}).then(a,b)};return q}
const session={user:{email:'desk@gmail.com'}};export const createClient=()=>({from,rpc:async()=>({data:[],error:null}),auth:{getSession:async()=>({data:{session}}),onAuthStateChange(f){setTimeout(()=>f('SIGNED_IN',session));},signOut:async()=>({}),signInWithOtp:async()=>({})}});`;
async function desk(page, rows = ROWS) {
  const bad = []; page.on('pageerror', e => bad.push(e.message));
  await page.route('https://esm.sh/**', r => r.fulfill({ contentType: 'text/javascript', body: FAKE(rows), headers: { 'access-control-allow-origin': '*' } }));
  await page.goto('/admin.html'); await expect(page.locator('#todayLede')).not.toHaveText('Opening the desk.'); return bad;
}
const row = (page, t) => page.locator('#todayList li').filter({ hasText: t });

test('each moment appears when it is true, and only then', async ({ page }) => {
  const bad = await desk(page), li = page.locator('#todayList');
  await expect(row(page, 'quiet1')).toContainText('for 6 days'); await expect(row(page, 'month3')).toContainText('leave in 20 days'); await expect(row(page, 'home4')).toContainText('home for 5 days');
  await expect(row(page, 'money5')).toContainText('should have arrived'); await expect(row(page, 'Julia')).toContainText('not been opened for 6 days'); await expect(li).not.toContainText('fresh2'); expect(bad).toEqual([]);
});

test('opening a message sends nothing; sending it writes one message, and the moment does not come back', async ({ page }) => {
  await desk(page); const q = row(page, 'quiet1'); await q.locator('[data-rm=open]').click();
  await expect(page.locator('#rmText')).toHaveValue(/cómo os ha caído el plan/); expect(await page.evaluate(() => window.__db.messages.length)).toBe(1);
  await page.fill('#rmText', 'Hola, ¿qué tal el plan?'); await q.locator('[data-rm=send]').click(); await expect(row(page, 'quiet1')).toHaveCount(0);
  const db = await page.evaluate(() => ({ m: window.__db.messages.slice(1), a: window.__db.admin_audit.filter(a => a.action.startsWith('remembered')) }));
  expect(db.m).toHaveLength(1); expect(db.m[0]).toMatchObject({ room: R('1'), author: 'enkiama', body: 'Hola, ¿qué tal el plan?' }); expect(db.a[0]).toMatchObject({ action: 'remembered sent', detail: 'quiet:p-quiet1', subject_id: 'quiet1' });
  await expect(page.locator('#todayDone ul')).not.toContainText('p-quiet1');
});

test('a page that is closed never receives a message, and hidden prices stay hidden', async ({ page }) => {
  await desk(page); const L = row(page, 'closed6'); await expect(L).toHaveCount(2);
  for (const i of [0, 1]) { await L.nth(i).locator('[data-rm=open]').click(); await expect(L.nth(i).locator('[data-rm=send]')).toHaveCount(0); expect(await page.inputValue('#rmText')).not.toMatch(/€|journey\?k=/); await expect(page.locator('#rmWay')).toHaveAttribute('href', /^https:\/\/wa\.me\/34600000000\?text=/); }
});

test('an answer nobody opened goes another way, with the words in it and in their language', async ({ page }) => {
  await desk(page); const j = row(page, 'Julia'); await j.locator('[data-rm=open]').click(); await expect(page.locator('#rmText')).toHaveValue(/quizá el correo no te llegó[\s\S]*Julio es buen mes\./);
  await expect(page.locator('#rmWay')).toHaveAttribute('href', /^mailto:julia@mail\.com/); await j.locator('[data-rm=sent]').click(); await expect(row(page, 'Julia')).toHaveCount(0); expect(await page.evaluate(() => window.__db.messages.length)).toBe(1);
});

test('later comes back in three days, money in five, the rest stays away', async ({ page }) => {
  const memo = (what, key, d) => ({ id: key, action: 'remembered ' + what, detail: key, created_at: ago(d) });
  await desk(page, { ...ROWS, admin_audit: [memo('later', 'quiet:p-quiet1', 1), memo('later', `month:month3:${day(20)}`, 4), memo('sent', `money:money5:1:${day(-2)}`, 6), memo('none', `home:home4:${day(-5)}`, 3)] });
  await expect(row(page, 'month3')).toHaveCount(1); await expect(row(page, 'money5')).toHaveCount(1); await expect(row(page, 'quiet1')).toHaveCount(0); await expect(row(page, 'home4')).toHaveCount(0);
});

test('the message fits a phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 }); await desk(page); await row(page, 'month3').locator('[data-rm=open]').click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
