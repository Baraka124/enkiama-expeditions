/* Sums, and nothing else: no page, no window. The desk uses it, and so does the morning email (supabase/functions/morning). */
const cents = n => Math.round(n * 100) / 100, total = (L, f) => cents(L.reduce((n, x) => n + (+f(x) || 0), 0));
export const owes = h => cents((h.lines || []).reduce((n, l) => n + (+l.amount || 0), 0));
/* one journey, reckoned: pure, so that it can be tested without a page */
export function reckon(b, p) {
  const cur = p?.currency || 'EUR', firm = !!p && (p.state !== 'draft' || !!b.booked), got = total(b.payments || [], x => x.amount), costs = b.costs || [], same = costs.filter(c => (c.currency || cur) === cur);
  const heads = p?.people?.length ? p.people.map(h => ({ who: h.name, sum: owes(h), pay: h.pay })) : p?.price > 0 ? [{ who: b.traveller_name, sum: +p.price, pay: [+p.deposit, cents(p.price - p.deposit)] }] : [];
  const coming = [];
  if (firm) heads.forEach(h => { let have = total((b.payments || []).filter(x => x.who === h.who), x => x.amount); h.pay.forEach((v, i) => { const left = cents(Math.max(0, v - have)); have = Math.max(0, cents(have - v)); if (left > 0) coming.push({ who: h.who, amount: left, step: i, by: i === 0 ? '' : i === 1 ? p.balance_due || '' : b.depart_date || '' }); }); });
  return { cur, firm, price: total(heads, h => h.sum), got, coming, to_come: total(coming, c => c.amount), paid: total(same.filter(c => c.paid), c => c.amount), owed: total(same.filter(c => !c.paid), c => c.amount), left: cents(total(heads, h => h.sum) - total(same, c => c.amount)) };
}
