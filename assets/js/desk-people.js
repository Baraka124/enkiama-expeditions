/* The people of the desk. Somebody may write from the letter page, ask for company and ask to join a climb:
   here that is one person, with everything that was said in the order it was said. */
export const KIND = {
  enquiries: { words: 'message', fresh: ['new', 'read'], done: 'archived', answered: 'replied', from: 'A letter' },
  companions: { words: 'journey', fresh: ['pending'], done: 'closed', answered: 'reviewing', from: 'Looks for company', yes: ['matched', 'They found company'] },
  journey_interest: { words: 'words', fresh: ['new'], done: 'declined', answered: 'waiting', from: 'Asks to join', yes: ['joined', 'They joined'] },
};
export const real = d => !d.confirm_key || !!d.confirmed_at;
export const address = s => { let c = String(s || '').trim().toLowerCase(); const [a, h] = c.split('@'); if (!h) return c.replace(/[^\d+a-z]/g, ''); return (/^(gmail|googlemail)\.com$/.test(h) ? a.split('+')[0].replace(/\./g, '') + '@gmail.com' : c); };
/* our own trials: from the address that signs in here, from example.com, or calling themselves a test */
export const looksLikeTest = (p, me) => (!!me && address(p.contact) === address(me)) || /@example\.(com|org|net)$/i.test(p.contact || '') || /\btests?\b/i.test(p.name || '') || p.letters.every(l => /^\W*(this is a |\w+ )?test\b/i.test(l.d[KIND[l.t].words] || ''));

/* pure: rows in, people out, those who wait for an answer first */
export function gather({ ENQ = [], COM = [], INT = [], MSG = [], LOGS = [], BOOK = [], PROP = [], JOU = [] }) {
  const by = new Map();
  for (const [t, L] of [['enquiries', ENQ], ['companions', COM], ['journey_interest', INT]]) for (const d of L) {
    /* an address nobody has confirmed never joins the person who owns it */
    const key = real(d) && address(d.contact) ? 'c:' + address(d.contact) : 'i:' + d.id;
    if (!by.has(key)) by.set(key, { key, letters: [] }); by.get(key).letters.push({ t, d });
  }
  const at = x => new Date(x).getTime() || 0, shown = b => b.status !== 'archived' && PROP.some(x => x.booking_id === b.id && (x.state === 'sent' || x.state === 'accepted'));
  /* the same rule as room_of() in the database: a journey talks where its letter already talked */
  const roomOf = b => ENQ.find(e => e.id === b.enquiry_id && real(e))?.room || b.token, owned = new Set();
  for (const p of by.values()) { const ids = p.letters.map(l => l.d.id), held = p.letters.every(l => !real(l.d)); p.plans = BOOK.filter(b => ids.includes(b.enquiry_id) || (!held && b.contact && address(b.contact) === address(p.letters[0].d.contact))); p.plans.forEach(b => owned.add(b.id)); }
  /* a client whose plan began here, without a letter */
  for (const b of BOOK) if (!owned.has(b.id)) { const key = b.contact && address(b.contact) ? 'p:' + address(b.contact) : 'b:' + b.id; if (!by.has(key)) by.set(key, { key, letters: [], plans: [] }); by.get(key).plans.push(b); }
  const out = [...by.values()].map(p => {
    p.letters.sort((a, b) => at(b.d.created_at) - at(a.d.created_at));
    const pick = k => p.letters.map(l => l.d[k]).find(Boolean) || '';
    p.plan = p.plans.find(shown) || p.plans.find(b => b.status !== 'archived') || p.plans[0] || null;
    Object.assign(p, { name: pick('name') || p.plan?.traveller_name || '', contact: pick('contact') || p.plan?.contact || '', phone: pick('phone'), answer_by: pick('answer_by'), held: p.letters.length > 0 && p.letters.every(l => !real(l.d)) });
    const ids = p.letters.map(l => l.d.id), rooms = [...p.letters.map(l => l.d.room), ...p.plans.map(roomOf)].filter(Boolean);
    /* where an answer is read: their journey once it has a page, before that the page of their letter */
    p.page = !p.held && p.plan && shown(p.plan); p.room = p.page ? roomOf(p.plan) : p.letters.find(l => l.d.room)?.d.room || '';
    p.messages = MSG.filter(m => rooms.includes(m.room)); p.unread = p.messages.filter(m => m.author === 'guest' && !m.seen_at);
    const sent = p.plans.length ? PROP.filter(x => p.plans.some(b => b.id === x.booking_id) && x.sent_at).map(x => at(x.sent_at)).sort((a, b) => b - a)[0] || 0 : 0;
    const open = p.letters.filter(l => KIND[l.t].fresh.includes(l.d.status) && !(sent && at(l.d.created_at) < sent));
    p.waits = [...open.map(l => at(l.d.created_at)), ...p.unread.map(m => at(m.created_at))].sort((a, b) => a - b)[0] || 0;
    p.away = !p.unread.length && (p.letters.length ? p.letters.every(l => l.d.status === KIND[l.t].done) && !p.plans.some(b => shown(b) && b.status !== 'complete') : p.plans.every(b => b.status === 'archived' || b.status === 'complete'));
    p.state = p.away ? 'away' : p.held ? 'held' : p.waits ? 'answer' : 'talking';
    p.said = [
      ...p.letters.map(l => ({ at: at(l.d.created_at), who: 'guest', text: l.d[KIND[l.t].words] || '', head: l.t === 'journey_interest' ? 'Asks to join ' + (JOU.find(j => j.id === l.d.journey_id)?.name || { summer: 'the summer journey', climb: 'a climb', group: 'a small group' }[l.d.program] || 'a shared journey') : KIND[l.t].from, extra: l.d.composed_journey })),
      ...(p.letters.length ? [] : p.plans.map(b => ({ at: at(b.created_at), who: 'log', text: b.journey_title || 'A journey', head: 'you began their plan' }))),
      ...p.messages.map(m => ({ at: at(m.created_at), who: m.author, text: m.body, fresh: m.author === 'guest' && !m.seen_at, seen: m.seen_at })),
      ...LOGS.filter(g => ids.includes(g.subject_id)).map(g => ({ at: at(g.created_at), who: 'log', text: g.gist || '', head: g.kind, id: g.id })),
    ].sort((a, b) => a.at - b.at);
    p.last = [...p.said].reverse().find(s => s.who !== 'log') || p.said[p.said.length - 1];
    return p;
  });
  const rank = { answer: 0, talking: 1, held: 2, away: 3 };
  return out.sort((a, b) => rank[a.state] - rank[b.state] || (a.state === 'answer' ? a.waits - b.waits : b.last.at - a.last.at));
}

export function peopleDesk({ sb, esc, toast, write, audit, when, me, data, reload, plan, exportAll }) {
  const $ = id => document.getElementById(id), list = $('peList'), one = $('peOne'), view = $('v-people'), drafts = {};
  let all = [], show = 'open', open = null, tidy = null;
  const days = t => Math.floor((Date.now() - t) / 864e5), ago = t => when(new Date(t).toISOString());
  const find = k => all.find(p => p.key === k), ofLetter = id => all.find(p => p.letters.some(l => l.d.id === id));
  const shown = () => { const q = $('peSearch').value.trim().toLowerCase();
    return all.filter(p => (show === 'all' || (show === 'open' ? p.state !== 'away' : p.state === show)) && (!q || [p.name, p.contact, p.phone, ...p.said.map(s => s.text), ...p.letters.map(l => l.d.notes)].some(x => (x || '').toLowerCase().includes(q)))); };
  const planSay = p => { if (!p.plan) return ''; const mine = data().PROP.filter(x => x.booking_id === p.plan.id), cur = mine.find(x => x.state === 'accepted' || x.state === 'sent');
    return p.plan.status === 'archived' ? 'Their plan is closed' : p.plan.booked ? 'Booked' : cur?.state === 'accepted' ? 'Said yes to the plan' : cur ? 'Has a plan' : 'Plan being written'; };
  const line = p => p.state === 'held' ? 'Email not confirmed' : p.state === 'answer' ? (days(p.waits) ? `Waiting ${days(p.waits)} ${days(p.waits) === 1 ? 'day' : 'days'}` : 'Waiting since today') : p.state === 'away' ? 'Put away' : planSay(p) || (p.last.who === 'enkiama' ? (p.last.seen ? 'They read your answer' : 'Your answer is not read yet') : 'Answered');

  function paint() {
    all = gather(data()); const n = s => all.filter(p => p.state === s).length, L = shown();
    const say = [['open', 'Open', all.length - n('away')], ['answer', 'To answer', n('answer')], ['held', 'Not confirmed', n('held')], ['away', 'Put away', n('away')], ['all', 'Everybody', all.length]];
    $('peShow').innerHTML = say.filter(s => s[2] || s[0] === 'open' || s[0] === show).map(([k, t, c]) => `<button type="button" data-show="${k}" aria-pressed="${k === show}">${t} <span>${c}</span></button>`).join('');
    const c = $('cPeople'); c.textContent = n('answer') || ''; c.style.display = n('answer') ? 'inline-flex' : 'none';
    view.classList.toggle('pe-tidying', !!tidy); $('peTidy').textContent = tidy ? 'Stop' : 'Tidy up'; $('peTidy').hidden = !all.length;
    list.innerHTML = L.length ? L.map(p => `<li class="pe-${p.state}">${tidy && p.letters.length ? `<input type="checkbox" data-tick="${esc(p.key)}" ${tidy.has(p.key) ? 'checked' : ''} aria-label="Choose ${esc(p.name || p.contact || 'this person')}">` : ''}<button type="button" class="pe-row" data-person="${esc(p.key)}"${open === p.key ? ' aria-current="true"' : ''}><strong>${esc(p.name || p.contact) || 'Someone'}</strong><time>${ago(p.last.at)}</time><span class="pe-words">${p.last.who === 'enkiama' ? 'You: ' : ''}${esc(p.last.text)}</span><span class="pe-line">${esc(line(p))}</span></button></li>`).join('')
      : `<li class="empty">${$('peSearch').value.trim() ? 'Nobody matches that.' : show === 'open' ? 'Nobody is waiting. New letters arrive here.' : 'Nobody here.'}</li>`;
    bar(); if (open && !find(open)) open = null;
    if (!open && !tidy && matchMedia('(min-width:861px)').matches && L[0]) { open = L[0].key; mark(); }
    detail();
  }
  const mark = () => list.querySelectorAll('.pe-row').forEach(b => b.dataset.person === open ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));

  function detail() {
    const p = find(open); view.classList.toggle('pe-reading', !!p && !tidy); if (!p || tidy) { one.innerHTML = ''; return; }
    const num = (p.phone || (!/@/.test(p.contact) ? p.contact : '') || '').trim(), dig = num.replace(/\D/g, '').replace(/^00/, ''), intl = /^\s*(\+|00)/.test(num) && dig.length > 7;
    const now = !p.room && p.state === 'answer', waFirst = intl && p.answer_by === 'whatsapp', wa = intl ? `<a class="act${now && (waFirst || !/@/.test(p.contact)) ? ' go' : ''}" href="https://wa.me/${dig}" target="_blank" rel="noopener">WhatsApp, ${esc(num)}</a>` : num ? `<span class="pe-small">${esc(num)} has no country code. Check it before you write.</span>` : '';
    const mail = /@/.test(p.contact) ? `<a class="act${now && !waFirst ? ' go' : ''}" href="mailto:${esc(p.contact)}?subject=${encodeURIComponent('Enkiama Expeditions')}">Email</a>` : '';
    const wish = { whatsapp: 'They asked for an answer by WhatsApp.', message: 'They asked for an answer on their Enkiama page.', email: 'They asked for an answer by email.' }[p.answer_by] || '';
    const noted = p.letters.filter(l => l.d.notes), notes = noted.length ? noted : p.letters.slice(0, 1), yes = p.letters.find(l => KIND[l.t].yes && l.d.status !== KIND[l.t].yes[0]);
    one.innerHTML = `<button type="button" class="pe-back" data-pe="back">Everybody</button>
<header><h2>${esc(p.name || p.contact) || 'Someone'}</h2><p>${[p.name && p.contact, line(p)].filter(Boolean).map(esc).join('. ')}.</p></header>
${p.held ? `<div class="pe-unsure"><p>They have not pressed the button in our email yet. The address may have a mistake, or belong to somebody else.</p><button type="button" class="act" data-pe="accept">I know this person, accept it</button></div>` : ''}
<ol class="pe-said">${p.said.map(s => `<li class="${s.who}${s.fresh ? ' fresh' : ''}"><p class="pe-when">${s.who === 'enkiama' ? 'You' : s.who === 'log' ? 'Your record, ' + esc(s.head) : esc(s.head || p.name || 'They')}, ${ago(s.at)}${s.who === 'enkiama' ? (s.seen ? ', read' : ', not read yet') : s.fresh ? ', new' : ''}${s.who === 'log' ? ` <button type="button" data-pelog="${esc(s.id)}">Remove</button>` : ''}</p><p class="pe-text">${esc(s.text)}</p>${s.extra ? `<p class="pe-small">${esc(s.extra)}</p>` : ''}</li>`).join('')}</ol>
${p.held ? '' : `<section class="pe-do">${wish ? `<p class="pe-small">${wish}</p>` : ''}${p.room ? `<label class="lbl" for="peWrite">${p.page ? 'Write to them on the page of their journey' : 'Your answer on their Enkiama page'}</label><textarea class="in" id="peWrite" maxlength="4000" rows="4" placeholder="They get an email that it is there.">${esc(drafts[p.key] || '')}</textarea>` : ''}
<div class="pe-acts">${p.room ? '<button type="button" class="act go" data-pe="send">Send the answer</button>' : ''}${p.answer_by === 'whatsapp' ? wa + mail : mail + wa}${p.state === 'answer' ? '<button type="button" class="act" data-pe="answered">I have answered</button>' : ''}</div></section>`}
<div class="pe-acts pe-next">${p.held ? '' : `<button type="button" class="act${p.state === 'answer' ? '' : ' go'}" ${p.letters.length ? `data-planfor="${p.letters[0].d.id}"` : `data-plan="${p.plan.id}"`}>${p.plan ? 'Open their plan' : 'Write a plan'}</button>`}${yes && !p.held ? `<button type="button" class="act" data-pe="yes">${KIND[yes.t].yes[1]}</button>` : ''}
${p.letters.length ? `<button type="button" class="act" data-pe="${p.away ? 'back2' : 'away'}">${p.away ? 'Bring back' : 'Put away'}</button><button type="button" class="act no" data-pe="delete">Delete</button>` : ''}</div>
${notes.map(l => `<div class="pe-note"><label class="lbl" for="n-${l.d.id}">A note only you see <span class="saved" id="s-${l.d.id}">saved</span></label><textarea class="in note-in" id="n-${l.d.id}" rows="2" data-note="${l.t}" data-id="${l.d.id}">${esc(l.d.notes || '')}</textarea></div>`).join('')}`;
  }
  function bar() {
    const b = $('peBar'); b.hidden = !tidy; if (!tidy) return; const n = tidy.size;
    $('peBarSay').textContent = n ? `${n} chosen` : 'Choose people from the list.'; b.querySelectorAll('[data-bar=away],[data-bar=delete]').forEach(x => x.disabled = !n);
  }
  function go(key) {
    open = key; tidy = null; paint(); const phone = matchMedia('(max-width:860px)').matches;
    if (phone) { if (!history.state?.person) history.pushState({ person: 1 }, ''); scrollTo(0, 0); } else one.scrollTop = 0;
  }
  function back() { open = null; paint(); scrollTo(0, 0); }
  addEventListener('popstate', () => { if (matchMedia('(max-width:860px)').matches && open) back(); });

  /* one status for every letter of these people */
  async function set(P, f, what) {
    for (const p of P) for (const { t, d } of p.letters) { const s = f(KIND[t], d); if (!s || s === d.status) continue; if (!await write(sb.from(t).update({ status: s }).eq('id', d.id))) { await reload(); return false; } audit(what, t, d.id, p.name || p.contact); }
    return true;
  }
  const seen = async p => { for (const room of new Set(p.unread.map(m => m.room))) await sb.from('messages').update({ seen_at: new Date().toISOString() }).eq('room', room).eq('author', 'guest'); };

  /* deleting is for good, so it names everybody first */
  let doomed = [];
  function ask(P) {
    doomed = P; const names = P.map(p => p.name || p.contact || 'Someone'), plans = P.filter(p => p.plan).length;
    $('peGoneTitle').textContent = P.length === 1 ? `Delete ${names[0]}?` : `Delete these ${P.length} people?`;
    $('peGoneSay').textContent = (P.length === 1 ? 'Their letters, messages and your notes go' : names.join(', ') + '. Their letters, messages and your notes go') + ' for good.' + (plans ? ' Their plans and payments stay under Plans.' : '');
    $('peGone').showModal();
  }
  async function gone() {
    const P = doomed; let n = 0, asked = 0; $('peGoneYes').disabled = true;
    for (const t of Object.keys(KIND)) {
      const ids = P.flatMap(p => p.letters.filter(l => l.t === t).map(l => l.d.id)); if (!ids.length) continue; asked += ids.length;
      const { data: out, error } = await sb.from(t).delete().in('id', ids).select('id'); if (error) toast('Not deleted: ' + error.message); n += (out || []).length;
      if (!error) await sb.from('contact_log').delete().in('subject_id', ids);
    }
    $('peGoneYes').disabled = false; $('peGone').close(); P.forEach(p => delete drafts[p.key]);
    audit('deleted for good', null, null, `${n} ${n === 1 ? 'letter' : 'letters'}`); toast(n === asked ? 'Deleted' : `${asked - n} could not be deleted`);
    tidy = null; open = null; await reload();
  }
  $('peGoneYes').onclick = gone; $('peGoneNo').onclick = () => $('peGone').close();
  $('peSearch').oninput = paint; $('peTidy').onclick = () => { tidy = tidy ? null : new Set(); paint(); }; $('peExport').onclick = () => exportAll(all);
  view.addEventListener('input', e => { if (e.target.id === 'peWrite') drafts[open] = e.target.value; });
  view.addEventListener('change', e => { const k = e.target.dataset.tick; if (k) { e.target.checked ? tidy.add(k) : tidy.delete(k); bar(); } });
  view.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; const D = b.dataset, p = find(open);
    if (D.show) { show = D.show; open = null; paint(); return; }
    if (D.person) { if (tidy && !find(D.person).letters.length) { toast('A client without a letter is managed under Plans'); return; } if (tidy) { tidy.has(D.person) ? tidy.delete(D.person) : tidy.add(D.person); paint(); } else go(D.person); return; }
    if (D.bar === 'shown') { shown().filter(x => x.letters.length).forEach(x => tidy.add(x.key)); paint(); }
    if (D.bar === 'tests') { const T = shown().filter(x => x.letters.length && looksLikeTest(x, me())); T.forEach(x => tidy.add(x.key)); paint(); if (!T.length) toast('Nothing here looks like a test'); }
    if (D.bar === 'away') { const P = all.filter(x => tidy.has(x.key)); if (await set(P, K => K.done, 'put away')) { toast('Put away'); tidy = null; await reload(); } }
    if (D.bar === 'delete') ask(all.filter(x => tidy.has(x.key)));
    if (D.pelog) { if (confirm('Remove this record?') && await write(sb.from('contact_log').delete().eq('id', D.pelog))) await reload(); }
    if (!p || !D.pe) return;
    if (D.pe === 'back') { if (history.state?.person) history.back(); else back(); }
    if (D.pe === 'delete') ask([p]);
    if (D.pe === 'away') { if (await set([p], K => K.done, 'put away')) { await seen(p); toast('Put away'); open = null; await reload(); } }
    if (D.pe === 'back2') { if (await set([p], K => K.answered, 'brought back')) { toast('Brought back'); await reload(); } }
    if (D.pe === 'answered') { if (await set([p], (K, d) => K.fresh.includes(d.status) && K.answered, 'answered')) { await seen(p); toast('Marked as answered'); await reload(); } }
    if (D.pe === 'yes') { const y = p.letters.filter(l => KIND[l.t].yes); for (const l of y) if (!await write(sb.from(l.t).update({ status: KIND[l.t].yes[0] }).eq('id', l.d.id))) return; audit(KIND[y[0].t].yes[0], y[0].t, y[0].d.id, p.name); toast('Written down'); await reload(); }
    if (D.pe === 'accept') { for (const l of p.letters) if (!await write(sb.from(l.t).update({ confirmed_at: new Date().toISOString(), confirmed_by: 'desk' }).eq('id', l.d.id))) return; audit('accepted without confirmation', p.letters[0].t, p.letters[0].d.id); const id = p.letters[0].d.id; toast('Accepted'); await reload(); const q = ofLetter(id); if (q) { open = q.key; paint(); } }
    if (D.pe === 'send') {
      const body = (drafts[p.key] || '').trim(); if (body.length < 2) { toast('Write your answer first'); $('peWrite').focus(); return; }
      b.disabled = true; if (!await write(sb.from('messages').insert({ room: p.room, author: 'enkiama', body }))) { b.disabled = false; return; }
      delete drafts[p.key]; await seen(p); await set([p], (K, d) => K.fresh.includes(d.status) && K.answered, 'answered'); audit('answered on Enkiama', null, null, p.name || p.contact); toast('Sent. They get an email that it is there.'); await reload();
    }
  });
  return { paint, all: () => all, ofLetter, open: key => { show = find(key)?.state === 'away' ? 'away' : 'open'; $('peSearch').value = ''; go(key); } };
}
