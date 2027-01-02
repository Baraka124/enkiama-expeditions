/* The morning email with a stand-in database and post office. node --experimental-strip-types tests/db/morning.mjs */
import assert from 'node:assert/strict'; import { readFileSync, writeFileSync, copyFileSync, mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const dir = mkdtempSync(join(tmpdir(), 'morning-')); writeFileSync(join(dir, 'package.json'), '{"type":"module"}');
copyFileSync('supabase/functions/morning/desk.js', join(dir, 'desk.js')); writeFileSync(join(dir, 'index.ts'), readFileSync('supabase/functions/morning/index.ts', 'utf8').replace(/^import "jsr.*$/m, ''));
let handler, T, post = 200; const sent = [], Real = Date;
let clock = Real.parse('2027-01-05T06:00:10Z'); globalThis.Date = class extends Real { constructor(...a) { a.length ? super(...a) : super(clock); } static now() { return clock; } };
globalThis.Deno = { env: { get: k => ({ RESEND_API_KEY: 'x', SUPABASE_URL: 'http://db', SUPABASE_SERVICE_ROLE_KEY: 'k' })[k] }, serve: f => { handler = f; } };
globalThis.fetch = async (u, o = {}) => {
  if (u.includes('resend')) { if (post === 200) sent.push(JSON.parse(o.body)); return new Response('{}', { status: post }); }
  const q = new URL(u), t = q.pathname.split('/').pop(); if (!T[t]) return new Response('', { status: 500 });
  if (o.method === 'POST') { T[t].push({ created_at: new Date().toISOString(), ...JSON.parse(o.body) }); return new Response('', { status: 201 }); }
  let r = [...T[t]]; const a = q.searchParams.get('action'), k = q.searchParams.get('key'); if (a) r = r.filter(x => a.startsWith('like.') ? x.action.startsWith(a.slice(5, -1)) : x.action === a.slice(3)); if (k) r = r.filter(x => x.key === k.slice(3));
  if ((q.searchParams.get('order') || '').endsWith('.desc')) r.reverse(); return new Response(JSON.stringify(r)); };
await import(join(dir, 'index.ts'));
const ring = async (body = {}, secret = 's3') => { const n = sent.length, r = await handler(new Request('http://x', { method: 'POST', headers: { 'x-enkiama-secret': secret }, body: JSON.stringify(body) })); return { ...(await r.json()), status: r.status, mail: sent.length > n ? sent.at(-1) : null }; };
const day = d => new Real(clock + d * 864e5).toISOString().slice(0, 10), ago = d => new Real(clock - d * 864e5).toISOString(), on = (s, h = 6) => { clock = Real.parse(`2027-${s}T0${h}:00:10Z`); };
const blank = () => ({ app_config: [{ key: 'notify_secret', value: 's3' }], enquiries: [], companions: [], journey_interest: [], messages: [], bookings: [], proposals: [], proposal_replies: [], letters: [], admin_audit: [] });
T = blank(); T.bookings = [{ id: 'b1', token: 't', traveller_name: 'Ana & Luis', lang: 'es', contact: 'ana@mail.com', status: 'proposed', booked: false, payments: [], costs: [], created_at: ago(20) }]; T.proposals = [{ id: 'p1', booking_id: 'b1', version: 1, state: 'sent', price: 1000, deposit: 100, currency: 'EUR', valid_until: day(40), sent_at: ago(6), people: [], days: [] }];
assert.equal((await ring({}, 'wrong')).status, 401); on('01-05', 5); assert.equal((await ring()).why, 'not seven yet'); on('01-05');
let r = await ring(); assert.ok(r.mail); assert.equal(r.mail.subject, 'Ana & Luis: nobody has said anything about their plan for 6 days'); assert.match(r.mail.html, /Ana &amp; Luis/); assert.doesNotMatch(r.mail.html + r.mail.text, /ana@mail|journey\?k=/);
assert.equal((await ring()).why, 'already today'); on('01-06'); assert.equal((await ring()).why, 'nothing new'); assert.ok((await ring({ now: true })).mail);
on('01-11'); assert.ok((await ring()).mail, 'Monday repeats what is open');
on('01-12'); T.enquiries.push({ id: 'e1', name: 'Tom\r\nBcc: x', contact: 'tom@mail.com', message: 'Hello', status: 'new', created_at: ago(1), confirm_key: 'k', confirmed_at: ago(1) }); r = await ring(); assert.equal(r.things, 2); assert.equal(r.mail.subject, 'Two things need you today'); on('01-13'); assert.ok((await ring()).mail, 'somebody still waits'); T.enquiries[0].status = 'replied'; on('01-14'); assert.equal((await ring()).why, 'nothing new');
T.admin_audit.push({ action: 'remembered none', detail: 'quiet:p1', created_at: ago(0) }); on('01-15'); assert.equal((await ring()).why, 'nothing');
on('07-06', 5); T.bookings[0].depart_date = day(20); T.bookings[0].booked = true; T.bookings[0].payments = [{ who: 'Ana & Luis', amount: 1000 }]; assert.match((await ring()).mail.subject, /they leave in 20 days/, 'summer time'); on('07-06', 6); assert.equal((await ring()).why, 'not seven yet');
T.proposals[0].state = 'accepted'; on('07-10', 5); post = 500; const n = T.admin_audit.length; assert.equal((await ring({ now: true })).status, 502); assert.equal(T.admin_audit.length, n, 'not sent, not written down'); delete T.bookings; assert.equal((await ring({ now: true })).status, 500);
assert.ok(T.admin_audit.filter(a => a.action === 'morning').every(a => /^([0-9a-f]{12} ?)+$/.test(a.detail)));
/* an email to look at */
if (process.argv[2]) { T = blank(); post = 200; on('01-04'); const E = (id, name, d) => ({ id, name, contact: id + '@mail.com', message: 'x', status: 'new', created_at: ago(d), confirm_key: 'k', confirmed_at: ago(d) }); T.enquiries = [E('e1', 'Marta Ferrer', .3), E('e2', 'Tom Hale', 3)];
  T.bookings = [{ id: 'b1', traveller_name: 'The Vidal sisters', contact: 'v@mail.com', status: 'proposed', payments: [], costs: [], created_at: ago(20) }, { id: 'b2', traveller_name: 'Nuria and Pau', booked: true, status: 'confirmed', depart_date: day(28), payments: [{ who: 'Nuria and Pau', amount: 1000 }], costs: [], created_at: ago(60) }]; const q = (b, m) => ({ id: 'p' + b, booking_id: b, version: 1, price: 1000, deposit: 100, currency: 'EUR', people: [], days: [], ...m }); T.proposals = [q('b1', { state: 'sent', sent_at: ago(6), valid_until: day(20) }), q('b2', { state: 'accepted' })];
  writeFileSync(process.argv[2], (await ring()).mail.html); }
console.log('the morning email: all true');
