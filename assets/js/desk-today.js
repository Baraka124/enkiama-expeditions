/* What needs you today, the most important first. Pure: rows in, a list of things to do out. */
import { reckon } from './reckon.js';
const DAY = 864e5, iso = t => new Date(t).toISOString().slice(0, 10), noon = d => new Date(d + 'T12:00:00').getTime();
const long = d => new Date(noon(d)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
export const euros = (n, c) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: c, minimumFractionDigits: 0, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
export const planOf = (b, PROP) => { const L = PROP.filter(x => x.booking_id === b.id); return L.find(x => x.state === 'accepted' || x.state === 'sent') || L.find(x => x.state === 'draft'); };
const since = (t, now) => { const n = Math.floor((now - t) / DAY); return n ? `Waiting ${n} ${n === 1 ? 'day' : 'days'}` : 'Since today'; };

export function toDo({ people, BOOK, PROP, REPL, LET, now = Date.now() }) {
  const out = [], today = iso(now), live = BOOK.filter(b => b.status !== 'archived' && b.status !== 'complete');
  for (const r of REPL.filter(x => x.status === 'new')) { const b = BOOK.find(b => PROP.some(p => p.id === r.proposal_id && p.booking_id === b.id)); if (b) out.push({ kind: 'reply', who: r.name || b.traveller_name, why: r.kind === 'yes' ? 'said yes to your plan' : 'asks for a change in the plan', words: r.message, go: 'Open the plan', set: ['plan', b.id], w: r.kind === 'yes' ? 0 : 1 }); }
  for (const p of people.filter(p => p.state === 'answer')) { const late = now - p.waits >= 2 * DAY; out.push({ kind: 'person', who: p.name || p.contact || 'Someone', why: since(p.waits, now), late, words: p.unread[0]?.body || p.last.text, go: 'Answer', set: ['answer', p.key], w: 2 - (now - p.waits) / DAY / 1e4 }); }
  for (const b of live) {
    const p = planOf(b, PROP); if (!p) continue; const r = reckon(b, p), name = b.traveller_name;
    /* money is asked for once they said yes, never while they still think */
    if (p.state === 'accepted' || b.booked) {
      const next = r.coming.filter(c => !r.coming.some(d => d.who === c.who && d.step < c.step));
      /* one line for each payment of a journey, however many travellers share it */
      for (const step of new Set(next.map(c => c.step))) {
        const C = next.filter(c => c.step === step), by = C[0].by, first = step === 0, over = by && by < today; if (!first && !(by && by <= iso(now + 10 * DAY))) continue;
        const sum = C.reduce((n, c) => n + c.amount, 0), from = C.length > 1 ? `, from ${C.slice(0, -1).map(c => c.who).join(', ')} and ${C.at(-1).who}` : '';
        out.push({ kind: 'money', id: b.id, step, from: C.map(c => c.who), who: C.length > 1 ? name : C[0].who, why: `${euros(sum, r.cur)} ${first ? 'to confirm the journey' : over ? 'should have arrived on ' + long(by) : 'arrives by ' + long(by)}${from}`, late: !!over, go: 'Open Money', set: ['goto', 'money'], w: over ? 3 : 5 }); }
    }
    if (p.state === 'sent' && !b.booked && p.valid_until && p.valid_until <= iso(now + 4 * DAY) && !out.some(o => o.set[1] === b.id)) out.push({ kind: 'plan', id: b.id, who: name, why: p.valid_until < today ? `The date of their plan passed on ${long(p.valid_until)}` : `Their plan is held until ${long(p.valid_until)}, and they have not answered`, late: p.valid_until < today, go: 'Open the plan', set: ['plan', b.id], w: 4 });
  }
  for (const b of live) for (const c of (b.costs || []).filter(c => !c.paid && c.by && c.by <= iso(now + 5 * DAY))) out.push({ kind: 'pay', who: c.who, why: `To pay ${euros(+c.amount, c.currency || planOf(b, PROP)?.currency || 'EUR')} ${c.by < today ? 'since' : 'by'} ${long(c.by)}, ${c.what}`, late: c.by < today, go: 'Open Money', set: ['goto', 'money'], w: c.by < today ? 3.5 : 5.5 });
  for (const l of LET.filter(l => l.status === 'private' && l.consent_to_publish)) out.push({ kind: 'letter', who: l.name || 'A traveller', why: 'lets you publish this letter', words: l.letter, go: 'Read it', set: ['goto', 'letters'], w: 6 });
  return out.sort((a, b) => a.w - b.w);
}

/* the journeys that are certain: under way, or still to come */
export function ahead({ BOOK, PROP, now = Date.now() }) {
  const today = iso(now);
  return BOOK.filter(b => b.depart_date && b.status !== 'archived' && b.status !== 'complete' && (b.return_date || b.depart_date) >= today).map(b => ({ b, p: planOf(b, PROP) })).filter(x => x.b.booked || x.p?.state === 'accepted').sort((a, b) => a.b.depart_date.localeCompare(b.b.depart_date))
    .map(({ b, p }) => { const r = reckon(b, p), n = Math.round((noon(b.depart_date) - noon(today)) / DAY); return { b, p, days: n, there: n <= 0, from: long(b.depart_date), money: r.to_come ? euros(r.to_come, r.cur) + ' still to come' : r.price ? 'All paid' : '' }; });
}

/* the page that prepares them for the mountain, with their route, their morning on the summit and their names already in it */
export function prepareLink(b, p, nights, origin) {
  const c = window.EnkiamaClimb?.(p?.days); if (!c?.route || !b.depart_date) return '';
  const N = nights.routes.find(r => r.slug === c.route); if (!N || N.nights.length !== c.n) return '';
  const top = iso(noon(b.depart_date) + (c.from + window.EnkiamaHighBed(N) + 1) * DAY); if (top <= iso(Date.now())) return '';
  return origin + (b.lang === 'es' ? '/es' : '') + (/(^|\.)enkiama\.com$/.test(new URL(origin).hostname) ? '/prepare' : '/prepare.html') + '#' + c.route + '/' + top + '/' + encodeURIComponent((p.days[c.from].climbers || b.traveller_name || '').slice(0, 40));
}
