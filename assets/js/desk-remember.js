/* What the desk remembers for you: a plan gone quiet, an answer nobody opened, a payment near, the month before, the days after they are home.
   Each one brings a message already written, in their language. Nothing leaves until you press the button.
   What you did with each moment is a line in admin_audit: "remembered sent|later|none", with the key of the moment. */
import { reckon } from './reckon.js';
import { euros, planOf } from './desk-today.js';
const DAY = 864e5, iso = t => new Date(t).toISOString().slice(0, 10), noon = d => new Date(d + 'T12:00:00').getTime(), at = x => new Date(x).getTime() || 0;
const on = (d, es) => new Date(noon(d)).toLocaleDateString(es ? 'es-ES' : 'en-GB', { day: 'numeric', month: 'long' });
const ago = n => `${n} ${n === 1 ? 'day' : 'days'}`, sure = (b, p) => !!p && (b.booked || p.state === 'accepted');
const spanish = s => (s.match(/\b(el|la|los|las|que|para|con|una|somos|queremos|hola|viaje|en|y)\b/gi) || []).length > (s.match(/\b(the|we|and|to|with|for|our|are|is|would|hello|trip|in|of)\b/gi) || []).length;
const site = es => 'https://enkiama.com/' + (es ? 'es/' : '');
export const ACTION = 'remembered ';

/* the words. Short, one thing each, and always an easy way to say no */
export const WORDS = {
  quiet: es => es ? 'Quería saber cómo os ha caído el plan. ¿Hay algo que cambiaríais, o algo que no se entiende bien? Si ahora no es el momento, decídmelo sin problema y no insisto.'
    : 'I wanted to ask how the plan feels. Is there something you would change, or something that is not clear? If this is not the moment, just tell me, and I will not insist.',
  soon: (es, d) => es ? `Puedo mantener vuestro plan hasta el ${on(d, 1)}. Si necesitáis unos días más para pensarlo, decídmelo y vuelvo a preguntar por las camas.`
    : `I can hold your plan until ${on(d)}. If you need a few more days to think, tell me, and I will ask about the beds again.`,
  over: es => es ? 'La fecha hasta la que os guardaba el plan ya ha pasado, pero no se ha perdido nada. Si todavía queréis ir, vuelvo a preguntar y os digo si cambia algo.'
    : 'The date until which I held your plan has passed, but nothing is lost. If you would still like to go, I will ask again and tell you if anything changes.',
  first: (es, sums) => es ? `Me alegra mucho que vengáis. Con el primer pago queda reservado el viaje${sums ? ': ' + sums : ''}. Avisadme cuando lo hayáis enviado y os confirmo que ha llegado.`
    : `I am very glad you are coming. The first payment reserves the journey${sums ? ': ' + sums : ''}. Tell me when you have sent it, and I will confirm that it has arrived.`,
  pay: (es, sums, d, late) => es ? (late ? `El pago${sums ? ' (' + sums + ')' : ''} era para el ${on(d, 1)} y todavía no lo veo. Puede que esté en camino. Si ya lo habéis enviado, decídmelo y lo busco.` : `Un recordatorio sin prisa: el siguiente pago${sums ? ' (' + sums + ')' : ''} es para el ${on(d, 1)}. Si necesitáis algo de mí para hacerlo, decídmelo.`)
    : late ? `The payment${sums ? ' (' + sums + ')' : ''} was for ${on(d)} and I do not see it yet. It may be on its way. If you have already sent it, tell me and I will look for it.` : `A reminder, with no hurry: the next payment${sums ? ' (' + sums + ')' : ''} is for ${on(d)}. If you need anything from me to make it, tell me.`,
  month: (es, n, prep) => es ? `Quedan ${n} días. Esta semana miraría cuatro cosas: el pasaporte y el visado de cada uno, el seguro, el médico si aún no habéis ido, y los números de vuestros vuelos, que me podéis mandar. Está todo aquí: ${site(1)}practical${prep ? `\n\nY para la montaña, vuestros días de preparación: ${prep}` : ''}\n\n¿Hay algo que no coméis, o algo que deba saber el guía?`
    : `${n} days to go. This week I would look at four things: a passport and a visa for each of you, the insurance, the doctor if you have not been yet, and your flight numbers, which you can send me. It is all here: ${site()}practical${prep ? `\n\nAnd for the mountain, your days of preparation: ${prep}` : ''}\n\nIs there anything you do not eat, or anything the guide should know?`,
  home: es => es ? `Bienvenidos a casa. Si algo no fue como debía, decídmelo a mí primero, que es como mejoramos.\n\nY si os apetece, contadnos en dos frases qué recordáis más: ${site(1)}barua. No se publica nada si no decís que sí.`
    : `Welcome home. If something was not as it should have been, tell me first, because that is how we get better.\n\nAnd if you feel like it, tell us in two sentences what you remember most: ${site()}barua. Nothing is published unless you say yes.`,
  unread: (es, was, url) => es ? `Te contesté hace unos días, pero quizá el correo no te llegó. ${url ? 'Lo tienes aquí: ' + url : 'Esto es lo que te escribí:\n\n' + was}`
    : `I answered you a few days ago, but perhaps the email did not reach you. ${url ? 'It is here: ' + url : 'This is what I wrote:\n\n' + was}`,
};

/* pure: what toDo() found, and the moments it cannot see, each with its message. What you already dealt with stays away */
export function remember({ todo, people, BOOK, PROP, REPL = [], MEMO = [], now = Date.now(), prepare = () => '', link = () => '', WORDS }) {
  const today = iso(now), out = [], done = new Map();
  for (const m of [...MEMO].sort((a, b) => at(a.created_at) - at(b.created_at))) done.set(m.detail, { what: m.action.slice(ACTION.length), at: at(m.created_at) });
  const rest = key => { const d = done.get(key); if (!d) return false; const days = (now - d.at) / DAY; return d.what === 'later' ? days < 3 : key.startsWith('money:') ? days < 5 : true; };
  const personOf = b => people.find(p => p.plans.some(x => x.id === b.id));
  const wrap = (b, p, x) => { const open = p && p.state !== 'draft' && b.status !== 'archived'; return { ...x, b, contact: b.contact || personOf(b)?.contact || '', page: !!open, es: b.lang === 'es' }; };
  const sumsOf = (C, cur, p, es) => { const say = n => es ? new Intl.NumberFormat('es-ES', { style: 'currency', currency: cur, useGrouping: 'always', minimumFractionDigits: n % 1 ? 2 : 0 }).format(n) : euros(n, cur); return p.prices === 'hidden' ? '' : C.length === 1 ? say(C[0].amount) : C.map(c => `${c.who}, ${say(c.amount)}`).join('; '); };

  for (const x of todo) {
    if (x.kind !== 'money' && x.kind !== 'plan') { out.push(x); continue; }
    const b = BOOK.find(b => b.id === x.id), p = planOf(b, PROP), es = b.lang === 'es'; let key, body;
    if (x.kind === 'money') { const r = reckon(b, p), C = r.coming.filter(c => c.step === x.step && x.from.includes(c.who)), s = sumsOf(C, r.cur, p, es); key = `money:${b.id}:${x.step}:${C[0]?.by || ''}`; body = x.step ? WORDS.pay(es, s, C[0].by, x.late) : WORDS.first(es, s); }
    else { key = `${x.late ? 'over' : 'soon'}:${p.id}:${p.valid_until}`; body = x.late ? WORDS.over(es) : WORDS.soon(es, p.valid_until); }
    if (!rest(key)) out.push(wrap(b, p, { ...x, key, body }));
  }
  const add = (b, p, x) => { if (!rest(x.key)) out.push(wrap(b, p, { go: 'Open the plan', set: ['plan', b.id], ...x })); };
  for (const b of BOOK.filter(b => b.status !== 'archived')) {
    const p = planOf(b, PROP); if (!p) continue; const es = b.lang === 'es', who = b.traveller_name, me = personOf(b);
    if (p.state === 'sent' && !b.booked && b.status !== 'complete' && p.sent_at && (!p.valid_until || p.valid_until > iso(now + 4 * DAY))) {
      const last = Math.max(at(p.sent_at), ...(me?.messages || []).map(m => at(m.created_at)), ...REPL.filter(r => r.proposal_id === p.id).map(r => at(r.created_at))), n = Math.floor((now - last) / DAY);
      if (n >= 5) add(b, p, { kind: 'quiet', who, why: `Nobody has said anything about their plan for ${ago(n)}`, key: 'quiet:' + p.id, body: WORDS.quiet(es), w: 4.2 });
    }
    if (!sure(b, p)) continue;
    if (b.depart_date && b.status !== 'complete') { const n = Math.round((noon(b.depart_date) - noon(today)) / DAY); if (n <= 30 && n >= 7) add(b, p, { kind: 'month', who, why: `They leave in ${ago(n)}`, key: 'month:' + b.id + ':' + b.depart_date, body: WORDS.month(es, n, prepare(b, p)), w: 4.5 }); }
    if (b.return_date) { const n = Math.round((noon(today) - noon(b.return_date)) / DAY); if (n >= 2 && n <= 21) add(b, p, { kind: 'home', who, why: `They have been home for ${ago(n)}`, key: 'home:' + b.id + ':' + b.return_date, body: WORDS.home(es), w: 5.2 }); }
  }
  /* an answer that nobody opened: the page is not reaching them, so this one goes another way */
  for (const p of people.filter(p => p.state === 'talking' && p.room && (p.contact || p.phone))) {
    const m = p.messages.at(-1); if (!m || m.author !== 'enkiama' || m.seen_at || now - at(m.created_at) < 4 * DAY || now - at(m.created_at) > 30 * DAY || rest('unread:' + m.id)) continue;
    const es = p.page ? p.plan.lang === 'es' : spanish(p.letters.map(l => l.d.message || l.d.journey || l.d.words || '').join(' '));
    out.push({ kind: 'unread', who: p.name || p.contact, why: `Your answer has not been opened for ${ago(Math.floor((now - at(m.created_at)) / DAY))}`, key: 'unread:' + m.id, body: WORDS.unread(es, m.body, p.page ? link(p.plan) : ''), contact: p.answer_by === 'whatsapp' && p.phone ? p.phone : p.contact || p.phone, page: false, es, b: p.page ? p.plan : null, go: 'Open the conversation', set: ['answer', p.key], w: 3.8 });
    if (p.page) { const q = out.findIndex(o => o.kind === 'quiet' && o.b.id === p.plan.id); if (q >= 0) out.splice(q, 1); }
  }
  return out.sort((a, b) => a.w - b.w);
}

/* the next time the desk will speak up about a journey that is certain */
export function nextMoment(b, p, now = Date.now()) {
  if (!sure(b, p)) return ''; const today = iso(now), r = reckon(b, p), L = [];
  const due = r.coming.filter(c => c.step && c.by).map(c => c.by).sort()[0];
  if (due) L.push([iso(noon(due) - 10 * DAY), 'the payment of ' + on(due)]);
  if (b.depart_date) L.push([iso(noon(b.depart_date) - 30 * DAY), 'the month before they leave']);
  if (b.return_date) L.push([iso(noon(b.return_date) + 2 * DAY), 'two days after they are home']);
  const n = L.filter(x => x[0] > today).sort()[0]; return n ? `Next in this list, on ${on(n[0])}: ${n[1]}.` : '';
}

/* the list of today, with the message open under the one you are reading */
export function rememberDesk({ sb, esc, toast, write, tell, actor, reload, repaint }) {
  const drafts = {}; let open = null, items = [];
  const way = (x, text) => { const c = (x.contact || '').trim(), t = text + (/\nBaraka\s*$/.test(text) ? '' : '\n\nBaraka'), n = c.replace(/\D/g, '').replace(/^00/, '');
    return c.includes('@') ? ['Open it in your email', `mailto:${c}?subject=${encodeURIComponent(x.es ? 'Vuestro viaje a Tanzania' : 'Your journey to Tanzania')}&body=${encodeURIComponent(t)}`] : /^\s*(\+|00)/.test(c) && n.length > 7 ? ['Open it in WhatsApp', `https://wa.me/${n}?text=${encodeURIComponent(t)}`] : null; };
  const words = x => drafts[x.key] ?? x.body, mine = x => x.page && /@/.test(x.contact);
  function row(x, i) {
    const on = x.key && open === x.key, w = on && !mine(x) ? way(x, words(x)) : null;
    return `<li${on ? ' class="td-open"' : ''}><div><strong>${esc(x.who)}</strong><p class="td-why${x.late ? ' td-late' : ''}">${esc(x.why[0].toUpperCase() + x.why.slice(1))}.</p>${x.words ? `<p class="td-words">${esc(x.words)}</p>` : ''}</div><div class="td-acts">${x.key ? `<button class="act" data-rm="open" data-i="${i}" aria-expanded="${!!on}">${on ? 'Close the message' : 'Read the message'}</button>` : ''}<button class="act${!x.key && x.w < 3 ? ' go' : ''}" data-${x.set[0]}="${esc(x.set[1])}">${x.go}</button></div>
${on ? `<div class="td-write"><label class="lbl" for="rmText">${mine(x) ? 'It goes on the page of their journey, and they get an email that it is there' : 'Nothing is sent from here. You send it yourself'}</label><textarea class="in" id="rmText" rows="7" maxlength="4000">${esc(words(x))}</textarea><div class="td-acts">${mine(x) ? `<button class="act go" data-rm="send" data-i="${i}">Send it</button>` : `${w ? `<a class="act go" id="rmWay" target="_blank" rel="noopener" href="${esc(w[1])}">${w[0]}</a>` : ''}<button class="act" data-rm="copy" data-i="${i}">Copy it</button><button class="act" data-rm="sent" data-i="${i}">I have sent it</button>`}<button class="act" data-rm="later" data-i="${i}">In three days</button><button class="act" data-rm="none" data-i="${i}">No message needed</button></div></div>` : ''}</li>`;
  }
  const note = async (x, what) => { const { error } = await sb.from('admin_audit').insert({ actor: actor(), action: ACTION + what, subject_table: x.b ? 'bookings' : 'messages', subject_id: x.b ? x.b.id : x.key.split(':')[1], detail: x.key }); if (error) toast('Not remembered: ' + error.message); return !error; };
  document.addEventListener('input', e => { if (e.target.id !== 'rmText') return; const x = items.find(x => x.key === open); if (!x) return; drafts[x.key] = e.target.value; const a = document.getElementById('rmWay'); if (a) a.href = way(x, e.target.value)[1]; });
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-rm]'); if (!b) return; const x = items[+b.dataset.i], does = b.dataset.rm; if (!x) return;
    if (does === 'open') { open = open === x.key ? null : x.key; repaint(); document.querySelector(open ? '#rmText' : `[data-rm=open][data-i="${b.dataset.i}"]`)?.focus({ preventScroll: true }); return; }
    if (does === 'copy') { try { await navigator.clipboard.writeText(words(x)); toast('Copied'); } catch { document.getElementById('rmText').select(); } return; }
    const text = words(x).trim(); if (does === 'send' && text.length < 2) { toast('Write something first'); return; }
    b.disabled = true;
    if (does === 'send' && !await tell(x.b, text)) { b.disabled = false; return; }
    if (!await note(x, does === 'send' ? 'sent' : does)) { b.disabled = does === 'send'; return; }   /* already on its way: never offer to send it twice */
    delete drafts[x.key]; open = null; const money = x.kind === 'money' && does !== 'later';
    toast((does === 'later' ? 'I will ask you again in three days' : does === 'none' ? 'All right' : does === 'send' ? 'Sent' : 'Written down') + (money ? '. It comes back in five days if the money has not arrived' : '')); await reload();
  });
  return { rows: L => { items = L; if (open && !L.some(x => x.key === open)) open = null; return L.map(row).join(''); } };
}
/* the same records, in words, for "What was done lately" */
const ABOUT = { quiet: 'their plan', soon: 'their plan', over: 'their plan', money: 'a payment', month: 'the month before', home: 'being home again', unread: 'an answer not opened' };
export const recordOf = (a, name) => { const what = a.action.slice(ACTION.length), k = ABOUT[(a.detail || '').split(':')[0]] || 'something'; return `${{ sent: 'Message sent', later: 'Put off for three days', none: 'No message needed' }[what] || what}: ${k}${name ? ', ' + name : ''}`; };
