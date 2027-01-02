const { test, expect } = require('@playwright/test');
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, K = '0123456789abcdef0123456789abcdef';
// a stand-in for the database: one room, opened only by its key
async function room(page, o = {}) {
  const db = { sent: [], wrote: [], messages: o.messages || [], letter: 'We are two people, thinking of September.\n\nAnswer by: Enkiama messages', fail: false };
  await page.route('**/rest/v1/**', r => {
    const u = r.request().url(), body = r.request().postDataJSON();
    if (u.includes('rpc/read_room')) return r.fulfill({ status: db.fail ? 500 : 200, headers: cors, json: body.p_key === K || body.p_key === db.key ? { name: 'Ana', letter: db.letter, since: '2026-12-28T10:00:00Z', messages: db.messages } : null });
    if (u.includes('rpc/write_room')) { db.wrote.push(body); if (db.fail) return r.fulfill({ status: 500, headers: cors, body: '' }); db.messages.push({ from: 'guest', body: body.p_body, at: '2026-12-28T11:00:00Z' }); return r.fulfill({ headers: cors, json: { ok: true } }); }
    if (r.request().method() === 'POST' && /enquiries/.test(u)) { db.sent.push(body); db.key = body.room; }
    return r.fulfill({ status: 201, body: '', headers: cors });
  });
  return db;
}

test('a letter that asks for Enkiama messages gets its own page, and the page opens', async ({ page }) => {
  const db = await room(page); await page.goto('/index.html'); await page.click('.eh-talk');
  await page.fill('#tkMsg', 'Four friends, February.'); await page.fill('#tkMail', 'ana@gmail.com');
  await page.locator('.tk label:has(input[value=message])').click(); await expect(page.locator('.tk .rc-num')).toBeHidden(); await expect(page.locator('.rc-why')).toContainText('private page');
  await page.click('.tk-form .tk-send'); await expect(page.locator('.rc-read')).toContainText('On your private page with Enkiama'); await page.click('.rc-go');
  await expect(page.locator('.tk-done')).toContainText('We have sent an email to ana@gmail.com.');
  expect(db.sent[0]).toMatchObject({ contact: 'ana@gmail.com', answer_by: 'message', phone: null }); expect(db.sent[0].room).toMatch(/^[a-f0-9]{32}$/);
  await page.goto('/messages.html#k=' + db.sent[0].room);
  await expect(page.locator('.rm-in li')).toHaveCount(1); await expect(page.locator('.rm-in')).toContainText('We are two people'); await expect(page.locator('.rm-in')).not.toContainText('Answer by'); await expect(page.locator('.rm-wait')).toBeVisible();
});

test('two people write to each other, and a message that fails is kept', async ({ page }) => {
  const db = await room(page, { messages: [{ from: 'enkiama', body: 'Karibu, Ana.\n<b>September</b> is good.', at: '2026-12-28T10:30:00Z' }] });
  await page.goto('/messages.html#k=' + K); await expect(page.locator('.is-enkiama .rm-body')).toHaveText('Karibu, Ana.\n<b>September</b> is good.'); await expect(page.locator('.rm-wait')).toBeHidden();
  await page.click('.rm form button'); await expect(page.locator('.rm-say')).toHaveText('Write something first.');
  await page.fill('#rmText', 'My mother is 80. Is that all right?'); db.fail = true; await page.click('.rm form button');
  await expect(page.locator('.rm-say')).toContainText('was not sent'); await expect(page.locator('#rmText')).toHaveValue(/mother/);
  db.fail = false; await page.click('.rm form button'); await expect(page.locator('.rm-say')).toHaveText('Sent.'); await expect(page.locator('.rm-in li')).toHaveCount(3); await expect(page.locator('#rmText')).toHaveValue('');
  for (const width of [340, 768, 1440]) { await page.setViewportSize({ width, height: 800 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0); }
});

test('a wrong link opens nothing, search engines stay out, and Spanish keeps the key', async ({ page }) => {
  await room(page); await page.goto('/messages.html#k=' + 'f'.repeat(32)); await expect(page.locator('.rm-if--none')).toBeVisible(); await expect(page.locator('.rm form')).toBeHidden();
  await page.goto('/messages.html'); await expect(page.locator('.rm-if--none')).toBeVisible();
  for (const l of ['', 'es/']) { await page.goto(`/${l}messages.html`); await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex, nofollow'); }
  expect(await (await page.request.get('/sitemap.xml')).text()).not.toContain('messages.html');
  await page.goto('/privacy.html'); await page.goto('/messages.html#k=' + K); await page.click('.eh-lang'); await expect(page).toHaveURL(new RegExp('es/messages.html#k=' + K)); await expect(page.locator('.rm-who').first()).toContainText('Tu carta');
});

test('the desk shows the conversation under the letter, and answers it', async ({ page }) => {
  const FAKE = `const T=window.__db={enquiries:[{id:'e1',name:'Ana',contact:'ana@example.com',message:'Four friends',answer_by:'message',room:'${K}',status:'new',created_at:'2026-12-28T00:00:00Z'},{id:'e2',name:'Eva',contact:'eva@example.com',phone:'+34 600 111 222',answer_by:'whatsapp',message:'Two of us',status:'new',created_at:'2026-12-28T00:00:00Z'},{id:'e3',name:'Unknown',contact:'who@example.com',message:'Is this real',room:'${'e'.repeat(32)}',confirm_key:'x',confirmed_at:null,status:'new',created_at:'2026-12-29T00:00:00Z'}],messages:[{id:'m1',room:'${K}',author:'guest',body:'<i>Is</i> July good?',created_at:'2026-12-28T01:00:00Z',seen_at:null}]};
function from(t){const rows=T[t]=T[t]||[];let op='select',val,f=()=>true;const q={select(){return q},order(){return q},limit(){return q},range(){return q},gte(){return q},eq(k,v){const g=f;f=r=>g(r)&&r[k]===v;return q},in(k,v){const g=f;f=r=>g(r)&&v.includes(r[k]);return q},insert(v){op='insert';val=v;return q},update(v){op='update';val=v;return q},delete(){op='delete';return q},then(ok,no){let data;if(op==='insert'){data=[{id:'n'+rows.length,created_at:'2026-12-28T02:00:00Z',...val}];rows.push(...data)}else{data=rows.filter(f);if(op==='update')data.forEach(r=>Object.assign(r,val))}return Promise.resolve({data,error:null}).then(ok,no)}};return q}
const session={user:{email:'desk@example.com'}};export const createClient=()=>({from,rpc:async()=>({data:[],error:null}),auth:{getSession:async()=>({data:{session}}),getUser:async()=>({data:session}),onAuthStateChange(f){setTimeout(()=>f('SIGNED_IN',session));return{data:{subscription:{}}}},signOut:async()=>({}),signInWithOtp:async()=>({})}});`;
  const bad = []; page.on('pageerror', e => bad.push(e.message));
  await page.route('https://esm.sh/**', r => r.fulfill({ contentType: 'text/javascript', body: FAKE, headers: { 'access-control-allow-origin': '*' } }));
  await page.goto('/admin.html'); await expect(page.locator('#todayLede')).toHaveText('Two things need you. One letter waits for the writer to confirm the email.');
  await page.locator('#todayList li', { hasText: 'Ana' }).locator('[data-answer]').click(); const one = page.locator('#peOne');
  await expect(one.locator('.pe-said')).toContainText('<i>Is</i> July good?'); await expect(one.locator('.pe-said .fresh')).toHaveCount(1);
  await page.fill('#peWrite', 'July is very good.'); await page.click('[data-pe=send]'); await expect(one.locator('.pe-said .enkiama')).toContainText('July is very good.');
  expect(await page.evaluate(() => window.__db.messages.map(m => [m.author, !!m.seen_at]))).toEqual([['guest', true], ['enkiama', false]]);
  await page.locator('.pe-row', { hasText: 'Eva' }).click(); await expect(one.locator('a[href^="https://wa.me/34600111222"]')).toHaveText('WhatsApp, +34 600 111 222'); await expect(one.locator('#peWrite')).toHaveCount(0);
  await page.locator('.pe-row', { hasText: 'Unknown' }).click(); await expect(one).toContainText('Email not confirmed'); await expect(one.locator('#peWrite')).toHaveCount(0); await expect(one.locator('[data-planfor]')).toHaveCount(0);
  await one.locator('[data-pe=accept]').click(); await expect(one.locator('#peWrite')).toBeVisible(); await expect(page.locator('#todayLede')).not.toContainText('waits');
  expect(bad).toEqual([]);
});

async function letter(page, o = {}) {
  const db = { calls: [], done: !!o.done, gone: false, fail: false };
  await page.route('**/rest/v1/**', r => {
    const u = r.request().url(), b = r.request().postDataJSON(), row = () => b.p_key !== K || db.gone ? null : { letter: 'We are two people.\n<b>September</b>\n\nAnswer by: Enkiama messages', since: '2026-12-28T10:00:00Z', done: db.done, answer_by: o.by || 'message', room: db.done && !o.by ? 'a'.repeat(32) : null };
    if (db.fail) return r.fulfill({ status: 500, headers: cors, body: '' });
    if (u.includes('rpc/read_letter')) return r.fulfill({ headers: cors, json: row() });
    if (u.includes('rpc/confirm_letter')) { db.calls.push(b.p_mine); if (b.p_mine) { db.done = true; return r.fulfill({ headers: cors, json: row() }); } db.gone = true; return r.fulfill({ headers: cors, json: { deleted: true } }); }
    return r.fulfill({ status: 201, body: '', headers: cors });
  });
  return db;
}
test('opening the email confirms nothing; the button does', async ({ page }) => {
  const db = await letter(page); await page.goto('/confirm.html#k=' + K);
  await expect(page.locator('.cf blockquote')).toHaveText('We are two people.\n<b>September</b>'); await page.waitForTimeout(500); expect(db.calls).toEqual([]);
  db.fail = true; await page.click('[data-mine="1"]'); await expect(page.locator('.cf .rm-say')).toContainText('did not work'); db.fail = false;
  await page.click('[data-mine="1"]'); await expect(page.locator('[data-s=done]')).toContainText('We have your letter'); expect(db.calls).toEqual([true]);
  await expect(page.locator('.cf-next li')).toHaveCount(3); await expect(page.locator('.cf-late')).toContainText(new Date(Date.now() + 2 * 864e5).toLocaleDateString('en-GB', { weekday: 'long' }));
  await expect(page.locator('.cf-room')).toHaveAttribute('href', 'messages.html#k=' + 'a'.repeat(32));
  for (const width of [340, 768, 1440]) { await page.setViewportSize({ width, height: 800 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0); }
});
test('a letter that is not yours is deleted, and a wrong link says so', async ({ page }) => {
  const db = await letter(page, { by: 'email' }); await page.goto('/es/confirm.html#k=' + K); await expect(page.locator('[data-s=ask] h1')).toHaveText('\u00bfHas escrito t\u00fa esta carta?');
  await page.click('.cf-no'); await expect(page.locator('[data-s=deleted]')).toBeVisible(); expect(db.calls).toEqual([false]);
  await page.goto('/confirm.html'); await expect(page.locator('[data-s=none]')).toBeVisible(); await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex, nofollow');
  expect(await (await page.request.get('/sitemap.xml')).text()).not.toContain('confirm.html');
});
