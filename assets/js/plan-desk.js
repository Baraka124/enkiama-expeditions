/* The desk where a plan is written: choose the places and nights, let the days be drafted, change every word, then send.
   The database (supabase/006_proposals.sql) decides what may be sent; this page only helps to get there. */
import { owes } from './reckon.js';
export { owes };
const P = window.EnkiamaPlaces;
export const ROUTES = {
  'The north, 8 days': 'arusha 1, tarangire 2, ngorongoro 1, serengeti 3',
  'The north and the sea, 12 days': 'arusha 1, tarangire 2, ngorongoro 1, serengeti 3, stonetown 1, zanzibar 3',
  'The north with Lake Natron, 11 days': 'arusha 1, tarangire 2, great-rift 2, serengeti 3, ngorongoro 1, arusha 1',
  'The south and the sea, 11 days': 'arusha 1, ruaha 3, nyerere 3, zanzibar 3',
  'Kilimanjaro and the sea, 13 days': 'moshi 1, kilimanjaro 7, moshi 1, zanzibar 3'
};
const CLIMBS = [['lemosho', 'Lemosho'], ['northern-circuit', 'Northern Circuit'], ['machame', 'Machame'], ['rongai', 'Rongai'], ['marangu', 'Marangu, in huts'], ['shira', 'Shira'], ['umbwe', 'Umbwe']];
const FLOWN = new Set(['ruaha', 'nyerere', 'mahale', 'stonetown', 'zanzibar']);
const START = {
  en: { yes: ['Every bed in this plan', 'Your guide and the car', 'Park fees', 'The meals written under each day', 'The flights inside Tanzania named in this plan', 'Airport pick-up and return'],
        no: ['International flights', 'Your visa', 'Your travel insurance', 'Tips, if you wish to give them', 'What you buy for yourselves'],
        who: 'Baraka, or someone from the Enkiama team, at any hour. You will have the number before you fly.',
        if: 'Tell us as early as you can. We have by then paid lodges, guides and permits for you, and their terms decide what they return. Whatever they give back, we give back to you.' },
  es: { yes: ['Todas las camas de este plan', 'Vuestro guía y el coche', 'Las entradas a los parques', 'Las comidas escritas en cada día', 'Los vuelos dentro de Tanzania que nombra este plan', 'La recogida y la vuelta al aeropuerto'],
        no: ['Los vuelos internacionales', 'El visado', 'Vuestro seguro de viaje', 'Las propinas, si queréis darlas', 'Lo que compréis para vosotros'],
        who: 'Baraka, o alguien del equipo de Enkiama, a cualquier hora. Tendréis el número antes de volar.',
        if: 'Avisadnos cuanto antes. Para entonces ya habremos pagado alojamientos, guías y permisos en vuestro nombre, y sus condiciones deciden cuánto devuelven. Lo que ellos devuelvan, os lo devolvemos.' }
};
const READY = { en: 'Your plan is ready. Read it slowly, and tell me here what you would change.', es: 'Vuestro plan está listo. Leedlo sin prisa, y contadme aquí qué cambiaríais.' };
const iso = d => d.toISOString().slice(0, 10);
const plus = (day, n) => { const d = new Date(day + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); };

export function draftDays(route, lang) {
  const days = []; const used = {};
  route.forEach(([k, n], s) => {
    const fresh = !used[k];
    for (let i = 0; i < n; i++) {
      const words = P[k].d[lang][i || !fresh ? 1 : 0];
      const c = used[k] = (used[k] || 0) + 1;
      days.push({ place: k, title: words[0], words: words[1], sleep: '', meals: '', fly: !i && s > 0 && (FLOWN.has(k) !== FLOWN.has(route[s - 1][0]) || (FLOWN.has(k) && !(['stonetown', 'zanzibar'].includes(k) && ['stonetown', 'zanzibar'].includes(route[s - 1][0])))), img: P[k].img[(c - 1) % P[k].img.length] });
    }
  });
  const h = P.home.d[lang][0]; if (route.length) days.push({ place: route[route.length - 1][0], title: h[0], words: h[1], sleep: '', meals: '', fly: false, img: '', home: true });
  return days;
}
/* The camps of a route as days of a plan. A word already written stays with its camp or its summit. */
export function campDays(route, nights, lang, before = []) {
  const N = nights.routes.find(r => r.slug === route), hi = window.EnkiamaHighBed(N), es = lang === 'es', huts = route === 'marangu', img = P.kilimanjaro.img;
  const bed = n => { const bare = n.replace(' Hut', ''); return huts ? (es ? `Refugio ${bare}` : `${bare} Hut`) : es ? `Campamento ${bare}, en vuestra tienda` : `${bare} camp, in your tent`; };
  return N.nights.map((n, i) => ({ place: 'kilimanjaro', route,
    title: i === hi + 1 ? (es ? `La cumbre, y bajar hasta ${n[0]}.` : `The top, and down to ${n[0]}.`) : n[0] + '.',
    words: i === hi + 1 ? (es ? 'Salís antes de medianoche y llegáis arriba con la luz. Luego, a bajar, mucho, para dormir más abajo.' : 'You start before midnight and reach the top with the light. Then down, a long way, to sleep lower.') : n[2],
    sleep: bed(n[0]), meals: es ? 'Desayuno, comida y cena' : 'Breakfast, lunch and dinner', fly: !i && !!(before[0] && before[0].fly), img: img[i % img.length],
    ...(i ? {} : { climbers: before.find(d => d.climbers)?.climbers || '' }), note: before[i]?.note || '', top: i === hi + 1 ? (before.find(d => d.top)?.top || '') : '' }));
}
/* a traveller's own price: the lines, the total, and three payments (10, 60 and 30 per cent, the first two rounded up to tens) */
const cents = n => Math.round(n * 100) / 100;
export const split = total => { const a = Math.min(total, Math.ceil(cents(total * .1) / 10) * 10), b = Math.min(cents(total - a), Math.ceil(cents(total * .6) / 10) * 10); return [a, b, cents(total - a - b)]; };
export const linesOf = text => text.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 20).map(s => { const x = s.split('|').map(t => t.trim()), last = x.length > 1 ? x.pop() : '', n = last.replace(/[€$£\s]/g, '').replace('−', '-'), v = n === '' || !/^[+-]?\d+([.,]\d{1,2})?$/.test(n) ? NaN : +n.replace(',', '.'); return { what: x[0] || '', ...(x[1] ? { note: x.slice(1).join(' | ') } : {}), amount: v }; });
const adds = h => String(h.name || '').trim() && h.lines?.length && h.lines.every(l => l.what && Number.isFinite(l.amount)) && owes(h) > 0 && h.pay?.length === 3 && h.pay.every(v => Number.isFinite(v) && v >= 0) && cents(h.pay[0] + h.pay[1] + h.pay[2]) === owes(h);
/* the plan as the client receives it: the same rule as people_shown() in the database */
export function asSeen(p, lang) {
  const prices = p.prices || 'full'; if (prices === 'full') return p;
  if (prices === 'hidden') return { ...p, price: null, deposit: null, balance_due: null, people: [], payments: [] };
  return { ...p, people: (p.people || []).map(h => ({ ...h, notes: [], lines: [{ what: lang === 'es' ? 'El programa completo' : 'The whole journey', amount: owes(h) }] })) };
}
export function missing(p) {
  const e = s => !String(s || '').trim(), m = [], D = p.days || [];
  if (!D.length) m.push('the days');
  if (D.some(d => e(d.title) || e(d.words))) m.push('words for every day');
  const beds = D.slice(0, -1).map((d, i) => e(d.sleep) ? i + 1 : 0).filter(Boolean);
  if (beds.length) m.push('where they sleep on ' + (beds.length > 6 ? beds.length + ' nights' : 'night ' + beds.join(', ')));
  if (e(p.who_answers)) m.push('who answers, day and night');
  if (e(p.guide)) m.push('who guides them');
  if (!p.included?.length) m.push('what is included');
  if (!p.not_included?.length) m.push('what is not included');
  const wrong = (p.people || []).filter(h => !adds(h)).map(h => String(h.name || '').trim() || 'a traveller without a name');
  if (wrong.length) m.push('a price that adds up for ' + wrong.join(', '));
  if (!(p.price > 0)) m.push('the price');
  if (!(p.deposit > 0) || +p.deposit > +p.price) m.push('the deposit');
  if (!p.balance_due) m.push(p.people?.length ? 'the date of the second payment' : 'the date of the balance');
  if (e(p.if_plans_change)) m.push('what happens if plans change');
  if (!p.valid_until || p.valid_until < iso(new Date())) m.push('until when you hold it');
  return m;
}

export function planDesk({ sb, esc, toast, write, audit, when, onChange, letterOf = () => null, tell = null, guide = null, company = null }) {
  const box = document.getElementById('planDesk'), list = document.getElementById('planList');
  let camps = null;
  const nightsOf = async lang => { camps ||= {}; return camps[lang] ||= await fetch('data/kilimanjaro-nights' + (lang === 'es' ? '.es' : '') + '.json').then(r => { if (!r.ok) throw new Error('camps'); return r.json(); }); };
  let B = null, D = null, sent = null, timer = null, saving = Promise.resolve(true), dirty = false;
  const link = b => location.origin + (location.hostname === 'enkiama.com' ? '/journey?k=' : '/journey.html?k=') + b.token;
  const f = (id, label, v, more = '') => `<div><label class="lbl" for="${id}">${label}</label><input class="in" id="${id}" value="${esc(v ?? '')}" ${more}></div>`;
  const area = (id, label, v, rows = 3) => `<div class="field-mb"><label class="lbl" for="${id}">${label}</label><textarea class="in" id="${id}" rows="${rows}">${esc(v ?? '')}</textarea></div>`;
  const $ = id => document.getElementById(id);
  const sum = (n, c) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: c, minimumFractionDigits: n % 1 ? 2 : 0 }).format(n);

  /* the beds and the meals of every plan already written, kept by place: nobody types the same lodge twice */
  let slept = null;
  async function memory() { if (slept) return; slept = {}; const { data } = await sb.from('proposals').select('days').order('created_at', { ascending: false }); for (const p of data || []) for (const d of p.days || []) { const m = slept[d.place] ||= { sleep: [], meals: [] }; for (const k of ['sleep', 'meals']) if (d[k] && !m[k].includes(d[k]) && m[k].length < 12) m[k].push(d[k]); } }
  async function start({ name, contact, enquiry_id, lang, drawn }) {
    const { data, error } = await sb.from('bookings').insert({ traveller_name: name || 'New journey', contact: contact || null, enquiry_id: enquiry_id || null, lang: drawn?.lang || lang || 'en', ...(drawn ? { journey_title: drawn.title } : {}) }).select('*');
    if (error || !data?.length) { toast('Not saved: ' + (error ? error.message : 'no permission')); return; }
    audit('plan started', 'bookings', data[0].id, name); await onChange(); open(data[0].id, drawn);
  }
  async function open(id, drawn) {
    await flush(); stops = [];
    const { data: bs, error } = await sb.from('bookings').select('*').eq('id', id);
    if (error || !bs?.length) { toast('Could not open it' + (error ? ': ' + error.message : '')); return; }
    const { data: ps, error: e2 } = await sb.from('proposals').select('*').eq('booking_id', id).order('version', { ascending: false });
    if (e2) { toast('Could not open it: ' + e2.message); return; }
    B = bs[0]; sent = ps.find(p => p.state === 'sent' || p.state === 'accepted') || null; D = ps.find(p => p.state === 'draft') || null;
    if (!D && !sent) { D = await draft(); if (!D) return; const s = START[B.lang]; Object.assign(D, { included: s.yes, not_included: s.no, who_answers: s.who, guide: 'Sadick', if_plans_change: s.if }); if (drawn) { stops = drawn.stops.filter(([k]) => P[k]).map(x => [...x]); D.days = draftDays(stops, B.lang); } dirty = true; }
    const { data: rs } = await sb.from('proposal_replies').select('*').order('created_at', { ascending: false });
    await memory().catch(() => {});
    const mine = new Map(ps.map(p => [p.id, p.version]));
    paint((rs || []).filter(r => mine.has(r.proposal_id)).map(r => ({ ...r, version: mine.get(r.proposal_id) }))); if (dirty) later();
    nightsOf('en').then(() => { if (D && !box.hidden) mountain(); }).catch(() => {}); list.hidden = true; box.hidden = false; box.scrollIntoView({ block: 'start' });
  }
  async function draft() {
    const { data, error } = await sb.rpc('new_proposal', { p_booking: B.id });
    if (error) { toast('Not started: ' + error.message); return null; }
    return Array.isArray(data) ? data[0] : data;
  }
  function paint(replies) {
    const places = Object.keys(P).filter(k => k !== 'home').map(k => `<option value="${k}">${esc(P[k].en)}</option>`).join('');
    box.innerHTML = `<p><button class="pd-back" data-pd="close">All journeys</button></p>
<h2 class="pd-h">${esc(B.traveller_name)}</h2>${company ? '<p class="pd-company"><button class="act" data-pd="company">Look for company</button> <span class="view-sub">A page and pictures to share, with the dates and the free places. No names, no beds, no prices.</span></p>' : ''}
${sent ? `<div class="pd-state"><p><strong>${sent.state === 'accepted' ? `${esc(sent.answered_name)} said yes to version ${sent.version}, ${when(sent.answered_at)}.` : B.booked ? `Their page is open, version ${sent.version}.` : `Version ${sent.version} is with the client, held until ${esc(sent.valid_until)}.`}</strong></p>
<div class="log-row"><input class="log-in" value="${esc(link(B))}" readonly aria-label="Private link"><button class="act" data-pd="copy">Copy link</button>${sendTo()}</div>${tell && /@/.test(B.contact || '') ? `<div class="field-mb pd-tell"><label class="lbl" for="pdTell">Or write to them on their page. They get an email from Enkiama with the link.</label><textarea class="in log-in" id="pdTell" rows="3" maxlength="4000">${esc(READY[B.lang])}</textarea><p><button class="act go" data-pd="tell">Send it</button></p></div>` : ''}<div id="pdMoney"></div><div id="pdGuidePage"></div></div>` : ''}
${replies.length ? `<div class="pd-replies"><h3>What they answered</h3>${replies.map(r => `<div><p><strong>${esc(r.name)}</strong> ${r.kind === 'yes' ? 'said yes' : 'asks for a change'}, version ${r.version}, ${when(r.created_at)}</p>${r.message ? `<p class="pd-words">${esc(r.message)}</p>` : ''}</div>`).join('')}</div>` : ''}
${said()}${D ? form(places) : `<p><button class="act go" data-pd="version">Change it: write version ${sent.version + 1}</button></p><p class="view-sub">They keep seeing version ${sent.version} until you send the new one.</p>`}`;
    if (D) { route(); days(); people(); ready(); }
    money(); if (sent && guide) guide.show($('pdGuidePage'), B, sent);
  }
  /* their own words, in view while you write */
  function said() {
    const l = letterOf(B); if (!l) return ''; const d = l.drawn;
    return `<details class="pd-said"${D ? ' open' : ''}><summary>What they wrote${l.at ? ', ' + when(l.at) : ''}</summary><p class="pd-words">${esc(l.text)}</p>${d ? `<p>They drew ${d.days} days: ${d.stops.map(([k, n]) => `${esc(P[k]?.en || k)} ${n}`).join(', ')}.${d.asked ? ` They also asked about ${esc(d.asked)}.` : ''} <a href="${esc((d.lang === 'es' ? 'es/' : '') + d.link)}" target="_blank" rel="noopener">See it as they saw it</a></p>` : ''}</details>`;
  }
  /* what has arrived: written on the journey, never on the plan they said yes to */
  function money() {
    const host = $('pdMoney'); if (!host) return; const H = sent.people?.length ? sent.people.map(h => [h.name, owes(h), h.pay]) : [[B.traveller_name, +sent.price, [+sent.deposit, cents(sent.price - sent.deposit)]]], L = B.payments || [];
    const all = L.reduce((n, x) => n + +x.amount, 0), due = H.reduce((n, h) => n + h[1], 0);
    host.innerHTML = `<h3>Money received</h3><p><strong>${sum(all, sent.currency)}</strong> of ${sum(due, sent.currency)}</p>
<ul class="pd-owes">${H.map(([n, t, pay]) => { const got = L.filter(x => x.who === n).reduce((a, x) => a + +x.amount, 0); let so = 0, next = ''; pay.forEach((v, i) => { so += +v; if (!next && got < so) next = `${sum(cents(so - got), sent.currency)} for the ${pay.length === 3 ? ['reservation', 'final arrangements', 'last payment'][i] : ['deposit', 'balance'][i]}`; }); return `<li><strong>${esc(n)}</strong><span>${sum(got, sent.currency)} of ${sum(t, sent.currency)}. ${next ? 'Next: ' + next + '.' : 'Everything is paid.'}</span></li>`; }).join('')}</ul>
${L.length ? `<ul class="pd-owes">${L.map((x, i) => `<li><span>${esc(x.on)}, ${esc(x.who)}, ${sum(+x.amount, sent.currency)}</span><button class="act no" data-unpay="${i}">Remove</button></li>`).join('')}</ul>` : ''}
<div class="form-row"><div><label class="lbl" for="pmWho">From</label><select class="in log-in" id="pmWho">${H.map(h => `<option>${esc(h[0])}</option>`).join('')}</select></div><div><label class="lbl" for="pmSum">Amount</label><input class="in log-in" id="pmSum" type="number" min="0.01" step="0.01" inputmode="decimal"></div><div><label class="lbl" for="pmOn">Day it arrived</label><input class="in log-in" id="pmOn" type="date" value="${iso(new Date())}"></div></div>
<p><button class="act go" data-pd="paid">Write it down</button> <span class="view-sub">${sent.prices === 'hidden' ? 'Only you see it, while prices are hidden.' : 'They see it on their page.'}</span></p>`;
  }
  async function pay(list) {
    if (!await write(sb.from('bookings').update({ payments: list }).eq('id', B.id))) return false;
    B.payments = list; money(); return true;
  }
  const sendTo = () => {
    const t = B.lang === 'es' ? `Vuestro plan está listo. Es una página privada, solo para vosotros:\n${link(B)}\n\nBaraka` : `Your plan is ready. It is a private page, only for you:\n${link(B)}\n\nBaraka`, c = (B.contact || '').trim();
    if (c.includes('@')) return `<a class="act go" href="mailto:${esc(c)}?subject=${encodeURIComponent(B.lang === 'es' ? 'Vuestro plan de Tanzania' : 'Your plan for Tanzania')}&body=${encodeURIComponent(t)}">Write the email</a>`;
    const n = c.replace(/\D/g, '').replace(/^00/, ''); return /^\s*(\+|00)/.test(c) && n.length > 7 ? `<a class="act go" target="_blank" rel="noopener" href="https://wa.me/${n}?text=${encodeURIComponent(t)}">Write on WhatsApp</a>` : '';
  };
  const form = places => `<div class="form pd-form">
<h3>Version ${D.version}</h3>
<label class="pd-check pd-booked"><input type="checkbox" id="pdBooked"${B.booked ? ' checked' : ''}> This journey is already booked. They agreed outside the website</label><p class="view-sub" id="pdBookedSay"></p>
<div class="form-row">${f('pdName', 'For whom', B.traveller_name)}${f('pdParty', 'Who they are', B.party_note, 'placeholder="two friends, first time in Tanzania"')}${f('pdContact', 'Email or WhatsApp', B.contact)}</div>
<div class="form-row">${f('pdTitle', 'Name of the journey', B.journey_title, 'placeholder="The mountain and the sea"')}${f('pdDepart', 'First day in Tanzania', B.depart_date, 'type="date"')}<div><label class="lbl" for="pdLang">They read in</label><select class="in" id="pdLang"><option value="en">English</option><option value="es"${B.lang === 'es' ? ' selected' : ''}>Spanish</option></select></div></div>
${area('pdNote', 'Your letter to them', D.note, 5)}
<h3>The route</h3>
<div class="form-row"><div><label class="lbl" for="pdRoute">Start from</label><select class="in" id="pdRoute"><option value="">Your own route</option>${Object.keys(ROUTES).map(r => `<option>${r}</option>`).join('')}</select></div><div><label class="lbl" for="pdPlace">Add a place</label><select class="in" id="pdPlace">${places}</select></div><div class="pd-add"><button class="act" data-pd="place">Add</button></div></div>
<ol class="pd-route" id="pdStops"></ol>
<p><button class="act go" data-pd="write">Write the days</button> <span class="view-sub">First words only. You change them below.</span></p>
<h3>Day by day</h3><div id="pdBeds" hidden></div><div id="pdDays"></div>
<p><button class="act" data-pd="day">Add a day</button></p>
<h3>Who looks after them</h3>
<div class="form-row pd-half">${area('pdGuide', 'Their guide', D.guide, 2)}${area('pdWho', 'Who answers, day and night', D.who_answers, 2)}</div>
<h3>What it costs</h3>
<div class="form-row pd-half">${area('pdYes', 'Included, one on each line', D.included.join('\n'), 7)}${area('pdNo', 'Not included, one on each line', D.not_included.join('\n'), 7)}</div>
<div class="field-mb"><label class="lbl" for="pdPrices">What they see of the prices</label><select class="in" id="pdPrices">${[['hidden', 'Nothing yet. You tell them yourself'], ['total', 'What each one pays, without lines or discounts'], ['full', 'Every line, discounts included']].map(([k, n]) => `<option value="${k}"${k === (D.prices || 'full') ? ' selected' : ''}>${n}</option>`).join('')}</select><p class="view-sub" id="pdPricesSay"></p></div>
<div id="pdPeople"></div><p><button class="act" data-pd="person">Add a traveller with their own price</button></p>
<div class="form-row">${f('pdPrice', 'Price for everything', D.price, 'type="number" min="1" step="0.01" inputmode="decimal"')}<div><label class="lbl" for="pdCur">Currency</label><select class="in" id="pdCur">${['EUR', 'USD', 'GBP'].map(c => `<option${c === D.currency ? ' selected' : ''}>${c}</option>`).join('')}</select></div>${f('pdFor', 'The price is for', D.price_for, 'placeholder="the two of you, everything together"')}</div>
<div class="form-row">${f('pdDep', 'Deposit', D.deposit, 'type="number" min="1" step="0.01" inputmode="decimal"')}${f('pdBal', 'Balance, or second payment, by', D.balance_due, 'type="date"')}<div${B.booked ? ' hidden' : ''}>${f('pdValid', 'You hold this plan until', D.valid_until, `type="date" min="${iso(new Date())}"`).replace(/^<div>|<\/div>$/g, '')}</div></div>
${area('pdIf', 'If plans change', D.if_plans_change, 4)}
<div class="pd-end"><p id="pdReady" aria-live="polite"></p><div class="log-row"><button class="act" data-pd="look">See it as they will</button><button class="act" data-pd="book">See the booklet</button><button class="act go" data-pd="send" id="pdSend">Send version ${D.version}</button><span id="pdSaved" class="view-sub" aria-live="polite"></span></div></div></div>`;

  let stops = [];
  function route() { $('pdStops').innerHTML = stops.map(([k, n], i) => `<li><span>${esc(P[k].en)}</span><button class="act" data-stop="${i}" data-by="-1" aria-label="One night less in ${esc(P[k].en)}">−</button><strong>${n} ${n === 1 ? 'night' : 'nights'}</strong><button class="act" data-stop="${i}" data-by="1" aria-label="One night more in ${esc(P[k].en)}">+</button><button class="act no" data-stop="${i}" data-by="0" aria-label="Remove ${esc(P[k].en)}">Remove</button></li>`).join(''); }
  /* the mountain inside the days: which route, whether the nights fit, and a word at each camp */
  function mountain() {
    const c = window.EnkiamaClimb(D.days); box.querySelectorAll('.pd-climb,.pd-word').forEach(e => e.remove()); if (!c) return;
    const N = camps?.en?.routes?.find?.(r => r.slug === c.route), hi = N ? window.EnkiamaHighBed(N) : -1, ok = N && N.nights.length === c.n;
    const top = ok && B.depart_date ? new Date(plus(B.depart_date, c.from + hi + 1) + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) : '';
    const first = $('pdDays').querySelector(`[data-day="${c.from}"]`); if (!first) return;
    first.insertAdjacentHTML('beforebegin', `<div class="pd-climb"><div class="form-row"><div><label class="lbl" for="pdClimb">Route on Kilimanjaro</label><select class="in" id="pdClimb"><option value="">Not chosen yet</option>${CLIMBS.map(([k, n]) => `<option value="${k}"${k === c.route ? ' selected' : ''}>${n}</option>`).join('')}</select></div><div class="pd-add">${c.route ? '<button class="act go" data-pd="camps">Write the camps</button>' : ''}</div></div>
<div class="field-mb"><label class="lbl" for="pdClimbers">Who climbs, if not everybody</label><input class="in" id="pdClimbers" maxlength="80" value="${esc(D.days[c.from].climbers || '')}" placeholder="${esc(B.traveller_name || '')}"></div>
<p class="view-sub" id="pdClimbSay">${!c.route ? 'Choose the route, and they will see their own climb on the real mountain.' : !N ? '' : ok ? `They will see their own climb on the real mountain.${top ? ` The summit is on ${top}.` : ' Write the first day in Tanzania, and it gets their dates.'}` : `This route sleeps ${N.nights.length} nights on the mountain, and here there are ${c.n}. Until they match, they will not see the climb. “Write the camps” puts it right.`}</p></div>`);
    if (ok) for (let i = 0; i < c.n; i++) {
      const box2 = $('pdDays').querySelector(`[data-day="${c.from + i}"] .log-row`), d = D.days[c.from + i];
      box2.insertAdjacentHTML('beforebegin', `${i === hi + 1 ? `<div class="pd-word"><label class="lbl" for="d${c.from + i}top">Your word to them on the summit</label><textarea class="in" id="d${c.from + i}top" data-k="top" rows="2" maxlength="300">${esc(d.top || '')}</textarea></div>` : ''}<div class="pd-word"><label class="lbl" for="d${c.from + i}note">Your word to them at ${esc(N.nights[i][0])}, if you want one</label><textarea class="in" id="d${c.from + i}note" data-k="note" rows="2" maxlength="300">${esc(d.note || '')}</textarea></div>`);
    }
  }
  /* one price for each traveller, when there is not one for everybody */
  function people() {
    const H = D.people || [], own = H.length > 0, last = D.days.length || 1;
    $('pdPeople').innerHTML = H.map((h, i) => `<fieldset class="pd-day pd-man" data-man="${i}"><legend>${esc(h.name) || 'New traveller'}</legend>
<div class="form-row"><div><label class="lbl" for="m${i}name">Name</label><input class="in" id="m${i}name" data-m="name" maxlength="80" value="${esc(h.name)}"></div><div><label class="lbl" for="m${i}from">Joins on day</label><input class="in" id="m${i}from" data-m="from" type="number" min="1" max="${last}" value="${h.from}"></div><div><label class="lbl" for="m${i}to">Leaves on day</label><input class="in" id="m${i}to" data-m="to" type="number" min="1" max="${last}" value="${h.to}"></div></div>
<label class="lbl" for="m${i}lines">What makes the price, one on each line: name | note | amount</label><textarea class="in" id="m${i}lines" data-m="lines" rows="${Math.max(3, h.lines.length + 1)}">${esc(h.lines.map(l => [l.what, ...(l.note ? [l.note] : []), Number.isFinite(l.amount) ? l.amount : ''].join(' | ')).join('\n'))}</textarea>
<div class="form-row pd-tight">${['Reservation', 'Final arrangements', 'During the journey'].map((n, k) => `<div><label class="lbl" for="m${i}pay${k}">${n}</label><input class="in" id="m${i}pay${k}" data-m="pay${k}" type="number" min="0" step="0.01" inputmode="decimal" value="${h.pay[k] ?? ''}"></div>`).join('')}</div>
<p class="view-sub" data-say></p>
<label class="lbl" for="m${i}notes">Notes for this traveller, one on each line</label><textarea class="in" id="m${i}notes" data-m="notes" rows="2">${esc((h.notes || []).join('\n'))}</textarea>
<div class="log-row"><button class="act" data-man-do="split">Work out 10, 60 and 30%</button><button class="act no" data-man-do="off">Remove</button></div></fieldset>`).join('');
    ['pdPrice', 'pdDep'].forEach(id => { $(id).readOnly = own; }); together();
  }
  /* the plan's price is what the travellers make together: nobody types it twice */
  function together() {
    const H = D.people || []; if (!H.length) return;
    H.forEach((h, i) => { const e = box.querySelector(`[data-man="${i}"] [data-say]`), t = owes(h), p = cents(h.pay.reduce((n, v) => n + (+v || 0), 0)); if (e) e.textContent = !Number.isFinite(t) || h.lines.some(l => !Number.isFinite(l.amount)) ? 'Every line needs an amount after the last bar.' : `${sum(t, D.currency)} in all.${p === t ? ' The three payments make it.' : ` The three payments make ${sum(p, D.currency)}.`}`; });
    const good = H.every(adds); $('pdPrice').value = good ? cents(H.reduce((n, h) => n + owes(h), 0)) : ''; $('pdDep').value = good ? cents(H.reduce((n, h) => n + h.pay[0], 0)) : '';
  }
  function days() {
    const opts = k => Object.keys(P).filter(x => x !== 'home').map(x => `<option value="${x}"${x === k ? ' selected' : ''}>${esc(P[x].en)}</option>`).join('');
    $('pdDays').innerHTML = D.days.map((d, i) => `<fieldset class="pd-day" data-day="${i}"><legend>Day ${i + 1}${B.depart_date ? `, ${new Date(plus(B.depart_date, i) + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}` : ''}</legend>
<div class="form-row"><div><label class="lbl" for="d${i}place">Place</label><select class="in" id="d${i}place" data-k="place">${opts(d.place)}</select></div><div class="pd-wide"><label class="lbl" for="d${i}title">Title</label><input class="in" id="d${i}title" data-k="title" value="${esc(d.title)}"></div></div>
<label class="lbl" for="d${i}words">What happens</label><textarea class="in" id="d${i}words" data-k="words" rows="2">${esc(d.words)}</textarea>
<div class="form-row pd-tight">${i < D.days.length - 1 ? `<div><label class="lbl" for="d${i}sleep">They sleep at</label><input class="in" id="d${i}sleep" data-k="sleep" list="pdBed-${esc(d.place)}" value="${esc(d.sleep)}"></div>` : '<div></div>'}<div><label class="lbl" for="d${i}meals">Meals</label><input class="in" id="d${i}meals" data-k="meals" list="pdMeal-${esc(d.place)}" value="${esc(d.meals)}" placeholder="breakfast, lunch, dinner"></div><label class="pd-check"><input type="checkbox" data-k="fly"${d.fly ? ' checked' : ''}> They fly here</label></div>
<details class="pd-more"${d.part || d.mark ? ' open' : ''}><summary>A new part of the journey, or a day to mark</summary><div class="form-row"><div><label class="lbl" for="d${i}part">A new part begins here</label><input class="in" id="d${i}part" data-k="part" maxlength="120" value="${esc(d.part || '')}" placeholder="The mountain"></div><div><label class="lbl" for="d${i}pw">A line about it</label><input class="in" id="d${i}pw" data-k="part_words" maxlength="400" value="${esc(d.part_words || '')}"></div><div><label class="lbl" for="d${i}mark">What this day is</label><input class="in" id="d${i}mark" data-k="mark" maxlength="120" value="${esc(d.mark || '')}" placeholder="Ana’s birthday"></div></div></details>
<div class="log-row"><button class="act" data-move="-1"${i ? '' : ' disabled'} aria-label="Move day ${i + 1} up">Up</button><button class="act" data-move="1"${i < D.days.length - 1 ? '' : ' disabled'} aria-label="Move day ${i + 1} down">Down</button>${i && D.days[i - 1].sleep && !d.sleep && i < D.days.length - 1 ? '<button class="act" data-move="same">Same bed as the night before</button>' : ''}<button class="act no" data-move="0">Remove</button></div></fieldset>`).join('') || '<p class="view-sub">No days yet. Choose a route above and write the days.</p>';
    beds(); mountain();
  }
  const beds = () => { const opt = L => [...new Set(L.filter(Boolean))].map(s => `<option value="${esc(s)}">`).join(''); $('pdBeds').innerHTML = [...new Set(D.days.map(d => d.place))].map(k => `<datalist id="pdBed-${esc(k)}">${opt([...D.days.filter(d => d.place === k).map(d => d.sleep), ...(slept?.[k]?.sleep || [])])}</datalist><datalist id="pdMeal-${esc(k)}">${opt([...D.days.map(d => d.meals), ...(slept?.[k]?.meals || [])])}</datalist>`).join(''); };
  const lines = id => $(id).value.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 40), num = id => $(id).value.trim() === '' ? null : +$(id).value;
  function read() {
    Object.assign(B, { traveller_name: $('pdName').value.trim() || B.traveller_name, party_note: $('pdParty').value.trim() || null, contact: $('pdContact').value.trim() || null, journey_title: $('pdTitle').value.trim() || null, depart_date: $('pdDepart').value || null, lang: $('pdLang').value });
    B.booked = $('pdBooked').checked; $('pdValid').closest('div').hidden = B.booked; $('pdBookedSay').textContent = B.booked ? 'They are not asked for a yes. Its payments count in Money now, and its page stays closed until you open it.' : '';
    if (B.booked && ['planning', 'proposed', 'accepted'].includes(B.status)) B.status = 'confirmed';
    B.return_date = B.depart_date && D.days.length ? plus(B.depart_date, D.days.length - 1) : null;
    D.prices = $('pdPrices').value; $('pdPricesSay').textContent = D.prices === 'hidden' ? 'While nothing is shown, they can write to you' + (B.booked ? '.' : ' but cannot say yes.') : D.people?.length ? 'Everybody with the link sees this for everybody.' : '';
    Object.assign(D, { note: $('pdNote').value.trim(), guide: $('pdGuide').value.trim(), who_answers: $('pdWho').value.trim(), included: lines('pdYes'), not_included: lines('pdNo'), price: num('pdPrice'), currency: $('pdCur').value, price_for: $('pdFor').value.trim(), deposit: num('pdDep'), balance_due: $('pdBal').value || null, valid_until: $('pdValid').value || null, if_plans_change: $('pdIf').value.trim() });
  }
  function gaps() { const m = missing(D).filter(x => !(B.booked && x === 'until when you hold it')); if (!B.depart_date) m.push('the first day'); if (!B.journey_title) m.push('a name for the journey'); return m; }
  function ready() { const m = gaps(); $('pdReady').textContent = m.length ? `Before you can ${B.booked ? 'open' : 'send'} it: ` + m.join('; ') + '.' : B.booked ? 'Everything is there. The page is closed. Nobody can read it until you open it.' : 'Everything is there. Read it once as they will, then send it.'; $('pdSend').disabled = !!m.length; $('pdSend').textContent = B.booked ? (sent ? `Put version ${D.version} in its place` : 'Open the page for them') : `Send version ${D.version}`; }
  function later() { dirty = true; read(); ready(); $('pdSaved').textContent = 'Writing…'; clearTimeout(timer); timer = setTimeout(save, 900); }
  function save() {
    clearTimeout(timer); if (!D || !dirty) return saving; dirty = false; read();
    const b = B, d = D, rowB = { traveller_name: b.traveller_name, party_note: b.party_note, contact: b.contact, journey_title: b.journey_title, depart_date: b.depart_date, return_date: b.return_date, lang: b.lang, booked: !!b.booked, ...(b.booked ? { status: b.status } : {}) };
    const rowD = {}; for (const k of ['note', 'days', 'included', 'not_included', 'who_answers', 'guide', 'price', 'currency', 'price_for', 'deposit', 'balance_due', 'if_plans_change', 'valid_until', 'people', 'prices']) if (k !== 'people' || d.people) rowD[k] = d[k];
    const copy = JSON.parse(JSON.stringify(rowD));
    return saving = saving.then(async () => {
      const ok = await write(sb.from('bookings').update(rowB).eq('id', b.id)) && await write(sb.from('proposals').update(copy).eq('id', d.id));
      if (!ok) dirty = true; const s = $('pdSaved'); if (s && D === d) s.textContent = ok ? (dirty ? 'Writing…' : 'Saved') : 'Not saved. Check the connection; your words are still here.'; return ok;
    });
  }
  async function flush() { return D && dirty ? save() : saving; }
  async function close() { if (!await flush() && !confirm('The last changes could not be saved. Leave anyway?')) return; dirty = false; D = B = null; box.hidden = true; list.hidden = false; onChange(); }

  box.addEventListener('input', e => {
    const t = e.target, day = t.closest('[data-day]'); if (!D || t.id === 'pdRoute' || t.id === 'pdPlace' || t.classList.contains('log-in')) return;
    if (day && t.dataset.k) { const d = D.days[+day.dataset.day]; d[t.dataset.k] = t.type === 'checkbox' ? t.checked : t.value; if (t.dataset.k === 'place') d.img = P[t.value].img[0] || ''; }
    const man = t.closest('[data-man]');
    if (man && t.dataset.m) { const h = D.people[+man.dataset.man], k = t.dataset.m, n = t.value === '' ? NaN : +t.value; if (k === 'name') { h.name = t.value.trim(); man.querySelector('legend').textContent = h.name || 'New traveller'; } else if (k === 'lines') h.lines = linesOf(t.value); else if (k === 'notes') h.notes = t.value.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 12); else if (k.startsWith('pay')) h.pay[+k[3]] = n; else h[k] = n || 1; together(); }
    if (t.id === 'pdClimbers') D.days[window.EnkiamaClimb(D.days).from].climbers = t.value.trim();
    later();
  });
  box.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'pdRoute' && t.value) { stops = ROUTES[t.value].split(', ').map(s => { const [k, n] = s.split(' '); return [k, +n]; }); route(); }
    if (t.id === 'pdClimb') { const c = window.EnkiamaClimb(D.days); for (let i = c.from; i < c.from + c.n; i++) D.days[i].route = t.value; mountain(); later(); }
    if (t.dataset.k === 'place') { const i = t.closest('[data-day]').dataset.day; $(`d${i}sleep`)?.setAttribute('list', 'pdBed-' + t.value); $(`d${i}meals`).setAttribute('list', 'pdMeal-' + t.value); beds(); mountain(); }
    if (t.dataset.k === 'sleep') beds(); if (t.id === 'pdDepart') days();
    if (t.id === 'pdLang') { const o = START[t.value === 'es' ? 'en' : 'es'], n = START[t.value]; [['pdWho', 'who'], ['pdIf', 'if']].forEach(([id, k]) => { if ($(id).value === o[k]) $(id).value = n[k]; }); [['pdYes', 'yes'], ['pdNo', 'no']].forEach(([id, k]) => { if ($(id).value === o[k].join('\n')) $(id).value = n[k].join('\n'); }); later(); }
  });
  box.addEventListener('click', async e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.stop) { const i = +t.dataset.stop, by = +t.dataset.by; if (!by) stops.splice(i, 1); else stops[i][1] = Math.max(1, Math.min(14, stops[i][1] + by)); route(); return; }
    if (t.dataset.move) {
      const i = +t.closest('[data-day]').dataset.day, L = D.days, m = t.dataset.move;
      if (m === 'same') L[i].sleep = L[i - 1].sleep; else if (m === '0') { if (!confirm(`Remove day ${i + 1}?`)) return; L.splice(i, 1); } else { const j = i + +m; [L[i], L[j]] = [L[j], L[i]]; }
      days(); later(); return;
    }
    if (t.dataset.manDo) { const i = +t.closest('[data-man]').dataset.man; if (t.dataset.manDo === 'off') { if (!confirm('Remove ' + (D.people[i].name || 'this traveller') + ' and their price?')) return; D.people.splice(i, 1); } else { const n = owes(D.people[i]); if (!(n > 0)) { toast('Write the price first'); return; } D.people[i].pay = split(n); } people(); return later(); }
    if (t.dataset.unpay) { const x = B.payments[+t.dataset.unpay]; if (confirm(`Remove ${x.amount} from ${x.who}?`) && await pay(B.payments.filter(y => y !== x))) audit('payment removed: ' + x.who + ', ' + x.amount, 'bookings', B.id); return; }
    switch (t.dataset.pd) {
      case 'person': (D.people ||= []).push({ name: '', from: 1, to: D.days.length || 1, lines: [], pay: [NaN, NaN, NaN], notes: [] }); people(); $(`m${D.people.length - 1}name`).focus(); return later();
      case 'paid': { const n = +$('pmSum').value, who = $('pmWho').value, on = $('pmOn').value; if (!(n > 0) || !on) { toast('Write the amount and the day'); return; } if (await pay([...(B.payments || []), { who, amount: cents(n), on }])) { audit('payment received: ' + who + ', ' + n, 'bookings', B.id); toast('Written down'); } return; }
      case 'tell': { const w = $('pdTell').value.trim(); if (w.length < 2) { toast('Write something first'); return; } t.disabled = true; if (await tell(B, w)) { t.closest('.pd-tell').innerHTML = '<p>Sent. They get an email with the link of their page.</p>'; } else t.disabled = false; return; }
      case 'close': return close();
      case 'company': if (!await flush()) return; return company(B, D || sent);
      case 'place': stops.push([$('pdPlace').value, 1]); return route();
      case 'write': if (!stops.length) { toast('Choose a route or add a place first'); return; }
        if (D.days.length && !confirm('Write the days again? What you have written in the days now will be replaced.')) return;
        D.days = draftDays(stops, $('pdLang').value); days(); return later();
      case 'camps': {
        const c = window.EnkiamaClimb(D.days); if (!c?.route) return;
        if (!confirm('Write the camps of this route? The days on the mountain are written again, and there will be as many as the route needs. What you wrote to them at each camp stays.')) return;
        let N; try { N = await nightsOf($('pdLang').value); } catch (_) { toast('Could not read the camps. Check the connection.'); return; }
        D.days.splice(c.from, c.n, ...campDays(c.route, N, $('pdLang').value, D.days.slice(c.from, c.from + c.n))); days(); return later();
      }
      case 'day': { const l = D.days[D.days.length - 1]; D.days.push({ place: l ? l.place : 'arusha', title: '', words: '', sleep: '', meals: '', fly: false, img: '' }); days(); return later(); }
      case 'copy': try { await navigator.clipboard.writeText(link(B)); toast('Link copied'); } catch (_) { toast('Select the link and copy it by hand'); } return;
      case 'look': case 'book': read(); try { localStorage.setItem('enkiama.look', JSON.stringify({ booking: { ...B, token: undefined, contact: undefined }, proposal: { ...asSeen(D, B.lang), booked: !!B.booked, payments: D.prices === 'hidden' ? [] : B.payments || [], state: 'sent', open: !B.booked, lang: B.lang } })); } catch (_) { toast('This browser does not allow the preview'); return; } window.open((t.dataset.pd === 'book' ? 'booklet' : 'journey') + '.html#look', 'enkiama-look'); return;
      case 'version': { D = await draft(); if (D) open(B.id); return; }
      case 'send': {
        if (!await flush()) return; if (gaps().length) return;
        if (!confirm(B.booked && !sent ? 'Open the page? From now on, whoever has the link can read it. We send nobody anything: you give them the link.' : `Send version ${D.version}? After this it cannot be edited, only replaced by a new version.${sent ? ` It takes the place of version ${sent.version}${sent.state === 'accepted' ? ', to which they had said yes' : ''}.` : ''}`)) return;
        t.disabled = true; const { error } = await sb.rpc('send_proposal', { p_id: D.id }); if (error) { t.disabled = false; toast('Not sent: ' + error.message); return; }
        audit('plan sent, version ' + D.version, 'bookings', B.id); D = null; toast(tell && /@/.test(B.contact || '') ? 'Ready. Now tell them.' : 'Ready. Now give them the link.'); await onChange(); return open(B.id);
      }
    }
  });
  addEventListener('beforeunload', e => { if (D && dirty) { save(); e.preventDefault(); } });
  return { start, open, close };
}
