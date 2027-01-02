const { test, expect } = require('@playwright/test');
/* The people of the desk and what needs you today, against a stand-in database: no real rows are read or written. */
const ago = d => new Date(Date.now() - d * 864e5).toISOString(), day = d => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10), R = c => c.repeat(32);
const yes = n => ({ confirm_key: 'k' + n, confirmed_at: ago(1), confirmed_by: 'guest' });
const climb = [{ place: 'moshi' }, ...Array(6).fill(0).map(() => ({ place: 'kilimanjaro', route: 'machame' })), { place: 'moshi', home: true }];
const ROWS = {
  enquiries: [
    { id: 'e1', name: 'Marta', contact: 'Marta@Mail.com', message: 'Four of us', status: 'replied', created_at: ago(9), room: R('a'), notes: 'Likes birds', ...yes(1) },
    { id: 'e2', name: 'Not Marta', contact: 'marta@mail.com', message: 'Somebody used her address', status: 'new', created_at: ago(1), confirm_key: 'z', confirmed_at: null },
    { id: 'e3', name: 'Desk test', contact: 'd.esk+one@gmail.com', message: 'Hello', status: 'archived', created_at: ago(3), ...yes(3) },
    { id: 'e4', name: 'Tom', contact: 'tom@mail.com', message: 'The mountain, in the greatest month', status: 'read', created_at: ago(4), ...yes(4) }],
  companions: [{ id: 'c1', name: 'Marta', contact: 'marta@mail.com', journey: 'Looking for company in June', status: 'pending', created_at: ago(2), ...yes(5) }],
  messages: [{ id: 'm1', room: R('a'), author: 'guest', body: 'Thank you', seen_at: ago(8), created_at: ago(8) }],
  contact_log: [{ id: 'g1', subject_table: 'enquiries', subject_id: 'e3', kind: 'note', gist: 'x', created_at: ago(3) }, { id: 'g2', subject_table: 'enquiries', subject_id: 'e4', kind: 'note', gist: 'Sent the nights', created_at: ago(3) }],
  letters: [{ id: 'l1', name: 'Ruth', letter: 'The river', consent_to_publish: true, status: 'private', created_at: ago(6) }, { id: 'l2', name: 'Shy', letter: 'Do not print', consent_to_publish: false, status: 'private', created_at: ago(6) }],
  bookings: [
    { id: 'b1', token: R('1'), traveller_name: 'Ana y Luis', lang: 'es', depart_date: day(40), return_date: day(48), status: 'confirmed', booked: true, payments: [], costs: [{ who: 'A guide', what: 'eight days', amount: 800, by: day(-1), paid: '' }], created_at: ago(50) },
    { id: 'b2', token: R('2'), traveller_name: 'Still thinking', lang: 'en', depart_date: day(90), status: 'proposed', payments: [], costs: [], created_at: ago(20) },
    { id: 'b3', token: R('3'), traveller_name: 'Already home', lang: 'en', depart_date: day(-30), return_date: day(-20), status: 'complete', payments: [], costs: [], created_at: ago(90) }],
  proposals: [
    { id: 'p1', booking_id: 'b1', version: 1, state: 'draft', price: 1000, deposit: 200, balance_due: day(-3), currency: 'EUR', people: [], days: climb },
    { id: 'p2', booking_id: 'b2', version: 1, state: 'sent', price: 2000, deposit: 200, currency: 'EUR', valid_until: day(2), sent_at: ago(5), people: [], days: [] },
    { id: 'p3', booking_id: 'b3', version: 1, state: 'accepted', price: 2000, deposit: 200, currency: 'EUR', people: [], days: [] }],
  open_journeys: [{ id: 'j1', season: 'August', name: 'A climb', status: 'open', program: 'climb', slug: 'a-climb', languages: [], created_at: ago(3) }],
};
const FAKE = rows => `const T=window.__db=${JSON.stringify(rows)};function from(t){T[t]=T[t]||[];let op='select',val,f=()=>true;const q={};for(const k of ['select','order','limit','range','gte'])q[k]=()=>q;
q.eq=(k,v)=>{const g=f;f=r=>g(r)&&r[k]===v;return q};q.in=(k,v)=>{const g=f;f=r=>g(r)&&v.includes(r[k]);return q};q.insert=v=>{op='insert';val=v;return q};q.update=v=>{op='update';val=v;return q};q.delete=()=>{op='delete';return q};
q.then=(a,b)=>{let d;if(op==='insert'){d=[{id:'n'+T[t].length,created_at:new Date().toISOString(),...val}];T[t].push(...d)}else{d=T[t].filter(f);if(op==='update')d.forEach(r=>Object.assign(r,val));if(op==='delete')T[t]=T[t].filter(r=>!f(r))}return Promise.resolve({data:d,error:null}).then(a,b)};return q}
const session={user:{email:'desk@gmail.com'}};export const createClient=()=>({from,rpc:async()=>({data:[],error:null}),auth:{getSession:async()=>({data:{session}}),onAuthStateChange(f){setTimeout(()=>f('SIGNED_IN',session));},signOut:async()=>({}),signInWithOtp:async()=>({})}});`;
async function desk(page, rows = ROWS) {
  const bad = []; page.on('pageerror', e => bad.push(e.message));
  await page.route('https://esm.sh/**', r => r.fulfill({ contentType: 'text/javascript', body: FAKE(rows), headers: { 'access-control-allow-origin': '*' } }));
  await page.goto('/admin.html'); await expect(page.locator('#todayLede')).not.toHaveText('Opening the desk.'); return bad;
}
const ids = (page, t) => page.evaluate(t => window.__db[t].map(r => r.id), t);

test('today says what to do, the most important first, and only what is true', async ({ page }) => {
  const bad = await desk(page), li = page.locator('#todayList li');
  await expect(li.locator('strong')).toHaveText(['Tom', 'Marta', 'A guide', 'Still thinking', 'Ana y Luis', 'Already home', 'Ruth']);
  await expect(li.nth(0)).toContainText('Waiting 4 days'); await expect(li.nth(4)).toContainText('€200 to confirm the journey'); await expect(li.nth(2)).toContainText('To pay €800 since'); await expect(li.nth(3)).toContainText('they have not answered');
  await expect(page.locator('#todayLede')).toHaveText('Seven things need you. One letter waits for the writer to confirm the email.');
  await expect(page.locator('#todayAhead li')).toHaveCount(1); await expect(page.locator('#todayAhead')).toContainText('40 days'); await expect(page.locator('#todayAhead')).toContainText('€1,000 still to come');
  const group = await page.evaluate(async () => { const { toDo } = await import('/assets/js/desk-today.js'); const head = who => ({ name: who, lines: [{ what: 'x', amount: 1000 }], pay: [100, 600, 300] });
    return toDo({ people: [], REPL: [], LET: [], BOOK: [{ id: 'g', traveller_name: 'Three friends', booked: true, status: 'confirmed', payments: [{ who: 'B', amount: 100 }] }], PROP: [{ booking_id: 'g', state: 'draft', currency: 'EUR', people: ['A', 'B', 'C'].map(head) }] }).map(x => x.who + ': ' + x.why); });
  expect(group).toEqual(['Three friends: €200 to confirm the journey, from A and C']);
  await li.nth(3).locator('[data-plan]').click(); await expect(page.locator('.pd-h')).toHaveText('Still thinking'); expect(bad).toEqual([]);
});

test('one person is one place, and an address nobody confirmed never joins its owner', async ({ page }) => {
  const bad = await desk(page); await page.click('.tab[data-view=people]');
  await expect(page.locator('.pe-row strong')).toHaveText(['Tom', 'Marta', 'Still thinking', 'Ana y Luis', 'Not Marta']);   // a client whose plan began without a letter is a person too
  await page.locator('.pe-row').nth(1).click(); const one = page.locator('#peOne');
  await expect(one.locator('.pe-said li')).toHaveCount(3); await expect(one).toContainText('Looking for company in June'); await expect(one).not.toContainText('Somebody used her address'); await expect(one.locator('.note-in')).toHaveValue('Likes birds');
  await one.locator('[data-pe=answered]').click(); await expect(one).toContainText('Answered'); expect(await page.evaluate(() => [window.__db.companions[0].status, window.__db.enquiries[0].status])).toEqual(['reviewing', 'replied']);
  await one.locator('[data-pe=away]').click(); await expect(page.locator('.pe-row strong')).toHaveText(['Tom', 'Still thinking', 'Ana y Luis', 'Not Marta']); await page.click('[data-show=away]'); await expect(page.locator('.pe-row strong')).toHaveText(['Marta', 'Desk test', 'Already home']);
  await page.locator('.pe-row').first().click(); await one.locator('[data-pe=back2]').click(); await page.click('[data-show=open]'); await expect(page.locator('.pe-row', { hasText: 'Marta' }).first()).toBeVisible(); expect(bad).toEqual([]);
});

test('tidying up finds the tests, names who goes, and deletes nobody else', async ({ page }) => {
  const bad = await desk(page); await page.click('.tab[data-view=people]'); await page.click('[data-show=all]'); await page.click('#peTidy');
  await expect(page.locator('[data-bar=delete]')).toBeDisabled(); await page.click('[data-bar=tests]'); await expect(page.locator('#peBarSay')).toHaveText('1 chosen');
  await page.click('[data-bar=delete]'); await expect(page.locator('#peGoneTitle')).toHaveText('Delete Desk test?'); await expect(page.locator('#peGoneNo')).toBeFocused();
  await page.click('#peGoneNo'); expect(await ids(page, 'enquiries')).toEqual(['e1', 'e2', 'e3', 'e4']);
  await page.click('[data-bar=delete]'); await page.click('#peGoneYes'); await expect(page.locator('#peGone')).toBeHidden(); await expect.poll(() => ids(page, 'enquiries')).toEqual(['e1', 'e2', 'e4']); expect(await ids(page, 'contact_log')).toEqual(['g2']); expect(await ids(page, 'bookings')).toEqual(['b1', 'b2', 'b3']);
  await page.locator('.pe-row', { hasText: 'Not Marta' }).click(); await page.locator('[data-pe=delete]').click(); await page.click('#peGoneYes'); await expect.poll(() => ids(page, 'enquiries')).toEqual(['e1', 'e4']); expect(await ids(page, 'companions')).toEqual(['c1']); expect(bad).toEqual([]);
});

test('a climb that is certain carries its preparation link, and an open journey its own', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']); const bad = await desk(page), read = () => page.evaluate(() => navigator.clipboard.readText());
  await page.click('.tab[data-view=bookings]'); const b = page.locator('#bkList .card', { hasText: 'Ana y Luis' }).getByText('Copy their preparation link'); await expect(page.getByText('Copy their preparation link')).toHaveCount(1); await b.click(); await expect(page.locator('#toast')).toHaveText('Link copied');
  const link = await read(); expect(link).toMatch(/\/es\/prepare\.html#machame\/20\d\d-\d\d-\d\d\/Ana%20y%20Luis$/); const top = link.split('/').at(-2); expect(top > day(40) && top < day(48)).toBe(true);
  await page.click('.tab[data-view=journeys]'); await page.getByText('Copy its link').click(); await expect.poll(read).toMatch(/companions\.html#journey-a-climb$/);
  await page.goto(link); await expect(page.locator('#ppMine')).toBeVisible(); await expect(page.locator('#ppMine')).toContainText('Ana y Luis'); expect(bad).toEqual([]);
});

test('on a phone: four pages under the thumb, one person at a time, and nothing falls off the side', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 }); const bad = await desk(page);
  const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await fits(); await page.click('.tab[data-view=people]'); await fits(); await expect(page.locator('#peOne')).toBeEmpty(); await page.locator('.pe-row').first().click(); await expect(page.locator('#peList')).toBeHidden(); await fits();
  await page.goBack(); await expect(page.locator('#peList')).toBeVisible(); await page.click('#peTidy'); await fits(); await page.click('#peTidy');
  for (const v of ['bookings', 'money']) { await page.click(`.tab[data-view=${v}]`); await fits(); }
  for (const v of ['journeys', 'letters', 'posters', 'analytics']) { await page.click('#tabMore'); await page.click(`.tab[data-view=${v}]`); await expect(page.locator('.tabs-more')).toBeHidden(); await fits(); }
  expect(bad).toEqual([]);
});

test('an empty desk is calm', async ({ page }) => {
  const bad = await desk(page, {}); await expect(page.locator('#todayLede')).toHaveText('Nothing needs you today.'); await page.click('.tab[data-view=people]'); await expect(page.locator('#peList')).toContainText('Nobody is waiting'); expect(bad).toEqual([]);
});
