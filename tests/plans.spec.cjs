const { test, expect } = require('@playwright/test');

/* The whole circle: a plan is written on the desk, sent, read and answered.
   The rules themselves live in the database: tests/db/proposals.mjs. */
const FAKE = `
const T = window.__db = { enquiries:[{id:'e1',name:'Ana Gil',contact:'ana@example.com',message:'Somos dos amigas y queremos ver elefantes',status:'new',created_at:'2026-12-01T00:00:00Z'}], bookings:[], proposals:[], proposal_replies:[] };
let n=0;
function from(t){
  const rows = T[t] = T[t] || []; let op='select', val, f=()=>true;
  const q = { select(){return q}, order(){return q}, limit(){return q}, range(){return q}, gte(){return q},
    eq(k,v){ const g=f; f=r=>g(r)&&r[k]===v; return q },in(k,v){const g=f;f=r=>g(r)&&v.includes(r[k]);return q}, insert(v){op='insert';val=v;return q}, update(v){op='update';val=v;return q}, delete(){op='delete';return q},
    then(ok,no){ let data; if(window.__down) return Promise.resolve({data:null,error:{message:'no connection'}}).then(ok,no);
      if(op==='insert'){ data=[{id:'n'+(++n),token:'a'.repeat(32),status:'planning',created_at:'2026-12-02T00:00:00Z',...val}]; rows.push(...data); }
      else { data=rows.filter(f); if(op==='update') data.forEach(r=>Object.assign(r,JSON.parse(JSON.stringify(val)))); if(op==='delete') T[t]=rows.filter(r=>!f(r)); }
      return Promise.resolve({data:JSON.parse(JSON.stringify(data)),error:null}).then(ok,no); } };
  return q;
}
async function rpc(fn,a){
  const P=T.proposals;
  if(fn==='new_proposal'){ const mine=P.filter(p=>p.booking_id===a.p_booking), last=mine[mine.length-1]; const p={note:'',days:[],included:[],not_included:[],who_answers:'',guide:'',price:null,currency:'EUR',price_for:'',deposit:null,balance_due:null,if_plans_change:'',...(last?JSON.parse(JSON.stringify(last)):{}),valid_until:null,id:'p'+(++n),booking_id:a.p_booking,version:(last?last.version:0)+1,state:'draft'}; P.push(p); return {data:p,error:null}; }
  if(fn==='send_proposal'){ const p=P.find(x=>x.id===a.p_id); P.forEach(x=>{ if(x.booking_id===p.booking_id&&(x.state==='sent'||x.state==='accepted')) x.state='replaced'; }); p.state='sent'; return {data:p,error:null}; }
  return {data:[],error:null};
}
const session = {user:{email:'desk@example.com'}};
export const createClient = () => ({ from, rpc, auth:{ getSession:async()=>({data:{session}}), getUser:async()=>({data:session}), onAuthStateChange(f){ setTimeout(()=>f('SIGNED_IN',session)); return {data:{subscription:{}}}; }, signOut:async()=>({}), signInWithOtp:async()=>({}) } });
`;
const later = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

test('desk: from an enquiry to a sent plan, and a second version', async ({ page, context }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('dialog', d => d.accept());
  await page.route('https://esm.sh/**', r => r.fulfill({ contentType: 'text/javascript', body: FAKE, headers: { 'access-control-allow-origin': '*' } }));
  await page.goto('/admin.html');
  await page.locator('.tab[data-view=people]').click(); await page.locator('.pe-row', { hasText: 'Ana Gil' }).click(); await page.locator('#peOne [data-planfor=e1]').click();
  await expect(page.locator('.pd-h')).toHaveText('Ana Gil'); await expect(page.locator('#pdLang')).toHaveValue('es');
  await expect(page.locator('#pdWho')).toHaveValue(/^Baraka, o alguien del equipo/); // who answers is there from the first moment
  await expect(page.locator('#pdSend')).toBeDisabled();
  await page.selectOption('#pdRoute', { index: 1 }); await page.locator('[data-stop="3"][data-by="-1"]').click(); await page.locator('[data-pd=write]').click();
  await expect(page.locator('.pd-day')).toHaveCount(7); await expect(page.locator('#d0title')).toHaveValue('Aterrizáis.');
  await expect(page.locator('#pdReady')).toContainText('where they sleep on night 1, 2, 3, 4, 5, 6');
  await page.fill('#d0sleep', 'One'); await page.locator('#d0sleep').blur();
  for (let i = 1; i < 6; i++) await page.fill(`#d${i}sleep`, 'Bed ' + i);
  await page.fill('#pdTitle', 'Elefantes'); await page.fill('#pdDepart', '2099-07-03'); await page.locator('#pdDepart').blur();
  await expect(page.locator('.pd-day legend').nth(1)).toHaveText('Day 2, Saturday, 4 July'.replace('Saturday, ', 'Saturday '));
  await page.fill('#pdPrice', '5000'); await page.fill('#pdDep', '6000'); await page.fill('#pdBal', '2099-05-01'); await page.fill('#pdValid', later(10));
  await expect(page.locator('#pdReady')).toHaveText('Before you can send it: the deposit.');
  await page.fill('#pdDep', '1000'); await expect(page.locator('#pdSend')).toBeEnabled();
  // a lost connection keeps the words, and does not send
  await page.evaluate(() => { window.__down = true; }); await page.fill('#pdNote', 'Hola Ana.'); await expect(page.locator('#pdSaved')).toContainText('Not saved');
  await page.locator('#pdSend').click(); expect(await page.evaluate(() => window.__db.proposals[0].state)).toBe('draft');
  await page.evaluate(() => { window.__down = false; });
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT, fullPage: true });
  const [look] = await Promise.all([context.waitForEvent('page'), page.locator('[data-pd=look]').click()]);
  await expect(look.locator('#jyTitle')).toHaveText('Elefantes'); await expect(look.locator('#jyPrice')).toContainText('5.000'); await expect(look.locator('#jyFor')).toContainText('Para Ana Gil'); await look.close();
  await page.locator('#pdSend').click(); await expect(page.locator('.pd-state')).toContainText('Version 1 is with the client');
  const db = await page.evaluate(() => window.__db); expect(db.proposals[0]).toMatchObject({ state: 'sent', note: 'Hola Ana.', price: 5000 }); expect(db.bookings[0]).toMatchObject({ return_date: '2099-07-09', lang: 'es', enquiry_id: 'e1' });
  await expect(page.locator('.pd-state a')).toHaveAttribute('href', /^mailto:ana@example\.com\?subject=Vuestro/); await expect(page.locator('#pdSend')).toHaveCount(0);
  await page.locator('[data-pd=version]').click(); await expect(page.locator('#pdSend')).toHaveText('Send version 2'); await expect(page.locator('.pd-day')).toHaveCount(7);
  await page.evaluate(() => window.__db.proposal_replies.push({ id: 'r1', proposal_id: window.__db.proposals[0].id, kind: 'change', name: 'Ana Gil', message: '<b>más</b> noches', status: 'new', created_at: '2026-12-03T00:00:00Z' }));
  await page.locator('[data-pd=close]').click(); await expect(page.locator('#bkList')).toContainText('<b>más</b> noches'); await expect(page.locator('#cPlan')).toHaveText('1');
  await page.locator('[data-planread]').click(); await expect(page.locator('#cPlan')).toBeHidden();
  expect(errors).toEqual([]);
});

const BOOKING = { traveller_name: 'Test <b>One</b>', party_note: 'two people', journey_title: 'The mountain and the sea', depart_date: '2099-07-03', return_date: '2099-07-05', status: 'proposed', itinerary_url: 'javascript:alert(1)', timeline: [], practical: [], documents: [] };
const PLAN = { version: 3, state: 'sent', open: true, note: 'Hello.', days: [{ place: 'arusha', title: 'You <i>land</i>.', words: 'Dinner.', sleep: 'A bed', img: '../../x' }, { place: 'zanzibar', title: 'The sea.', words: 'Swim.', sleep: 'Another', fly: true, img: 'zanzibar-gold' }, { place: 'zanzibar', title: 'Home.', words: 'Fly.', home: true }], included: ['Beds'], not_included: ['Visa'], who_answers: 'Baraka', guide: 'Sadick', price: 4800.5, currency: 'EUR', price_for: '', deposit: 1000, balance_due: '2099-05-01', if_plans_change: 'Tell us.', valid_until: later(5), lang: 'en' };
async function client(page, plan, answers = []) {
  const got = [];
  await page.route('**/rest/v1/rpc/get_booking', r => r.fulfill({ json: [BOOKING] })); await page.route('**/rest/v1/rpc/get_proposal', r => r.fulfill({ json: plan }));
  await page.route('**/rest/v1/rpc/answer_proposal', r => { got.push(r.request().postDataJSON()); const a = answers.shift(); return a ? r.fulfill({ json: a }) : r.abort(); });
  await page.goto('/journey.html?k=' + 'a'.repeat(32)); return got;
}
for (const width of [340, 768, 1280]) test(`client: reads the plan and says yes ${width}`, async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message)); await page.setViewportSize({ width, height: 850 });
  const got = await client(page, PLAN, [null, { ok: true, state: 'accepted' }]);
  await expect(page.locator('#jyFor')).toContainText('For Test <b>One</b>, two people. 3 July to 5 July 2099.');
  await expect(page.locator('.tr-ch')).toHaveCount(3); await expect(page.locator('.tr-ch h2').first()).toHaveText('You <i>land</i>.'); await expect(page.locator('.tr-ch img')).toHaveCount(1);
  await expect(page.locator('#jyPrice')).toHaveText('€4,800.50'); await expect(page.locator('#jyBalance')).toHaveText('€3,800.50, by 1 May 2099.'); await expect(page.locator('#jyWho')).toHaveText('Baraka'); await expect(page.locator('#jyPlan')).toBeHidden();
  await page.locator('.jy-choice label').first().click(); await page.click('#jySend'); await expect(page.locator('#jyMsg')).toHaveText('Please write your name.'); expect(got).toHaveLength(0);
  await page.fill('#jyName', 'Ana Gil'); await page.click('#jySend'); await expect(page.locator('#jyMsg')).toContainText('It was not sent'); await expect(page.locator('#jyName')).toHaveValue('Ana Gil');
  await page.click('#jySend'); await expect(page.locator('#jySaid')).toContainText('Ana Gil said yes on'); await expect(page.locator('#jyCount')).toHaveText('Next: the deposit.'); await expect(page.locator('#jyAnswer')).toBeHidden();
  expect(got[1]).toMatchObject({ p_version: 3, p_kind: 'yes', p_name: 'Ana Gil' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0); expect(errors).toEqual([]);
});

test('client: a change, in Spanish, and an old version', async ({ page }) => {
  const got = await client(page, { ...PLAN, lang: 'es' }, [{ ok: false, why: 'version' }, { ok: true, state: 'sent' }]);
  await expect(page.locator('html')).toHaveAttribute('lang', 'es'); await expect(page.locator('#jyCost h2')).toHaveText('Lo que cuesta.');
  await page.locator('.jy-choice label').nth(1).click(); await page.fill('#jyWords', 'Una noche más'); await page.fill('#jyName', 'Ana'); await page.click('#jySend');
  await expect(page.locator('#jyMsg')).toContainText('versión más nueva'); await page.click('#jySend'); await expect(page.locator('#jyForm')).toContainText('Gracias.'); expect(got[1].p_message).toBe('Una noche más');
});

test('client: a date that has passed cannot be accepted, and an accepted plan stays', async ({ page }) => {
  await client(page, { ...PLAN, open: false }); await expect(page.locator('.jy-choice label:visible')).toHaveCount(1);
  await page.unrouteAll(); await client(page, { ...PLAN, state: 'accepted', open: false, answered_name: 'Ana', answered_at: '2026-12-20T10:00:00Z' }); await expect(page.locator('#jySaid')).toHaveText('Ana said yes on 20 December 2026.'); await expect(page.locator('#jyAnswer')).toBeHidden();
});

test('client: no key, no connection, and the example', async ({ page }) => {
  await page.goto('/journey.html'); await expect(page.locator('#notfound h1')).toBeVisible();
  await page.click('#jySee'); await expect(page.locator('#jyFor')).toContainText('An example'); await expect(page.locator('#jyPrice')).toHaveText('One price.');
  await page.locator('.jy-choice label').first().click(); await page.fill('#jyName', 'Someone'); await page.click('#jySend'); await expect(page.locator('#jyMsg')).toContainText('nothing was sent');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
  await page.route('**/rest/v1/rpc/**', r => r.abort()); await page.goto('/journey.html?k=' + 'b'.repeat(32)); await expect(page.locator('#offline h1')).toBeVisible();
});

test('desk to client: a plan with Kilimanjaro becomes their own climb', async ({ page, context }) => {
  test.setTimeout(120000); const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('dialog', d => d.accept());
  await page.route('https://esm.sh/**', r => r.fulfill({ contentType: 'text/javascript', body: FAKE, headers: { 'access-control-allow-origin': '*' } }));
  await page.goto('/admin.html'); await page.locator('.tab[data-view=people]').click(); await page.locator('.pe-row', { hasText: 'Ana Gil' }).click(); await page.locator('#peOne [data-planfor=e1]').click();
  await page.selectOption('#pdRoute', { label: 'Kilimanjaro and the sea, 13 days' }); await page.locator('[data-pd=write]').click(); await expect(page.locator('.pd-day')).toHaveCount(13);
  await page.fill('#pdDepart', '2099-07-03'); await page.locator('#pdDepart').blur(); await expect(page.locator('#pdClimbSay')).toContainText('Choose the route');
  await page.selectOption('#pdClimb', 'machame'); await expect(page.locator('#pdClimbSay')).toContainText('sleeps 6 nights on the mountain, and here there are 7'); await expect(page.locator('.pd-word')).toHaveCount(0);
  await page.locator('[data-pd=camps]').click(); await expect(page.locator('.pd-day')).toHaveCount(12); await expect(page.locator('#pdClimbSay')).toContainText('The summit is on Thursday 9 July.');
  await expect(page.locator('#d3title')).toHaveValue('Barranco.'); await expect(page.locator('#d3sleep')).toHaveValue('Campamento Barranco, en vuestra tienda'); await expect(page.locator('#d6title')).toHaveValue('La cumbre, y bajar hasta Mweka.');
  await page.fill('#pdClimbers', 'Ana y Luis'); await expect(page.locator('.pd-word')).toHaveCount(7); await page.fill('#d3note', 'Mañana, <la pared>.'); await page.fill('#d6top', 'Escríbeme desde arriba.');
  await page.locator('[data-pd=camps]').click(); await expect(page.locator('#d3note')).toHaveValue('Mañana, <la pared>.'); await expect(page.locator('#d6top')).toHaveValue('Escríbeme desde arriba.');   // the words stay
  const [look] = await Promise.all([context.waitForEvent('page'), page.locator('[data-pd=look]').click()]); look.on('pageerror', e => errors.push(e.message));
  await expect(look.locator('.ki-name')).toHaveText('Ana y Luis', { timeout: 20000 }); await expect(look.locator('.ki-step')).toHaveCount(8, { timeout: 20000 });
  await expect(look.locator('.ki-step').first()).toContainText('Noche 1 de 6'); await expect(look.locator('.ki-step').first()).toContainText('4 de julio'); await expect(look.locator('.ki-step[data-kind=top]')).toContainText('9 de julio');
  await expect(look.locator('.ki-word')).toHaveCount(2); await expect(look.locator('.ki-word p').first()).toHaveText('Mañana, <la pared>.'); await expect(look.locator('.ki-step[data-kind=top] .ki-word p')).toHaveText('Escríbeme desde arriba.');
  await expect(look.locator('.ki-ours')).toHaveText('Esta es vuestra mañana, Ana y Luis.'); await expect(look.locator('.ki-night h2')).toHaveText('Vuestra última noche.'); await expect(look.locator('.ki-pick')).toBeHidden(); await expect(look.locator('.eh-talk')).toContainText('Escríbenos'); await expect(look.locator('footer.ef')).toContainText('Decidir'); await expect(look.locator('#ehOverlay')).toContainText('Subir'); await expect(look.locator('.ki-date')).toBeHidden();
  const left = await look.evaluate(() => { const o = [], w = document.createTreeWalker(document.querySelector('.ki'), 4); while (w.nextNode()) { const e = w.currentNode.parentElement; if (!/STYLE|SCRIPT/.test(e.tagName) && !e.closest('[hidden],.ki-pick,.ki-date-l,.ki-moons,.ki-go')) o.push(w.currentNode.data.trim()); } return o.filter(s => /\b(the|and|with|your|when|see|night|days?|from|you|sunrise|moon)\b/i.test(s)); }); expect(left).toEqual([]);
  expect(await look.evaluate(() => /[?&](route|top)=/.test(location.href))).toBe(false); expect(errors).toEqual([]);
});

test('client: a climb with the wrong number of nights is not drawn, and the rest of the plan stays', async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  const D = [0, 1, 2].map(i => ({ place: 'kilimanjaro', route: 'lemosho', title: 'Camp ' + i, words: 'Walk.', sleep: 'Tent', note: i ? '' : 'Slowly.' })); await client(page, { ...PLAN, days: [...D, { place: 'moshi', title: 'Home.', words: 'Fly.', home: true }] });
  await expect(page.locator('.tr-ch')).toHaveCount(4); await expect(page.locator('.jy-word')).toContainText('Slowly.'); await page.waitForTimeout(500); await expect(page.locator('#jyClimb')).toBeHidden(); expect(errors).toEqual([]);
});

for (const width of [390, 1366]) test(`the invented climb shows what a client receives, ${width}`, async ({ page }) => {
  test.setTimeout(90000); const errors = []; page.on('pageerror', e => errors.push(e.message)); await page.emulateMedia({ reducedMotion: 'reduce' }); await page.setViewportSize({ width, height: 850 });
  await page.goto('/journey.html#climb'); await expect(page.locator('.ki-real')).toHaveCount(1, { timeout: 40000 }); await expect(page.locator('.ki-name')).toHaveText('Ana and Tom');
  const n = await page.locator('.ki-name').evaluate(e => { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return [b.left, b.right, innerWidth]; }); expect(n[0]).toBeGreaterThanOrEqual(0); expect(n[1]).toBeLessThanOrEqual(n[2]); expect(n[1] - n[0]).toBeGreaterThan(n[2] * .6);
  await expect(page.locator('.ki-night-out')).toContainText('A full moon.'); await expect(page.locator('.ki-step')).toHaveCount(9); await expect(page.locator('#jyPrice')).toHaveText('One price.');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0); expect(errors).toEqual([]);
});

/* A group in which each one pays their own part: written once, added up by the desk, and followed until the last payment. */
const GROUP = { ...PLAN, lang: 'es', price: 3980, deposit: 400, days: [{ ...PLAN.days[0], title: 'Arusha → Tarangire', part: 'El safari', part_words: 'Tres días.', mark: 'Cumpleaños de Luis' }, ...PLAN.days.slice(1)],
  people: [{ name: 'Ana', from: 1, to: 3, lines: [{ what: 'Safari', note: 'Para dos.', amount: 2600 }, { what: 'Descuento', amount: -200 }, { what: 'Extensión', amount: 580 }, { what: 'Traslado', amount: 0 }], pay: [300, 1790, 890], notes: ['Una <b>nota</b>.'] }, { name: 'Luis', from: 2, to: 3, lines: [{ what: 'Safari', amount: 1000 }], pay: [100, 600, 300], notes: [] }], payments: [{ who: 'Ana', amount: 300, on: '2098-12-01' }] };
for (const width of [340, 1280]) test(`client: each traveller sees their own price and what has arrived ${width}`, async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message)); await page.setViewportSize({ width, height: 850 }); await client(page, GROUP);
  await expect(page.locator('#jyOne .jy-price')).toHaveText('2.980\u00a0€'); await expect(page.locator('#jyOne .jy-pricefor')).toHaveText('Ana, del 3 de julio al 5 de julio. 3 días y 2 noches.');
  await expect(page.locator('.jy-sum li')).toHaveCount(4); await expect(page.locator('.jy-sum li').last()).toContainText('Sin cargo'); await expect(page.locator('.jy-pays li').first()).toContainText('Recibido.'); await expect(page.locator('.jy-pays li').nth(1)).not.toContainText('Recibido.');
  await expect(page.locator('.jy-got')).toHaveText('Hemos recibido 300\u00a0€. Quedan 2.680\u00a0€.'); await expect(page.locator('.jy-notes')).toHaveText('Una <b>nota</b>.'); await expect(page.locator('#jyDeposit')).toBeHidden(); await expect(page.locator('#jyIf')).toBeVisible();
  await page.locator('#jyNames button').nth(1).click(); await expect(page.locator('#jyOne .jy-price')).toHaveText('1.000\u00a0€'); await expect(page.locator('.jy-got')).toHaveCount(0); await expect(page.locator('#jyOne .jy-pricefor')).toContainText('2 días y 1 noche.');
  await expect(page.locator('.jy-part')).toContainText('El safari'); await expect(page.locator('.tr-when').first()).toContainText('Cumpleaños de Luis'); await expect(page.locator('.tr-ch').first().locator('h3')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0); expect(errors).toEqual([]);
});
test('client: after the yes, the page follows every payment of the group', async ({ page }) => {
  await client(page, { ...GROUP, state: 'accepted', open: false, answered_name: 'Ana', answered_at: '2026-12-20T10:00:00Z' });
  await expect(page.locator('#jyCount')).toHaveText('Ahora: la reserva.'); await expect(page.locator('#jySteps')).toContainText('Recibido de 1 de 2.'); await expect(page.locator('#jySteps li')).toHaveCount(6);
});
test('desk: a price for each traveller adds itself up, and the money is written as it arrives', async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('dialog', d => d.accept());
  await page.route('https://esm.sh/**', r => r.fulfill({ contentType: 'text/javascript', body: FAKE, headers: { 'access-control-allow-origin': '*' } }));
  await page.goto('/admin.html'); await page.locator('.tab[data-view=people]').click(); await page.locator('.pe-row', { hasText: 'Ana Gil' }).click(); await page.locator('#peOne [data-planfor=e1]').click();
  await page.selectOption('#pdRoute', { index: 1 }); await page.locator('[data-pd=write]').click(); const n = await page.locator('.pd-day[data-day]').count(); for (let i = 0; i < n - 1; i++) await page.fill(`#d${i}sleep`, 'Bed'); await page.locator('#d0part').evaluate(e => e.closest('details').open = true); await page.fill('#d0part', 'The safari');
  await page.locator('[data-pd=person]').click(); await page.fill('#m0name', 'Ana'); await page.fill('#m0lines', 'Safari | for two | 4740\nMara | 580,00'); await expect(page.locator('[data-man="0"] [data-say]')).toContainText('€5,320 in all.'); await expect(page.locator('#pdReady')).toContainText('a price that adds up for Ana');
  await page.locator('[data-man="0"] [data-man-do=split]').click(); await expect(page.locator('#m0pay0')).toHaveValue('540'); await expect(page.locator('#m0pay1')).toHaveValue('3200'); await expect(page.locator('#m0pay2')).toHaveValue('1580');
  await page.locator('[data-pd=person]').click(); await page.fill('#m1name', 'Luis'); await page.fill('#m1lines', 'Safari | mil'); await expect(page.locator('[data-man="1"] [data-say]')).toContainText('needs an amount'); await expect(page.locator('#pdPrice')).toHaveValue('');
  await page.fill('#m1lines', 'Safari | 8170'); await page.locator('[data-man="1"] [data-man-do=split]').click(); await expect(page.locator('#m1pay1')).toHaveValue('4910'); await expect(page.locator('#pdPrice')).toHaveValue('13490'); await expect(page.locator('#pdDep')).toHaveValue('1360');
  await page.fill('#pdTitle', 'Elefantes'); await page.fill('#pdDepart', '2099-07-03'); await page.fill('#pdBal', '2099-05-01'); await page.fill('#pdValid', later(10)); await expect(page.locator('#pdSend')).toBeEnabled();
  if (process.env.SHOT2) await page.locator('#pdPeople').screenshot({ path: process.env.SHOT2 });
  await page.locator('#pdSend').click(); await expect(page.locator('#pdMoney')).toContainText('€0 of €13,490'); await expect(page.locator('#pdMoney')).toContainText('Next: €540 for the reservation.');
  await page.fill('#pmSum', '540'); await page.locator('[data-pd=paid]').click(); await expect(page.locator('#pdMoney')).toContainText('€540 of €5,320. Next: €3,200 for the final arrangements.');
  if (process.env.SHOT3) await page.locator('.pd-state').screenshot({ path: process.env.SHOT3 });
  const db = await page.evaluate(() => window.__db); expect(db.bookings[0].payments).toMatchObject([{ who: 'Ana', amount: 540 }]); expect(db.proposals[0].people).toHaveLength(2); expect(db.proposals[0].days[0].part).toBe('The safari');
  await page.locator('[data-unpay="0"]').click(); await expect(page.locator('#pdMoney')).toContainText('€0 of €13,490'); expect(errors).toEqual([]);
});

test('client: while prices are hidden the page says so, and nobody can say yes', async ({ page }) => {
  await client(page, { ...PLAN, prices: 'hidden', price: null, deposit: null, balance_due: null, people: [], payments: [] });
  await expect(page.locator('#jyCost h2')).toHaveText('What it includes.'); await expect(page.locator('#jyPrice')).toBeHidden(); await expect(page.locator('#jyPriceFor')).toHaveText('Baraka gives you the price in person.'); await expect(page.locator('#jyDeposit')).toBeHidden(); await expect(page.locator('#jyIf')).toBeVisible();
  await expect(page.locator('.jy-choice label:visible')).toHaveCount(1); expect(await page.locator('main').innerText()).not.toMatch(/NaN|null|undefined/);
});
test('desk: what the preview shows follows the choice about prices, and the money adds up', async ({ page, context }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('dialog', d => d.accept()); await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const P2 = { ...GROUP, id: 'p1', booking_id: 'b1', valid_until: later(9) }; const seeded = FAKE.replace("bookings:[], proposals:[]", `bookings:[{id:'b1',token:'${'a'.repeat(32)}',traveller_name:'Ana y Luis',journey_title:'El viaje',lang:'es',status:'proposed',depart_date:'2099-07-03',payments:[],costs:[]},{id:'b2',token:'${'b'.repeat(32)}',traveller_name:'Draft',journey_title:'Borrador',lang:'es',status:'planning',depart_date:'2099-08-03',payments:[],costs:[]}], proposals:${JSON.stringify([P2, { ...GROUP, id: 'p2', booking_id: 'b2', state: 'draft', prices: 'hidden', who_answers: 'B' }])}`); expect(seeded).not.toBe(FAKE);
  await page.route('https://esm.sh/**', r => r.fulfill({ contentType: 'text/javascript', body: seeded, headers: { 'access-control-allow-origin': '*' } })); await page.goto('/admin.html');
  await page.locator('.tab[data-view=money]').click(); await expect(page.locator('.mo-top')).toContainText('€3,980'); const list = page.locator('#moneyDesk section').first(); await expect(list.locator('li')).toHaveCount(2); await expect(list).toContainText('€300'); await expect(list).not.toContainText('Borrador');
  await list.locator('[data-in]').first().click(); await expect(page.locator('.mo-top dd').first()).toHaveText('€300'); await expect(list.locator('li').filter({ hasText: 'Ana' })).toContainText('€1,790');
  await page.fill('#moWho', 'A guide'); await page.fill('#moWhat', 'Eight days'); await page.fill('#moSum', '800'); await page.click('#moForm button'); await expect(page.locator('.mo-top dd').nth(2)).toHaveText('€800'); await expect(page.locator('.mo-trips li').first()).toContainText('€3,180');
  if (process.env.SHOT4) await page.screenshot({ path: process.env.SHOT4, fullPage: true });
  await page.locator('[data-pay]').click(); await expect(page.locator('.mo-top dd').nth(2)).toHaveText('€0'); await page.locator('[data-state]').click(); expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/Statement for A guide[\s\S]*Paid\n[\s\S]*Eight days, €800/);
  await page.setViewportSize({ width: 360, height: 800 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0); if (process.env.SHOT4) await page.screenshot({ path: process.env.SHOT4.replace('.png', '-phone.png') }); await page.setViewportSize({ width: 1280, height: 900 });
  await page.locator('.tab[data-view=bookings]').click(); await page.locator('#bkList [data-plan=b2]').click(); await expect(page.locator('#pdPrices')).toHaveValue('hidden');
  let [look] = await Promise.all([context.waitForEvent('page'), page.locator('[data-pd=look]').click()]); await expect(look.locator('#jyCost h2')).toHaveText('Lo que incluye.'); expect(await look.evaluate(() => localStorage.getItem('enkiama.look'))).not.toMatch(/2600|Descuento|3980/); await look.close();
  await page.selectOption('#pdPrices', 'total'); [look] = await Promise.all([context.waitForEvent('page'), page.locator('[data-pd=look]').click()]); await expect(look.locator('#jyOne .jy-price')).toContainText('2.980'); await expect(look.locator('.jy-sum li')).toHaveCount(1); await expect(look.locator('main')).not.toContainText('Descuento');
  expect(errors).toEqual([]);
});

test('a journey booked elsewhere: its money counts, its page is closed, and nobody is asked for a yes', async ({ page, context }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message)); const asked = []; page.on('dialog', d => { asked.push(d.message()); d.accept(); });
  const seeded = FAKE.replace("bookings:[], proposals:[]", `bookings:[{id:'b1',token:'${'a'.repeat(32)}',traveller_name:'Ana y Luis',journey_title:'El viaje',lang:'es',status:'planning',booked:false,depart_date:'2099-07-03',payments:[],costs:[]}], proposals:${JSON.stringify([{ ...GROUP, id: 'p1', booking_id: 'b1', state: 'draft', valid_until: null, prices: 'hidden' }])}`);
  await page.route('https://esm.sh/**', r => r.fulfill({ contentType: 'text/javascript', body: seeded, headers: { 'access-control-allow-origin': '*' } })); await page.goto('/admin.html');
  await page.locator('.tab[data-view=bookings]').click(); await page.locator('#bkList [data-plan=b1]').click(); await expect(page.locator('#pdReady')).toContainText('until when you hold it');
  await page.locator('#pdBooked').check(); await expect(page.locator('#pdValid')).toBeHidden(); await expect(page.locator('#pdSend')).toHaveText('Open the page for them'); await expect(page.locator('#pdSend')).toBeEnabled(); await expect(page.locator('#pdReady')).toContainText('The page is closed'); await expect(page.locator('#pdSaved')).toHaveText('Saved'); await expect(page.locator('.pd-state')).toHaveCount(0);
  const [look] = await Promise.all([context.waitForEvent('page'), page.locator('[data-pd=look]').click()]); await expect(look.locator('#jySaid')).toHaveText('Vuestro viaje está reservado.'); await expect(look.locator('#jyAnswer')).toBeHidden(); await expect(look.locator('#jyDays')).toContainText('días.'); await expect(look.locator('#jyPath')).toBeHidden(); expect(await look.locator('main').innerText()).not.toMatch(/reservado nada|dijo que sí|NaN|null/); await look.close();
  await page.locator('[data-pd=close]').click(); await expect(page.locator('#bkList')).toContainText('Booked. Their page is closed'); expect(await page.evaluate(() => [window.__db.bookings[0].status, window.__db.proposals[0].state])).toEqual(['confirmed', 'draft']);
  await page.locator('.tab[data-view=money]').click(); await expect(page.locator('#moneyDesk section').first().locator('li')).toHaveCount(2); await expect(page.locator('.mo-trips')).toContainText('Booked.');
  await page.locator('.tab[data-view=bookings]').click(); await page.locator('#bkList [data-plan=b1]').click(); await page.locator('#pdSend').click(); expect(asked.at(-1)).toMatch(/^Open the page\?/); await expect(page.locator('.pd-state')).toContainText('Their page is open, version 3.'); expect(errors).toEqual([]);
});
test('client: a booked journey with its prices follows the payments', async ({ page }) => {
  await client(page, { ...GROUP, booked: true, open: false, valid_until: null }); await expect(page.locator('#jySaid')).toHaveText('Vuestro viaje está reservado.'); await expect(page.locator('#jyAnswer')).toBeHidden(); await expect(page.locator('#jySteps li').first()).toContainText('El viaje está reservado'); await expect(page.locator('#jySteps')).toContainText('Recibido de 1 de 2.');
});

test('desk: the page of the guide, opened, read back, closed, with no price in it', async ({ page, context }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('dialog', d => d.accept());
  const B = { id: 'b1', token: 'a'.repeat(32), traveller_name: 'Ana Gil', contact: 'ana@example.com', party_note: 'two friends', journey_title: 'Elefantes', depart_date: later(2), return_date: later(4), status: 'accepted', lang: 'es', booked: true, payments: [], costs: [], created_at: '2026-12-02T00:00:00Z' };
  const S = { id: 'p1', booking_id: 'b1', version: 1, state: 'sent', note: 'A private letter', days: PLAN.days, included: [], not_included: [], guide: 'Sadick', who_answers: 'Enkiama.', price: 5000, deposit: 500, currency: 'EUR', prices: 'full', people: [], created_at: '2026-12-02T00:00:00Z' };
  const fake = FAKE.replace('bookings:[], proposals:[]', `bookings:[${JSON.stringify(B)}], proposals:[${JSON.stringify(S)}], guide_pages:[], guide_notes:[{booking_id:'b1',day:1,body:'All <b>well</b>.',updated_at:'2026-12-05T18:00:00Z'}]`);
  await page.route('https://esm.sh/**', r => r.fulfill({ contentType: 'text/javascript', body: fake, headers: { 'access-control-allow-origin': '*' } }));
  await page.goto('/admin.html'); await expect(page.locator('#todayAhead')).toContainText('The guide, day 1: All <b>well</b>.'); await page.locator('#todayAhead [data-plan]').click();
  const g = page.locator('.pd-guide'); await expect(g).toContainText('Day 1. All <b>well</b>.'); await page.fill('#gdNote', 'Ana walks slowly.'); await g.locator('.pd-more summary').click(); await page.fill('#gd0', 'Airport at 19:40.');
  const [look] = await Promise.all([context.waitForEvent('page'), g.locator('[data-gp=look]').click()]); await expect(look.locator('#gToday')).toContainText('Airport at 19:40'); await expect(look.locator('#gNote')).toHaveText('Ana walks slowly.'); expect(await look.evaluate(() => localStorage.getItem('enkiama.look.guide'))).not.toMatch(/5000|500|private letter|example\.com/); await look.close();
  await g.locator('[data-gp=open]').click(); await expect(g.locator('summary').first()).toHaveText('The guide’s page, open'); let row = await page.evaluate(() => window.__db.guide_pages[0]); expect(row).toMatchObject({ booking_id: 'b1', open: true, note: 'Ana walks slowly.' }); expect(row.days[0]).toBe('Airport at 19:40.');
  await expect(g.getByLabel('Link for the guide')).toHaveValue(new RegExp('/guide\\.html\\?g=' + row.token + '$')); await g.locator('[data-gp=new]').click(); await expect(g.getByLabel('Link for the guide')).toHaveValue(/g=[0-9a-f]{32}$/); await expect(g.getByLabel('Link for the guide')).not.toHaveValue(new RegExp(row.token));
  if (process.env.SHOT) await g.screenshot({ path: process.env.SHOT });
  await g.locator('[data-gp=shut]').click(); await expect(g.locator('summary').first()).toHaveText('The guide’s page, closed'); await expect(g.getByLabel('Link for the guide')).toHaveCount(0); expect(errors).toEqual([]);
});
