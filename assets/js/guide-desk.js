/* On the desk, inside a journey: the page of its guide. Written in English, kept apart from the plan, and never with a price. */
const P = window.EnkiamaPlaces;

export function guideDesk({ sb, esc, toast, write, audit, when }) {
  let host, B, D, G, N = [];
  const $ = id => document.getElementById(id), at = () => location.origin + (location.hostname === 'enkiama.com' ? '/guide?g=' : '/guide.html?g=') + G.token;
  async function show(el, booking, plan) {
    host = el; B = booking; D = plan.days || []; const mine = B.id;
    const [g, n] = await Promise.all([sb.from('guide_pages').select('*').eq('booking_id', B.id), sb.from('guide_notes').select('*').eq('booking_id', B.id)]);
    if (!host.isConnected || B.id !== mine) return;
    if (g.error) { host.innerHTML = ''; return; }          /* the tables are not there yet: the desk works without it */
    G = g.data?.[0] || null; N = (n.data || []).sort((a, b) => b.day - a.day); paint(plan);
  }
  function paint() {
    const over = B.return_date && Date.parse(B.return_date) + 14 * 864e5 < Date.now(), names = [...new Set(D.map(d => d.place))].length;
    host.innerHTML = `<details class="pd-said pd-guide"${N.length || G?.open ? ' open' : ''}><summary>The guide’s page${G ? G.open && !over ? ', open' : ', closed' : ''}</summary>
<p class="view-sub">The days, the beds and the names, for the one who walks with them. No prices, no contact, not your letter. It opens without signal once the guide has read it with signal, so ask the guide to open it again in the week before the journey. It closes by itself two weeks after they fly home.</p>
${N.length ? `<h3>What the guide wrote</h3><ul class="pd-owes">${N.map(n => `<li><span><strong>Day ${n.day}.</strong> ${esc(n.body)}</span><small>${when(n.updated_at)}</small></li>`).join('')}</ul>` : ''}
<div class="field-mb"><label class="lbl" for="gdNote">What the guide should know. Only what the travellers agreed to share</label><textarea class="in log-in" id="gdNote" rows="4" maxlength="4000" placeholder="Who walks slowly, what somebody does not eat, a birthday on day 5">${esc(G?.note || '')}</textarea></div>
<details class="pd-more"><summary>Words for the guide, day by day</summary><p class="view-sub">In English. Where you leave it empty, the guide reads what the travellers read${B.lang === 'es' ? ', in Spanish' : ''}.</p>${D.map((d, i) => `<div class="field-mb"><label class="lbl" for="gd${i}">Day ${i + 1}, ${esc(P[d.place]?.en || d.place)}. ${esc(d.title)}</label><textarea class="in log-in" id="gd${i}" data-gd="${i}" rows="2" maxlength="1500">${esc(G?.days?.[i] || '')}</textarea></div>`).join('')}</details>
<div class="log-row"><button class="act" data-gp="look">See it as the guide will</button><button class="act" data-gp="save">Save</button><button class="act go" data-gp="${G?.open ? 'shut' : 'open'}">${G?.open ? 'Close it' : 'Open it'}</button></div>
${G?.open ? `<div class="log-row"><input class="log-in" value="${esc(at())}" readonly aria-label="Link for the guide"><button class="act" data-gp="copy">Copy link</button><button class="act no" data-gp="new">Make a new link</button></div>` : ''}</details>`;
  }
  const typed = () => ({ note: $('gdNote').value.trim(), days: D.map((_, i) => $('gd' + i).value.trim()) });
  async function put(v, said) {
    if (!G) { const { data, error } = await sb.from('guide_pages').insert({ booking_id: B.id, ...v }).select('*'); if (error || !data?.length) { toast('Not saved: ' + (error?.message || 'no permission')); return false; } G = data[0]; }
    else { if (!await write(sb.from('guide_pages').update({ ...v, updated_at: new Date().toISOString() }).eq('booking_id', B.id))) return false; Object.assign(G, v); }
    toast(said); paint(); return true;
  }
  const seen = () => { const t = typed(), p = host.plan; return { title: B.journey_title, name: B.traveller_name, party: B.party_note, lang: B.lang, from: B.depart_date, until: B.return_date, guide: p.guide, who_answers: p.who_answers, note: t.note, people: (p.people || []).map(h => ({ name: h.name, from: h.from, to: h.to })), days: D.map((d, i) => ({ place: d.place, title: d.title, words: d.words, sleep: d.sleep, meals: d.meals, fly: !!d.fly, home: !!d.home, yours: t.days[i] })), notes: {} }; };
  async function click(e) {
    const t = e.target.closest('[data-gp]'); if (!t) return; e.stopPropagation(); const v = typed();
    switch (t.dataset.gp) {
      case 'look': try { localStorage.setItem('enkiama.look.guide', JSON.stringify(seen())); } catch (_) { return toast('This browser does not allow the preview'); } return void window.open('guide.html#look', 'enkiama-look');
      case 'save': return put(v, 'Saved');
      case 'open': if (await put({ ...v, open: true }, 'Open. Now give the guide the link.')) audit('guide page opened', 'bookings', B.id); return;
      case 'shut': if (confirm('Close the guide’s page? The link stops working, and the page leaves the guide’s phone the next time it has signal.') && await put({ ...v, open: false }, 'Closed')) audit('guide page closed', 'bookings', B.id); return;
      case 'copy': try { await navigator.clipboard.writeText(at()); toast('Link copied'); } catch (_) { toast('Select the link and copy it by hand'); } return;
      case 'new': if (confirm('Make a new link? The old one stops working at once.') && await put({ ...v, token: crypto.randomUUID().replace(/-/g, '') }, 'A new link')) audit('guide link changed', 'bookings', B.id);
    }
  }
  return { show(el, b, plan) { el.plan = plan; el.addEventListener('click', click); return show(el, b, plan).catch(() => { el.innerHTML = ''; }); } };
}
