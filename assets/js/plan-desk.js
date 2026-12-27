/* The desk where a plan is written: choose the places and nights, let the days be drafted, change every word, then send.
   The database (supabase/006_proposals.sql) decides what may be sent; this page only helps to get there. */
const P = window.EnkiamaPlaces;
const ROUTES = {
  'The north, 8 days': 'arusha 1, tarangire 2, ngorongoro 1, serengeti 3',
  'The north and the sea, 12 days': 'arusha 1, tarangire 2, ngorongoro 1, serengeti 3, stonetown 1, zanzibar 3',
  'The north with Lake Natron, 11 days': 'arusha 1, tarangire 2, great-rift 2, serengeti 3, ngorongoro 1, arusha 1',
  'The south and the sea, 11 days': 'arusha 1, ruaha 3, nyerere 3, zanzibar 3',
  'Kilimanjaro and the sea, 13 days': 'moshi 1, kilimanjaro 7, moshi 1, zanzibar 3'
};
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
  if (!(p.price > 0)) m.push('the price');
  if (!(p.deposit > 0) || +p.deposit > +p.price) m.push('the deposit');
  if (!p.balance_due) m.push('the date of the balance');
  if (e(p.if_plans_change)) m.push('what happens if plans change');
  if (!p.valid_until || p.valid_until < iso(new Date())) m.push('until when you hold it');
  return m;
}

export function planDesk({ sb, esc, toast, write, audit, when, onChange }) {
  const box = document.getElementById('planDesk'), list = document.getElementById('planList');
  let B = null, D = null, sent = null, timer = null, saving = Promise.resolve(true), dirty = false;
  const link = b => location.origin + '/journey.html?k=' + b.token;
  const f = (id, label, v, more = '') => `<div><label class="lbl" for="${id}">${label}</label><input class="in" id="${id}" value="${esc(v ?? '')}" ${more}></div>`;
  const area = (id, label, v, rows = 3) => `<div class="field-mb"><label class="lbl" for="${id}">${label}</label><textarea class="in" id="${id}" rows="${rows}">${esc(v ?? '')}</textarea></div>`;
  const $ = id => document.getElementById(id);

  async function start({ name, contact, enquiry_id, lang }) {
    const { data, error } = await sb.from('bookings').insert({ traveller_name: name || 'New journey', contact: contact || null, enquiry_id: enquiry_id || null, lang: lang || 'en' }).select('*');
    if (error || !data?.length) { toast('Not saved: ' + (error ? error.message : 'no permission')); return; }
    audit('plan started', 'bookings', data[0].id, name); await onChange(); open(data[0].id);
  }
  async function open(id) {
    await flush();
    const { data: bs, error } = await sb.from('bookings').select('*').eq('id', id);
    if (error || !bs?.length) { toast('Could not open it' + (error ? ': ' + error.message : '')); return; }
    const { data: ps, error: e2 } = await sb.from('proposals').select('*').eq('booking_id', id).order('version', { ascending: false });
    if (e2) { toast('Could not open it: ' + e2.message); return; }
    B = bs[0]; sent = ps.find(p => p.state === 'sent' || p.state === 'accepted') || null; D = ps.find(p => p.state === 'draft') || null;
    if (!D && !sent) { D = await draft(); if (!D) return; const s = START[B.lang]; Object.assign(D, { included: s.yes, not_included: s.no, who_answers: s.who, guide: 'Sadick', if_plans_change: s.if }); dirty = true; }
    const { data: rs } = await sb.from('proposal_replies').select('*').order('created_at', { ascending: false });
    const mine = new Map(ps.map(p => [p.id, p.version]));
    paint((rs || []).filter(r => mine.has(r.proposal_id)).map(r => ({ ...r, version: mine.get(r.proposal_id) }))); if (dirty) later();
    list.hidden = true; box.hidden = false; box.scrollIntoView({ block: 'start' });
  }
  async function draft() {
    const { data, error } = await sb.rpc('new_proposal', { p_booking: B.id });
    if (error) { toast('Not started: ' + error.message); return null; }
    return Array.isArray(data) ? data[0] : data;
  }
  function paint(replies) {
    const places = Object.keys(P).filter(k => k !== 'home').map(k => `<option value="${k}">${esc(P[k].en)}</option>`).join('');
    box.innerHTML = `<p><button class="pd-back" data-pd="close">All journeys</button></p>
<h2 class="pd-h">${esc(B.traveller_name)}</h2>
${sent ? `<div class="pd-state"><p><strong>${sent.state === 'accepted' ? `${esc(sent.answered_name)} said yes to version ${sent.version}, ${when(sent.answered_at)}.` : `Version ${sent.version} is with the client, held until ${esc(sent.valid_until)}.`}</strong></p>
<div class="log-row"><input class="log-in" value="${esc(link(B))}" readonly aria-label="Private link"><button class="act" data-pd="copy">Copy link</button>${sendTo()}</div></div>` : ''}
${replies.length ? `<div class="pd-replies"><h3>What they answered</h3>${replies.map(r => `<div><p><strong>${esc(r.name)}</strong> ${r.kind === 'yes' ? 'said yes' : 'asks for a change'}, version ${r.version}, ${when(r.created_at)}</p>${r.message ? `<p class="pd-words">${esc(r.message)}</p>` : ''}</div>`).join('')}</div>` : ''}
${D ? form(places) : `<p><button class="act go" data-pd="version">Change it: write version ${sent.version + 1}</button></p><p class="view-sub">They keep seeing version ${sent.version} until you send the new one.</p>`}`;
    if (D) { days(); ready(); }
  }
  const sendTo = () => {
    const t = B.lang === 'es' ? `Vuestro plan está listo. Es una página privada, solo para vosotros:\n${link(B)}\n\nBaraka` : `Your plan is ready. It is a private page, only for you:\n${link(B)}\n\nBaraka`, c = (B.contact || '').trim();
    if (c.includes('@')) return `<a class="act go" href="mailto:${esc(c)}?subject=${encodeURIComponent(B.lang === 'es' ? 'Vuestro plan de Tanzania' : 'Your plan for Tanzania')}&body=${encodeURIComponent(t)}">Write the email</a>`;
    const n = c.replace(/\D/g, '').replace(/^00/, ''); return /^\s*(\+|00)/.test(c) && n.length > 7 ? `<a class="act go" target="_blank" rel="noopener" href="https://wa.me/${n}?text=${encodeURIComponent(t)}">Write on WhatsApp</a>` : '';
  };
  const form = places => `<div class="form pd-form">
<h3>Version ${D.version}</h3>
<div class="form-row">${f('pdName', 'For whom', B.traveller_name)}${f('pdParty', 'Who they are', B.party_note, 'placeholder="two friends, first time in Tanzania"')}${f('pdContact', 'Email or WhatsApp', B.contact)}</div>
<div class="form-row">${f('pdTitle', 'Name of the journey', B.journey_title, 'placeholder="The mountain and the sea"')}${f('pdDepart', 'First day in Tanzania', B.depart_date, 'type="date"')}<div><label class="lbl" for="pdLang">They read in</label><select class="in" id="pdLang"><option value="en">English</option><option value="es"${B.lang === 'es' ? ' selected' : ''}>Spanish</option></select></div></div>
${area('pdNote', 'Your letter to them', D.note, 5)}
<h3>The route</h3>
<div class="form-row"><div><label class="lbl" for="pdRoute">Start from</label><select class="in" id="pdRoute"><option value="">Your own route</option>${Object.keys(ROUTES).map(r => `<option>${r}</option>`).join('')}</select></div><div><label class="lbl" for="pdPlace">Add a place</label><select class="in" id="pdPlace">${places}</select></div><div class="pd-add"><button class="act" data-pd="place">Add</button></div></div>
<ol class="pd-route" id="pdStops"></ol>
<p><button class="act go" data-pd="write">Write the days</button> <span class="view-sub">First words only. You change them below.</span></p>
<h3>Day by day</h3><datalist id="pdBeds"></datalist><div id="pdDays"></div>
<p><button class="act" data-pd="day">Add a day</button></p>
<h3>Who looks after them</h3>
<div class="form-row pd-half">${area('pdGuide', 'Their guide', D.guide, 2)}${area('pdWho', 'Who answers, day and night', D.who_answers, 2)}</div>
<h3>What it costs</h3>
<div class="form-row pd-half">${area('pdYes', 'Included, one on each line', D.included.join('\n'), 7)}${area('pdNo', 'Not included, one on each line', D.not_included.join('\n'), 7)}</div>
<div class="form-row">${f('pdPrice', 'Price for everything', D.price, 'type="number" min="1" step="0.01" inputmode="decimal"')}<div><label class="lbl" for="pdCur">Currency</label><select class="in" id="pdCur">${['EUR', 'USD', 'GBP'].map(c => `<option${c === D.currency ? ' selected' : ''}>${c}</option>`).join('')}</select></div>${f('pdFor', 'The price is for', D.price_for, 'placeholder="the two of you, everything together"')}</div>
<div class="form-row">${f('pdDep', 'Deposit', D.deposit, 'type="number" min="1" step="0.01" inputmode="decimal"')}${f('pdBal', 'Balance paid by', D.balance_due, 'type="date"')}${f('pdValid', 'You hold this plan until', D.valid_until, `type="date" min="${iso(new Date())}"`)}</div>
${area('pdIf', 'If plans change', D.if_plans_change, 4)}
<div class="pd-end"><p id="pdReady" aria-live="polite"></p><div class="log-row"><button class="act" data-pd="look">See it as they will</button><button class="act go" data-pd="send" id="pdSend">Send version ${D.version}</button><span id="pdSaved" class="view-sub" aria-live="polite"></span></div></div></div>`;

  let stops = [];
  function route() { $('pdStops').innerHTML = stops.map(([k, n], i) => `<li><span>${esc(P[k].en)}</span><button class="act" data-stop="${i}" data-by="-1" aria-label="One night less in ${esc(P[k].en)}">−</button><strong>${n} ${n === 1 ? 'night' : 'nights'}</strong><button class="act" data-stop="${i}" data-by="1" aria-label="One night more in ${esc(P[k].en)}">+</button><button class="act no" data-stop="${i}" data-by="0" aria-label="Remove ${esc(P[k].en)}">Remove</button></li>`).join(''); }
  function days() {
    const opts = k => Object.keys(P).filter(x => x !== 'home').map(x => `<option value="${x}"${x === k ? ' selected' : ''}>${esc(P[x].en)}</option>`).join('');
    $('pdDays').innerHTML = D.days.map((d, i) => `<fieldset class="pd-day" data-day="${i}"><legend>Day ${i + 1}${B.depart_date ? `, ${new Date(plus(B.depart_date, i) + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}` : ''}</legend>
<div class="form-row"><div><label class="lbl" for="d${i}place">Place</label><select class="in" id="d${i}place" data-k="place">${opts(d.place)}</select></div><div class="pd-wide"><label class="lbl" for="d${i}title">Title</label><input class="in" id="d${i}title" data-k="title" value="${esc(d.title)}"></div></div>
<label class="lbl" for="d${i}words">What happens</label><textarea class="in" id="d${i}words" data-k="words" rows="2">${esc(d.words)}</textarea>
<div class="form-row pd-tight">${i < D.days.length - 1 ? `<div><label class="lbl" for="d${i}sleep">They sleep at</label><input class="in" id="d${i}sleep" data-k="sleep" list="pdBeds" value="${esc(d.sleep)}"></div>` : '<div></div>'}<div><label class="lbl" for="d${i}meals">Meals</label><input class="in" id="d${i}meals" data-k="meals" value="${esc(d.meals)}" placeholder="breakfast, lunch, dinner"></div><label class="pd-check"><input type="checkbox" data-k="fly"${d.fly ? ' checked' : ''}> They fly here</label></div>
<div class="log-row"><button class="act" data-move="-1"${i ? '' : ' disabled'} aria-label="Move day ${i + 1} up">Up</button><button class="act" data-move="1"${i < D.days.length - 1 ? '' : ' disabled'} aria-label="Move day ${i + 1} down">Down</button>${i && D.days[i - 1].sleep && !d.sleep && i < D.days.length - 1 ? '<button class="act" data-move="same">Same bed as the night before</button>' : ''}<button class="act no" data-move="0">Remove</button></div></fieldset>`).join('') || '<p class="view-sub">No days yet. Choose a route above and write the days.</p>';
    beds();
  }
  const beds = () => { $('pdBeds').innerHTML = [...new Set(D.days.map(d => d.sleep).filter(Boolean))].map(s => `<option value="${esc(s)}">`).join(''); };
  const lines = id => $(id).value.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 40), num = id => $(id).value.trim() === '' ? null : +$(id).value;
  function read() {
    Object.assign(B, { traveller_name: $('pdName').value.trim() || B.traveller_name, party_note: $('pdParty').value.trim() || null, contact: $('pdContact').value.trim() || null, journey_title: $('pdTitle').value.trim() || null, depart_date: $('pdDepart').value || null, lang: $('pdLang').value });
    B.return_date = B.depart_date && D.days.length ? plus(B.depart_date, D.days.length - 1) : null;
    Object.assign(D, { note: $('pdNote').value.trim(), guide: $('pdGuide').value.trim(), who_answers: $('pdWho').value.trim(), included: lines('pdYes'), not_included: lines('pdNo'), price: num('pdPrice'), currency: $('pdCur').value, price_for: $('pdFor').value.trim(), deposit: num('pdDep'), balance_due: $('pdBal').value || null, valid_until: $('pdValid').value || null, if_plans_change: $('pdIf').value.trim() });
  }
  function gaps() { const m = missing(D); if (!B.depart_date) m.push('the first day'); if (!B.journey_title) m.push('a name for the journey'); return m; }
  function ready() { const m = gaps(); $('pdReady').textContent = m.length ? 'Before you can send it: ' + m.join('; ') + '.' : 'Everything is there. Read it once as they will, then send it.'; $('pdSend').disabled = !!m.length; }
  function later() { dirty = true; read(); ready(); $('pdSaved').textContent = 'Writing…'; clearTimeout(timer); timer = setTimeout(save, 900); }
  function save() {
    clearTimeout(timer); if (!D || !dirty) return saving; dirty = false; read();
    const b = B, d = D, rowB = { traveller_name: b.traveller_name, party_note: b.party_note, contact: b.contact, journey_title: b.journey_title, depart_date: b.depart_date, return_date: b.return_date, lang: b.lang };
    const rowD = {}; for (const k of ['note', 'days', 'included', 'not_included', 'who_answers', 'guide', 'price', 'currency', 'price_for', 'deposit', 'balance_due', 'if_plans_change', 'valid_until']) rowD[k] = d[k];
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
    later();
  });
  box.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'pdRoute' && t.value) { stops = ROUTES[t.value].split(', ').map(s => { const [k, n] = s.split(' '); return [k, +n]; }); route(); }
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
    switch (t.dataset.pd) {
      case 'close': return close();
      case 'place': stops.push([$('pdPlace').value, 1]); return route();
      case 'write': if (!stops.length) { toast('Choose a route or add a place first'); return; }
        if (D.days.length && !confirm('Write the days again? What you have written in the days now will be replaced.')) return;
        D.days = draftDays(stops, $('pdLang').value); days(); return later();
      case 'day': { const l = D.days[D.days.length - 1]; D.days.push({ place: l ? l.place : 'arusha', title: '', words: '', sleep: '', meals: '', fly: false, img: '' }); days(); return later(); }
      case 'copy': try { await navigator.clipboard.writeText(link(B)); toast('Link copied'); } catch (_) { toast('Select the link and copy it by hand'); } return;
      case 'look': read(); try { localStorage.setItem('enkiama.look', JSON.stringify({ booking: { ...B, token: undefined, contact: undefined }, proposal: { ...D, state: 'sent', open: true, lang: B.lang } })); } catch (_) { toast('This browser does not allow the preview'); return; } window.open('journey.html#look', 'enkiama-look'); return;
      case 'version': { D = await draft(); if (D) open(B.id); return; }
      case 'send': {
        if (!await flush()) return; if (gaps().length) return;
        if (!confirm(`Send version ${D.version}? After this it cannot be edited, only replaced by a new version.${sent ? ` It takes the place of version ${sent.version}${sent.state === 'accepted' ? ', to which they had said yes' : ''}.` : ''}`)) return;
        t.disabled = true; const { error } = await sb.rpc('send_proposal', { p_id: D.id }); if (error) { t.disabled = false; toast('Not sent: ' + error.message); return; }
        audit('plan sent, version ' + D.version, 'bookings', B.id); D = null; toast('Ready. Now give them the link.'); await onChange(); return open(B.id);
      }
    }
  });
  addEventListener('beforeunload', e => { if (D && dirty) { save(); e.preventDefault(); } });
  return { start, open, close };
}
