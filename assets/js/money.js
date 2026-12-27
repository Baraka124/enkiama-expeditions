/* The money of every journey in one place: what has arrived, what is still to come, what we owe the team and the lodges, and what is left.
   Money in lives in bookings.payments, money out in bookings.costs. Clients never receive the second. */
import { owes } from './plan-desk.js';
const cents = n => Math.round(n * 100) / 100, today = () => new Date().toISOString().slice(0, 10), total = (L, f) => cents(L.reduce((n, x) => n + (+f(x) || 0), 0));

/* one journey, reckoned: pure, so that it can be tested without a page */
export function reckon(b, p) {
  const cur = p?.currency || 'EUR', firm = !!p && (p.state !== 'draft' || !!b.booked), got = total(b.payments || [], x => x.amount), costs = b.costs || [], same = costs.filter(c => (c.currency || cur) === cur);
  const heads = p?.people?.length ? p.people.map(h => ({ who: h.name, sum: owes(h), pay: h.pay })) : p?.price > 0 ? [{ who: b.traveller_name, sum: +p.price, pay: [+p.deposit, cents(p.price - p.deposit)] }] : [];
  const coming = [];
  if (firm) heads.forEach(h => { let have = total((b.payments || []).filter(x => x.who === h.who), x => x.amount); h.pay.forEach((v, i) => { const left = cents(Math.max(0, v - have)); have = Math.max(0, cents(have - v)); if (left > 0) coming.push({ who: h.who, amount: left, step: i, by: i === 0 ? '' : i === 1 ? p.balance_due || '' : b.depart_date || '' }); }); });
  return { cur, firm, price: total(heads, h => h.sum), got, coming, to_come: total(coming, c => c.amount), paid: total(same.filter(c => c.paid), c => c.amount), owed: total(same.filter(c => !c.paid), c => c.amount), left: cents(total(heads, h => h.sum) - total(same, c => c.amount)) };
}

export function moneyDesk({ sb, esc, toast, write, audit }) {
  const box = document.getElementById('moneyDesk'), $ = id => document.getElementById(id); let rows = [];
  const say = (n, c) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: c, minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n), day = d => new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const name = b => b.journey_title || b.traveller_name;
  async function open() {
    box.innerHTML = rows.length ? box.innerHTML : '<p class="view-sub">Adding it up…</p>';
    const [b, p] = await Promise.all([sb.from('bookings').select('*').order('depart_date', { ascending: true }), sb.from('proposals').select('*').order('version', { ascending: false })]);
    if (b.error || p.error) { box.innerHTML = '<p class="view-sub">It did not open. Check the connection and try again.</p>'; return; }
    rows = b.data.filter(x => x.status !== 'archived').map(x => { const mine = p.data.filter(y => y.booking_id === x.id), plan = mine.find(y => y.state === 'accepted' || y.state === 'sent') || mine.find(y => y.state === 'draft'); return { b: x, p: plan, r: reckon(x, plan) }; });
    paint();
  }
  function paint() {
    const sums = key => { const o = {}; rows.forEach(x => { if (key !== 'owed' && key !== 'paid') { if (x.r[key]) o[x.r.cur] = cents((o[x.r.cur] || 0) + x.r[key]); } else (x.b.costs || []).filter(c => !!c.paid === (key === 'paid')).forEach(c => { const k = c.currency || x.r.cur; o[k] = cents((o[k] || 0) + +c.amount); }); }); return Object.entries(o).map(([c, n]) => say(n, c)).join(' and ') || say(0, 'EUR'); };
    const coming = rows.flatMap(x => x.r.coming.map(c => ({ ...c, x }))).sort((a, b) => (a.step - b.step) || (a.by || '').localeCompare(b.by || '')), next = coming.filter(c => !coming.some(d => d.x === c.x && d.who === c.who && d.step < c.step));
    const out = rows.flatMap(x => (x.b.costs || []).map((c, i) => ({ ...c, i, x }))), due = out.filter(c => !c.paid).sort((a, b) => (a.by || '9').localeCompare(b.by || '9')), done = out.filter(c => c.paid).sort((a, b) => b.paid.localeCompare(a.paid));
    const people = [...new Set(out.map(c => c.who))].sort(), late = d => d && d < today();
    box.innerHTML = `<dl class="mo-top"><div><dt>In</dt><dd>${sums('got')}</dd></div><div><dt>Still to come</dt><dd>${sums('to_come')}</dd></div><div><dt>To pay out</dt><dd>${sums('owed')}</dd></div></dl>
<section><h2>Next to arrive</h2>${next.length ? `<ul class="mo-list">${next.map(c => `<li><div><strong>${esc(c.who)}</strong><span>${esc(name(c.x.b))}. ${c.step ? (c.by ? (c.x.r.coming && c.step === 2 ? 'In the first week, from ' : 'By ') + day(c.by) : 'No date yet') : 'To confirm the journey'}${late(c.by) ? ', late' : ''}.</span></div><b>${say(c.amount, c.x.r.cur)}</b><button class="act" type="button" data-in="${rows.indexOf(c.x)}" data-who="${esc(c.who)}" data-sum="${c.amount}">It arrived</button></li>`).join('')}</ul>` : '<p class="view-sub">Nothing is waiting. A journey appears here once it is booked or its plan is sent.</p>'}</section>
<section><h2>Pay out</h2>${due.length ? `<ul class="mo-list">${due.map(c => `<li><div><strong>${esc(c.who)}</strong><span>${esc(c.what)}. ${esc(name(c.x.b))}${c.by ? `. By ${day(c.by)}${late(c.by) ? ', late' : ''}` : ''}.</span></div><b>${say(+c.amount, c.currency || c.x.r.cur)}</b><button class="act go" type="button" data-pay="${rows.indexOf(c.x)}" data-i="${c.i}">Paid</button><button class="act no" type="button" data-drop="${rows.indexOf(c.x)}" data-i="${c.i}">Remove</button></li>`).join('')}</ul>` : '<p class="view-sub">You owe nobody anything that is written here.</p>'}
${rows.length ? `<form class="mo-form" id="moForm"><h3>Write a payment to make</h3><div class="mo-grid"><div><label class="lbl" for="moWho">To whom</label><input class="in" id="moWho" list="moPeople" maxlength="80" required><datalist id="moPeople">${people.map(w => `<option value="${esc(w)}">`).join('')}</datalist></div><div><label class="lbl" for="moWhat">For what</label><input class="in" id="moWhat" maxlength="160" placeholder="Eight days of guiding" required></div><div><label class="lbl" for="moJourney">Journey</label><select class="in" id="moJourney">${rows.map((x, i) => `<option value="${i}">${esc(name(x.b))}</option>`).join('')}</select></div><div><label class="lbl" for="moSum">Amount</label><input class="in" id="moSum" type="number" min="0.01" step="0.01" inputmode="decimal" required></div><div><label class="lbl" for="moCur">Currency</label><select class="in" id="moCur"><option>EUR</option><option>USD</option><option>TZS</option></select></div><div><label class="lbl" for="moBy">Pay by</label><input class="in" id="moBy" type="date"></div></div><button class="act go">Write it down</button></form>` : ''}</section>
${people.length ? `<section><h2>Statement for one person</h2><p class="mo-state"><label class="lbl" for="moOne">Who</label><select class="in" id="moOne">${people.map(w => `<option>${esc(w)}</option>`).join('')}</select><button class="act" type="button" data-state>Copy it</button></p></section>` : ''}
<section><h2>Journey by journey</h2>${rows.length ? `<ul class="mo-list mo-trips">${rows.map(x => `<li><div><strong>${esc(name(x.b))}</strong><span>${x.r.firm ? (x.b.booked ? 'Booked.' : x.p.state === 'accepted' ? 'They said yes.' : 'With the client.') : 'Still being written.'}</span></div><dl><div><dt>Price</dt><dd>${say(x.r.price, x.r.cur)}</dd></div><div><dt>In</dt><dd>${say(x.r.got, x.r.cur)}</dd></div><div><dt>Costs</dt><dd>${say(cents(x.r.paid + x.r.owed), x.r.cur)}</dd></div><div><dt>Left</dt><dd>${say(x.r.left, x.r.cur)}</dd></div></dl></li>`).join('')}</ul><p class="view-sub">“Left” is the price less every cost written here in the same currency. It is only as true as the costs are complete.</p>` : '<p class="view-sub">No journeys yet.</p>'}</section>
${done.length ? `<section><h2>Paid out</h2><ul class="mo-list">${done.slice(0, 60).map(c => `<li><div><strong>${esc(c.who)}</strong><span>${esc(c.what)}. ${esc(name(c.x.b))}. Paid ${day(c.paid)}.</span></div><b>${say(+c.amount, c.currency || c.x.r.cur)}</b><button class="act" type="button" data-unpay="${rows.indexOf(c.x)}" data-i="${c.i}">Not paid yet</button></li>`).join('')}</ul></section>` : ''}`;
  }
  /* write one list back, and only believe it once the database says so */
  async function keep(x, field, list, what) {
    if (!await write(sb.from('bookings').update({ [field]: list }).eq('id', x.b.id))) return false;
    x.b[field] = list; x.r = reckon(x.b, x.p); audit(what, 'bookings', x.b.id); paint(); return true;
  }
  /* everything one person is owed and has been paid, as plain words */
  function statement(who) {
    const L = rows.flatMap(x => (x.b.costs || []).filter(c => c.who === who).map(c => ({ ...c, j: name(x.b), cur: c.currency || x.r.cur }))), part = (t, M) => M.length ? `${t}\n${M.map(c => `${c.j}: ${c.what}, ${say(+c.amount, c.cur)}${c.paid ? ', ' + day(c.paid) : c.by ? ', by ' + day(c.by) : ''}`).join('\n')}\n` : '';
    const sum = M => Object.entries(M.reduce((o, c) => ({ ...o, [c.cur]: cents((o[c.cur] || 0) + +c.amount) }), {})).map(([c, n]) => say(n, c)).join(' and '), open = L.filter(c => !c.paid), paid = L.filter(c => c.paid);
    return `Enkiama Expeditions\nStatement for ${who}, ${day(today())}\n\n${part('To be paid', open)}${open.length ? `Total: ${sum(open)}\n\n` : ''}${part('Paid', paid)}${paid.length ? `Total: ${sum(paid)}\n` : ''}`.trim();
  }
  box.addEventListener('submit', async e => {
    e.preventDefault(); const x = rows[+$('moJourney').value], c = { who: $('moWho').value.trim(), what: $('moWhat').value.trim(), amount: cents(+$('moSum').value), currency: $('moCur').value, by: $('moBy').value || '', paid: '' };
    if (!c.who || !c.what || !(c.amount > 0)) { toast('Write who, for what and how much'); return; }
    if (await keep(x, 'costs', [...(x.b.costs || []), c], `cost written: ${c.who}, ${c.amount} ${c.currency}`)) toast('Written down');
  });
  box.addEventListener('click', async e => {
    const t = e.target.closest('button'); if (!t) return; const D = t.dataset, at = k => rows[+D[k]], swap = (x, f) => x.b.costs.map((c, i) => i === +D.i ? { ...c, ...f } : c);
    if (D.in) { const x = at('in'); if (confirm(`${D.who} has paid ${say(+D.sum, x.r.cur)}?`)) await keep(x, 'payments', [...(x.b.payments || []), { who: D.who, amount: +D.sum, on: today() }], `payment received: ${D.who}, ${D.sum}`); }
    if (D.pay) { const x = at('pay'), c = x.b.costs[+D.i]; if (confirm(`You have paid ${c.who} ${say(+c.amount, c.currency || x.r.cur)}?`)) await keep(x, 'costs', swap(x, { paid: today() }), `paid out: ${c.who}, ${c.amount}`); }
    if (D.unpay) { const x = at('unpay'); await keep(x, 'costs', swap(x, { paid: '' }), `marked not paid: ${x.b.costs[+D.i].who}`); }
    if (D.drop) { const x = at('drop'), c = x.b.costs[+D.i]; if (confirm(`Remove ${c.what} for ${c.who}?`)) await keep(x, 'costs', x.b.costs.filter((_, i) => i !== +D.i), `cost removed: ${c.who}, ${c.amount}`); }
    if ('state' in D) { try { await navigator.clipboard.writeText(statement($('moOne').value)); toast('Copied. Paste it into WhatsApp or an email.'); } catch (_) { toast('This browser does not allow copying'); } }
  });
  return { open };
}
