/* Posters for Instagram, made in the browser from our own photographs. Nothing is uploaded: the picture is drawn here and shared or saved.
   Three kinds: a photograph with one sentence, a journey drawn on the map, and words alone. Two sizes: a post (4:5) and a story (9:16). */
import { ROUTES } from './plan-desk.js';
const P = window.EnkiamaPlaces, INK = '#0f1712', GREEN = '#12211a', BONE = '#fbf3e2', SAND = '#e6cf9f';
const NAMES = { 'kilimanjaro-nights': 'kilimanjaro', 'kilimanjaro-ready': 'kilimanjaro', 'kilimanjaro-park': 'kilimanjaro', 'climb-together': 'kilimanjaro' };
export const placeOf = page => NAMES[page] || page;

/* Words broken into lines that fit, at the largest size that fits the space. */
export function fit(g, text, width, height, most, least, lead = 1.04) {
  for (let size = most; ; size -= 3) {
    g.font = `400 ${size}px Fraunces`; const lines = [];
    for (const part of String(text).split('\n')) { let line = ''; for (const w of part.split(/\s+/)) { const t = line ? line + ' ' + w : w; if (line && g.measureText(t).width > width) { lines.push(line); line = w; } else line = t; } lines.push(line); }
    if (size <= least || (lines.length * size * lead <= height && lines.every(l => g.measureText(l).width <= width))) return { size, lines, lead: size * lead };
  }
}

export function posters({ sb, esc, toast }) {
  const box = document.getElementById('posterDesk'); let album = null, es = {}, plans = [], border = '', logo = null, run = 0;
  const S = { kind: 'photo', size: 'post', lang: 'en', id: '', words: '', under: '', plan: '', address: 'enkiama.com' }, mine = { words: false, under: false };
  try { S.address = localStorage.getItem('enkiama.poster.address') || S.address; } catch (_) {}
  const $ = id => document.getElementById(id), pic = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
  const file = p => p.f || `assets/images/album/${p.id}.webp`, tr = s => S.lang === 'es' ? es[s] || s : s, name = k => P[k] ? P[k][S.lang] : '';

  async function open() {
    if (album) return;
    box.innerHTML = '<p class="view-sub">Opening the photographs…</p>';
    try {
      const [a, t, h, o, ps] = await Promise.all([fetch('data/album.json').then(r => r.json()), fetch('i18n/es.txt').then(r => r.text()).catch(() => ''), fetch('index.html').then(r => r.text()), fetch('data/photos.json').then(r => r.json()),
        sb.from('proposals').select('*').order('created_at', { ascending: false }).then(r => r.data || [], () => []), document.fonts.load('400 90px Fraunces'), document.fonts.load('400 30px "Instrument Sans"')]);
      album = a.photos.filter(p => Math.min(p.w, p.h) >= 950 && ['permission', 'enkiama'].includes((o.photos[file(p)] || {}).origin));   /* a licensed photograph needs its photographer's name, and a poster has no place for it */
      border = (h.match(/id="mnBorder" d="([^"]+)"/) || [])[1] || '';
      t.split('\n\n').forEach(x => { const m = x.match(/^([^\n#]+)\n= (.+)$/); if (m) es[m[1]] = m[2]; });
      const seen = new Set(); plans = ps.filter(p => p.days?.length && !seen.has(p.booking_id) && seen.add(p.booking_id)).map((p, i) => ({ id: 'p' + i, days: p.days, label: `A plan of yours, ${p.days.length} days` }));
      logo = await pic('assets/logo-full.png');
    } catch (_) { album = null; box.innerHTML = '<p class="view-sub">The photographs did not open. Check the connection and try again.</p>'; return; }
    S.id = album.find(p => p.id === 'two-lions')?.id || album[0].id; S.plan = Object.keys(ROUTES)[1]; paint(); start();
  }
  function paint() {
    const kinds = [['photo', 'A photograph'], ['route', 'A journey'], ['words', 'Words']], sizes = [['post', 'Post'], ['story', 'Story']], langs = [['en', 'English'], ['es', 'Spanish']];
    const pick = (key, list) => `<div class="po-pick" role="group">${list.map(([k, n]) => `<button type="button" data-set="${key}" value="${k}" aria-pressed="${S[key] === k}">${n}</button>`).join('')}</div>`;
    box.innerHTML = `<div class="po"><div class="po-see"><canvas id="poCanvas" role="img" aria-label="Your poster"></canvas></div><div class="po-do">
${pick('kind', kinds)}${pick('size', sizes)}${pick('lang', langs)}
<div id="poPlanBox"><label class="lbl" for="poPlan">Which journey</label><select class="in" id="poPlan">${Object.keys(ROUTES).map(r => `<option value="${esc(r)}">${esc(r)}</option>`).join('')}${plans.map(p => `<option value="${p.id}">${esc(p.label)}</option>`).join('')}</select></div>
<div><label class="lbl" for="poWords">The words</label><textarea class="in" id="poWords" rows="3" maxlength="220"></textarea></div>
<div><label class="lbl" for="poUnder">Under them</label><input class="in" id="poUnder" maxlength="90"></div>
<div><label class="lbl" for="poAddress">Address on the poster</label><input class="in" id="poAddress" maxlength="60" value="${esc(S.address)}"></div>
<div class="po-end"><button class="act go" type="button" data-po="share">Share</button><button class="act" type="button" data-po="save">Save the picture</button><button class="act" type="button" data-po="copy">Copy the words</button></div>
</div></div><div class="po-photos" id="poPhotos">${album.map(p => `<button type="button" data-photo="${p.id}" aria-pressed="${p.id === S.id}" aria-label="${esc(p.say)}"><img src="${esc(p.s)}" alt="" loading="lazy" decoding="async" width="160" height="200"></button>`).join('')}</div>`;
  }
  const photo = () => album.find(p => p.id === S.id);
  /* a plan becomes places and nights: no name, no price and no lodge ever reaches a poster, and Selela is an invitation, not something we show for sale */
  function trip() {
    const own = plans.find(p => p.id === S.plan), out = [];
    if (own) own.days.forEach((d, i) => { const l = out[out.length - 1], last = i === own.days.length - 1; if (!P[d.place] || d.home || d.place === 'selela') return; if (l && l.k === d.place) l.n++; else out.push({ k: d.place, n: last ? 0 : 1, air: !!d.fly }); });
    else ROUTES[S.plan].split(', ').forEach((s, i, L) => { const [k, n] = s.split(' '), was = i ? L[i - 1].split(' ')[0] : '', sea = x => ['zanzibar', 'stonetown', 'nungwi'].includes(x), far = x => sea(x) || ['ruaha', 'nyerere', 'mahale'].includes(x); out.push({ k, n: +n, air: i > 0 && (far(k) || far(was)) && !(sea(k) && sea(was)) }); });
    return { stops: out, days: own ? own.days.length : out.reduce((a, s) => a + s.n, 1) };
  }
  /* first words, until somebody writes their own */
  function start() {
    const p = photo(), k = placeOf(p.page), t = trip();
    if (!mine.words) S.words = S.kind === 'route' ? (S.lang === 'es' ? `${t.days} días en Tanzania.` : `${t.days} days in Tanzania.`) : tr(p.say);
    if (!mine.under) S.under = S.kind === 'route' ? [...new Set(t.stops.map(s => name(s.k)))].join(', ') : S.kind === 'words' ? 'Enkiama Expeditions' : [name(k), 'Tanzania'].filter(Boolean).join(', ');
    $('poWords').value = S.words; $('poUnder').value = S.under; $('poPlanBox').hidden = S.kind !== 'route'; $('poPlan').value = S.plan;
    box.querySelectorAll('[data-set]').forEach(b => b.setAttribute('aria-pressed', S[b.dataset.set] === b.value)); box.querySelectorAll('[data-photo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.photo === S.id)); draw();
  }
  async function draw() {
    const my = ++run, c = $('poCanvas'), W = 1080, H = S.size === 'story' ? 1920 : 1350, p = photo(); let im; try { im = await pic(file(p)); } catch (_) { toast('That photograph did not open'); return; }
    if (my !== run) return; c.width = W; c.height = H; const g = c.getContext('2d'), M = 84, foot = S.size === 'story' ? 250 : 84, head = S.size === 'story' ? 250 : 76; g.textBaseline = 'alphabetic';
    const mark = (x, y, w) => g.drawImage(logo, x, y, w, w * logo.height / logo.width);
    const cover = (x, y, w, h, at = .5) => { const s = Math.max(w / im.naturalWidth, h / im.naturalHeight), sw = w / s, sh = h / s; g.drawImage(im, (im.naturalWidth - sw) * at, (im.naturalHeight - sh) * .42, sw, sh, x, y, w, h); };
    const small = (t, y, colour, right) => { g.font = '400 31px "Instrument Sans"'; g.fillStyle = colour; g.textAlign = right ? 'right' : 'left'; g.fillText(t, right ? W - M : M, y); g.textAlign = 'left'; };
    const base = (colour) => { g.font = '400 31px "Instrument Sans"'; const wide = g.measureText(S.under).width + g.measureText(S.address).width > W - M * 2 - 50; small(S.under, H - foot - (wide ? 46 : 0), colour); small(S.address, H - foot, colour, !wide); return wide ? 46 : 0; };
    if (S.kind === 'photo') {
      /* a photograph is never stretched past what it can hold: a wide one gets the top of a story, and the ground below is ours */
      const tall = Math.max(W / im.naturalWidth, H / im.naturalHeight) > 1.45, h = tall ? Math.round(H * .7) : H; g.fillStyle = INK; g.fillRect(0, 0, W, H); cover(0, 0, W, h);
      const top = g.createLinearGradient(0, 0, 0, head + 260); top.addColorStop(0, 'rgba(15,23,18,.62)'); top.addColorStop(1, 'rgba(15,23,18,0)'); g.fillStyle = top; g.fillRect(0, 0, W, head + 260);
      const f = fit(g, S.words, W - M * 2, H * .3, 108, 44), end = H - foot - 92, y0 = end - (f.lines.length - 1) * f.lead, low = g.createLinearGradient(0, Math.min(y0 - 420, h - 420), 0, tall ? h : H); low.addColorStop(0, 'rgba(15,23,18,0)'); low.addColorStop(tall ? 1 : .55, tall ? INK : 'rgba(15,23,18,.78)'); if (!tall) low.addColorStop(1, 'rgba(15,23,18,.92)');
      g.fillStyle = low; g.fillRect(0, 0, W, h); mark(M - 6, head - 20, 250); const up = base('rgba(251,243,226,.88)'); g.fillStyle = BONE; g.font = `400 ${f.size}px Fraunces`; f.lines.forEach((l, i) => g.fillText(l, M - 3, y0 - up + i * f.lead));
    } else if (S.kind === 'words') {
      g.fillStyle = SAND; g.fillRect(0, 0, W, H); const h = Math.round(H * .4); cover(0, 0, W, h); const shade = g.createLinearGradient(0, 0, 0, 300 + head); shade.addColorStop(0, 'rgba(15,23,18,.6)'); shade.addColorStop(1, 'rgba(15,23,18,0)'); g.fillStyle = shade; g.fillRect(0, 0, W, h); mark(M - 6, head - 20, 250);
      const f = fit(g, S.words, W - M * 2, H - h - foot - 210, 112, 42); g.fillStyle = INK; g.font = `400 ${f.size}px Fraunces`; f.lines.forEach((l, i) => g.fillText(l, M - 3, h + 70 + f.size * .85 + i * f.lead)); base('rgba(15,23,18,.86)');
    } else {
      const t = trip(), T = window.EnkiamaTripMap; g.fillStyle = GREEN; g.fillRect(0, 0, W, H); mark(M - 6, head - 20, 210);
      const f = fit(g, S.words, W - M * 2, 220, 104, 48), y = head + 190; g.fillStyle = BONE; g.font = `400 ${f.size}px Fraunces`; f.lines.forEach((l, i) => g.fillText(l, M - 3, y + i * f.lead));
      const mapTop = y + (f.lines.length - 1) * f.lead + 46, room = H - foot - 170 - mapTop, k = Math.min((W - 90) / 1000, room / 968), path = new Path2D(border);
      g.save(); g.translate((W - 1000 * k) / 2, mapTop); g.scale(k, k); g.save(); g.clip(path); cover(0, 0, 1000, 968); g.fillStyle = 'rgba(15,23,18,.2)'; g.fillRect(0, 0, 1000, 968); g.restore();
      const pts = t.stops.map(s => T.xy(P[s.k])); g.lineCap = g.lineJoin = 'round'; [['rgba(15,23,18,.8)', 15], ['#fffaf0', 6.5]].forEach(([colour, w]) => { g.strokeStyle = colour; g.lineWidth = w; for (let i = 1; i < pts.length; i++) { g.setLineDash(t.stops[i].air && w < 9 ? [2, 15] : []); g.stroke(new Path2D(T.leg(pts[i - 1], pts[i], t.stops[i].air))); } });
      g.setLineDash([]); pts.forEach(q => { g.beginPath(); g.arc(q[0], q[1], 12, 0, 7); g.fillStyle = SAND; g.fill(); g.lineWidth = 4.5; g.strokeStyle = INK; g.stroke(); }); g.restore();
      const u = fit(g, S.under, W - M * 2, 92, 38, 26, 1.25); g.font = `400 ${u.size}px Fraunces`; g.fillStyle = BONE; u.lines.forEach((l, i) => g.fillText(l, M, H - foot - 72 - (u.lines.length - 1 - i) * u.lead)); small(S.address, H - foot, SAND);
    }
    c.setAttribute('aria-label', `Your poster. ${S.words} ${S.under}. ${S.address}`); c.dataset.ready = my;
  }
  const blob = () => new Promise(ok => $('poCanvas').toBlob(ok, 'image/jpeg', .93)), title = () => `enkiama-${S.kind === 'route' ? 'journey' : S.id}-${S.size}.jpg`, words = () => `${S.words}\n\n${S.under}\n${S.address}`;
  async function save() { const a = document.createElement('a'); a.href = URL.createObjectURL(await blob()); a.download = title(); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
  box.addEventListener('input', e => { const t = e.target; if (t.id === 'poWords') { S.words = t.value; mine.words = !!t.value.trim(); draw(); } if (t.id === 'poUnder') { S.under = t.value; mine.under = !!t.value.trim(); draw(); } if (t.id === 'poAddress') { S.address = t.value.trim() || 'enkiama.com'; try { localStorage.setItem('enkiama.poster.address', S.address); } catch (_) {} draw(); } });
  box.addEventListener('change', e => { if (e.target.id === 'poPlan') { S.plan = e.target.value; mine.words = mine.under = false; start(); } });
  box.addEventListener('click', async e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.set) { if (S[t.dataset.set] !== t.value && t.dataset.set !== 'size') mine.words = mine.under = false; S[t.dataset.set] = t.value; return start(); }
    if (t.dataset.photo) { S.id = t.dataset.photo; if (S.kind !== 'route') mine.words = mine.under = false; start(); $('poCanvas').scrollIntoView({ block: 'nearest' }); return; }
    if (t.dataset.po === 'save') { await save(); return toast('Saved'); }
    if (t.dataset.po === 'copy') { try { await navigator.clipboard.writeText(words()); toast('Copied. Paste it under the picture.'); } catch (_) { toast('This browser does not allow copying'); } return; }
    if (t.dataset.po === 'share') { const f = new File([await blob()], title(), { type: 'image/jpeg' }); if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], text: words() }); } catch (_) {} } else { await save(); toast('Saved. On a phone, this button opens Instagram directly.'); } }
  });
  return { open };
}
