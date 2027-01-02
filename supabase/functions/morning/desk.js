// made by scripts/build_morning.mjs from assets/js/reckon.js, assets/js/desk-people.js, assets/js/desk-today.js, assets/js/desk-remember.js
// f72a3b0e9bce2eb2
var KIND = {
  enquiries: { words: "message", fresh: ["new", "read"], done: "archived", answered: "replied", from: "A letter" },
  companions: { words: "journey", fresh: ["pending"], done: "closed", answered: "reviewing", from: "Looks for company", yes: ["matched", "They found company"] },
  journey_interest: { words: "words", fresh: ["new"], done: "declined", answered: "waiting", from: "Asks to join", yes: ["joined", "They joined"] }
}, real = (d) => !d.confirm_key || !!d.confirmed_at, address = (s) => {
  let c = String(s || "").trim().toLowerCase(), [a, h] = c.split("@");
  return h ? /^(gmail|googlemail)\.com$/.test(h) ? a.split("+")[0].replace(/\./g, "") + "@gmail.com" : c : c.replace(/[^\d+a-z]/g, "");
};
function gather({ ENQ = [], COM = [], INT = [], MSG = [], LOGS = [], BOOK = [], PROP = [], JOU = [] }) {
  let by = /* @__PURE__ */ new Map();
  for (let [t, L] of [["enquiries", ENQ], ["companions", COM], ["journey_interest", INT]]) for (let d of L) {
    let key = real(d) && address(d.contact) ? "c:" + address(d.contact) : "i:" + d.id;
    by.has(key) || by.set(key, { key, letters: [] }), by.get(key).letters.push({ t, d });
  }
  let at2 = (x) => new Date(x).getTime() || 0, shown = (b) => b.status !== "archived" && PROP.some((x) => x.booking_id === b.id && (x.state === "sent" || x.state === "accepted")), roomOf = (b) => ENQ.find((e) => e.id === b.enquiry_id && real(e))?.room || b.token, owned = /* @__PURE__ */ new Set();
  for (let p of by.values()) {
    let ids = p.letters.map((l) => l.d.id), held = p.letters.every((l) => !real(l.d));
    p.plans = BOOK.filter((b) => ids.includes(b.enquiry_id) || !held && b.contact && address(b.contact) === address(p.letters[0].d.contact)), p.plans.forEach((b) => owned.add(b.id));
  }
  for (let b of BOOK) if (!owned.has(b.id)) {
    let key = b.contact && address(b.contact) ? "p:" + address(b.contact) : "b:" + b.id;
    by.has(key) || by.set(key, { key, letters: [], plans: [] }), by.get(key).plans.push(b);
  }
  let out = [...by.values()].map((p) => {
    p.letters.sort((a, b) => at2(b.d.created_at) - at2(a.d.created_at));
    let pick = (k) => p.letters.map((l) => l.d[k]).find(Boolean) || "";
    p.plan = p.plans.find(shown) || p.plans.find((b) => b.status !== "archived") || p.plans[0] || null, Object.assign(p, { name: pick("name") || p.plan?.traveller_name || "", contact: pick("contact") || p.plan?.contact || "", phone: pick("phone"), answer_by: pick("answer_by"), held: p.letters.length > 0 && p.letters.every((l) => !real(l.d)) });
    let ids = p.letters.map((l) => l.d.id), rooms = [...p.letters.map((l) => l.d.room), ...p.plans.map(roomOf)].filter(Boolean);
    p.page = !p.held && p.plan && shown(p.plan), p.room = p.page ? roomOf(p.plan) : p.letters.find((l) => l.d.room)?.d.room || "", p.messages = MSG.filter((m) => rooms.includes(m.room)), p.unread = p.messages.filter((m) => m.author === "guest" && !m.seen_at);
    let sent = p.plans.length && PROP.filter((x) => p.plans.some((b) => b.id === x.booking_id) && x.sent_at).map((x) => at2(x.sent_at)).sort((a, b) => b - a)[0] || 0, open = p.letters.filter((l) => KIND[l.t].fresh.includes(l.d.status) && !(sent && at2(l.d.created_at) < sent));
    return p.waits = [...open.map((l) => at2(l.d.created_at)), ...p.unread.map((m) => at2(m.created_at))].sort((a, b) => a - b)[0] || 0, p.away = !p.unread.length && (p.letters.length ? p.letters.every((l) => l.d.status === KIND[l.t].done) && !p.plans.some((b) => shown(b) && b.status !== "complete") : p.plans.every((b) => b.status === "archived" || b.status === "complete")), p.state = p.away ? "away" : p.held ? "held" : p.waits ? "answer" : "talking", p.said = [
      ...p.letters.map((l) => ({ at: at2(l.d.created_at), who: "guest", text: l.d[KIND[l.t].words] || "", head: l.t === "journey_interest" ? "Asks to join " + (JOU.find((j) => j.id === l.d.journey_id)?.name || { summer: "the summer journey", climb: "a climb", group: "a small group" }[l.d.program] || "a shared journey") : KIND[l.t].from, extra: l.d.composed_journey })),
      ...p.letters.length ? [] : p.plans.map((b) => ({ at: at2(b.created_at), who: "log", text: b.journey_title || "A journey", head: "you began their plan" })),
      ...p.messages.map((m) => ({ at: at2(m.created_at), who: m.author, text: m.body, fresh: m.author === "guest" && !m.seen_at, seen: m.seen_at })),
      ...LOGS.filter((g) => ids.includes(g.subject_id)).map((g) => ({ at: at2(g.created_at), who: "log", text: g.gist || "", head: g.kind, id: g.id }))
    ].sort((a, b) => a.at - b.at), p.last = [...p.said].reverse().find((s) => s.who !== "log") || p.said[p.said.length - 1], p;
  }), rank = { answer: 0, talking: 1, held: 2, away: 3 };
  return out.sort((a, b) => rank[a.state] - rank[b.state] || (a.state === "answer" ? a.waits - b.waits : b.last.at - a.last.at));
}

var cents = (n) => Math.round(n * 100) / 100, total = (L, f) => cents(L.reduce((n, x) => n + (+f(x) || 0), 0)), owes = (h) => cents((h.lines || []).reduce((n, l) => n + (+l.amount || 0), 0));
function reckon(b, p) {
  let cur = p?.currency || "EUR", firm = !!p && (p.state !== "draft" || !!b.booked), got = total(b.payments || [], (x) => x.amount), costs = b.costs || [], same = costs.filter((c) => (c.currency || cur) === cur), heads = p?.people?.length ? p.people.map((h) => ({ who: h.name, sum: owes(h), pay: h.pay })) : p?.price > 0 ? [{ who: b.traveller_name, sum: +p.price, pay: [+p.deposit, cents(p.price - p.deposit)] }] : [], coming = [];
  return firm && heads.forEach((h) => {
    let have = total((b.payments || []).filter((x) => x.who === h.who), (x) => x.amount);
    h.pay.forEach((v, i) => {
      let left = cents(Math.max(0, v - have));
      have = Math.max(0, cents(have - v)), left > 0 && coming.push({ who: h.who, amount: left, step: i, by: i === 0 ? "" : i === 1 ? p.balance_due || "" : b.depart_date || "" });
    });
  }), { cur, firm, price: total(heads, (h) => h.sum), got, coming, to_come: total(coming, (c) => c.amount), paid: total(same.filter((c) => c.paid), (c) => c.amount), owed: total(same.filter((c) => !c.paid), (c) => c.amount), left: cents(total(heads, (h) => h.sum) - total(same, (c) => c.amount)) };
}

var DAY = 864e5, iso = (t) => new Date(t).toISOString().slice(0, 10), noon = (d) => (/* @__PURE__ */ new Date(d + "T12:00:00")).getTime(), long = (d) => new Date(noon(d)).toLocaleDateString("en-GB", { day: "numeric", month: "long" }), euros = (n, c) => new Intl.NumberFormat("en-GB", { style: "currency", currency: c, minimumFractionDigits: 0, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n), planOf = (b, PROP) => {
  let L = PROP.filter((x) => x.booking_id === b.id);
  return L.find((x) => x.state === "accepted" || x.state === "sent") || L.find((x) => x.state === "draft");
}, since = (t, now) => {
  let n = Math.floor((now - t) / DAY);
  return n ? `Waiting ${n} ${n === 1 ? "day" : "days"}` : "Since today";
};
function toDo({ people, BOOK, PROP, REPL, LET, now = Date.now() }) {
  let out = [], today = iso(now), live = BOOK.filter((b) => b.status !== "archived" && b.status !== "complete");
  for (let r of REPL.filter((x) => x.status === "new")) {
    let b = BOOK.find((b2) => PROP.some((p) => p.id === r.proposal_id && p.booking_id === b2.id));
    b && out.push({ kind: "reply", who: r.name || b.traveller_name, why: r.kind === "yes" ? "said yes to your plan" : "asks for a change in the plan", words: r.message, go: "Open the plan", set: ["plan", b.id], w: r.kind === "yes" ? 0 : 1 });
  }
  for (let p of people.filter((p2) => p2.state === "answer")) {
    let late = now - p.waits >= 2 * DAY;
    out.push({ kind: "person", who: p.name || p.contact || "Someone", why: since(p.waits, now), late, words: p.unread[0]?.body || p.last.text, go: "Answer", set: ["answer", p.key], w: 2 - (now - p.waits) / DAY / 1e4 });
  }
  for (let b of live) {
    let p = planOf(b, PROP);
    if (!p) continue;
    let r = reckon(b, p), name = b.traveller_name;
    if (p.state === "accepted" || b.booked) {
      let next = r.coming.filter((c) => !r.coming.some((d) => d.who === c.who && d.step < c.step));
      for (let step of new Set(next.map((c) => c.step))) {
        let C = next.filter((c) => c.step === step), by = C[0].by, first = step === 0, over = by && by < today;
        if (!first && !(by && by <= iso(now + 10 * DAY))) continue;
        let sum = C.reduce((n, c) => n + c.amount, 0), from = C.length > 1 ? `, from ${C.slice(0, -1).map((c) => c.who).join(", ")} and ${C.at(-1).who}` : "";
        out.push({ kind: "money", id: b.id, step, from: C.map((c) => c.who), who: C.length > 1 ? name : C[0].who, why: `${euros(sum, r.cur)} ${first ? "to confirm the journey" : over ? "should have arrived on " + long(by) : "arrives by " + long(by)}${from}`, late: !!over, go: "Open Money", set: ["goto", "money"], w: over ? 3 : 5 });
      }
    }
    p.state === "sent" && !b.booked && p.valid_until && p.valid_until <= iso(now + 4 * DAY) && !out.some((o) => o.set[1] === b.id) && out.push({ kind: "plan", id: b.id, who: name, why: p.valid_until < today ? `The date of their plan passed on ${long(p.valid_until)}` : `Their plan is held until ${long(p.valid_until)}, and they have not answered`, late: p.valid_until < today, go: "Open the plan", set: ["plan", b.id], w: 4 });
  }
  for (let b of live) for (let c of (b.costs || []).filter((c2) => !c2.paid && c2.by && c2.by <= iso(now + 5 * DAY))) out.push({ kind: "pay", who: c.who, why: `To pay ${euros(+c.amount, c.currency || planOf(b, PROP)?.currency || "EUR")} ${c.by < today ? "since" : "by"} ${long(c.by)}, ${c.what}`, late: c.by < today, go: "Open Money", set: ["goto", "money"], w: c.by < today ? 3.5 : 5.5 });
  for (let l of LET.filter((l2) => l2.status === "private" && l2.consent_to_publish)) out.push({ kind: "letter", who: l.name || "A traveller", why: "lets you publish this letter", words: l.letter, go: "Read it", set: ["goto", "letters"], w: 6 });
  return out.sort((a, b) => a.w - b.w);
}

var DAY2 = 864e5, iso2 = (t) => new Date(t).toISOString().slice(0, 10), noon2 = (d) => (/* @__PURE__ */ new Date(d + "T12:00:00")).getTime(), at = (x) => new Date(x).getTime() || 0;
var ago = (n) => `${n} ${n === 1 ? "day" : "days"}`, sure = (b, p) => !!p && (b.booked || p.state === "accepted"), spanish = (s) => (s.match(/\b(el|la|los|las|que|para|con|una|somos|queremos|hola|viaje|en|y)\b/gi) || []).length > (s.match(/\b(the|we|and|to|with|for|our|are|is|would|hello|trip|in|of)\b/gi) || []).length;
var ACTION = "remembered ";
function remember({ todo, people, BOOK, PROP, REPL = [], MEMO = [], now = Date.now(), prepare = () => "", link = () => "", WORDS }) {
  let today = iso2(now), out = [], done = /* @__PURE__ */ new Map();
  for (let m of [...MEMO].sort((a, b) => at(a.created_at) - at(b.created_at))) done.set(m.detail, { what: m.action.slice(ACTION.length), at: at(m.created_at) });
  let rest = (key) => {
    let d = done.get(key);
    if (!d) return !1;
    let days = (now - d.at) / DAY2;
    return d.what === "later" ? days < 3 : key.startsWith("money:") ? days < 5 : !0;
  }, personOf = (b) => people.find((p) => p.plans.some((x) => x.id === b.id)), wrap = (b, p, x) => {
    let open = p && p.state !== "draft" && b.status !== "archived";
    return { ...x, b, contact: b.contact || personOf(b)?.contact || "", page: !!open, es: b.lang === "es" };
  }, sumsOf = (C, cur, p, es) => {
    let say = (n) => es ? new Intl.NumberFormat("es-ES", { style: "currency", currency: cur, useGrouping: "always", minimumFractionDigits: n % 1 ? 2 : 0 }).format(n) : euros(n, cur);
    return p.prices === "hidden" ? "" : C.length === 1 ? say(C[0].amount) : C.map((c) => `${c.who}, ${say(c.amount)}`).join("; ");
  };
  for (let x of todo) {
    if (x.kind !== "money" && x.kind !== "plan") {
      out.push(x);
      continue;
    }
    let b = BOOK.find((b2) => b2.id === x.id), p = planOf(b, PROP), es = b.lang === "es", key, body;
    if (x.kind === "money") {
      let r = reckon(b, p), C = r.coming.filter((c) => c.step === x.step && x.from.includes(c.who)), s = sumsOf(C, r.cur, p, es);
      key = `money:${b.id}:${x.step}:${C[0]?.by || ""}`, body = x.step ? WORDS.pay(es, s, C[0].by, x.late) : WORDS.first(es, s);
    } else
      key = `${x.late ? "over" : "soon"}:${p.id}:${p.valid_until}`, body = x.late ? WORDS.over(es) : WORDS.soon(es, p.valid_until);
    rest(key) || out.push(wrap(b, p, { ...x, key, body }));
  }
  let add = (b, p, x) => {
    rest(x.key) || out.push(wrap(b, p, { go: "Open the plan", set: ["plan", b.id], ...x }));
  };
  for (let b of BOOK.filter((b2) => b2.status !== "archived")) {
    let p = planOf(b, PROP);
    if (!p) continue;
    let es = b.lang === "es", who = b.traveller_name, me = personOf(b);
    if (p.state === "sent" && !b.booked && b.status !== "complete" && p.sent_at && (!p.valid_until || p.valid_until > iso2(now + 4 * DAY2))) {
      let last = Math.max(at(p.sent_at), ...(me?.messages || []).map((m) => at(m.created_at)), ...REPL.filter((r) => r.proposal_id === p.id).map((r) => at(r.created_at))), n = Math.floor((now - last) / DAY2);
      n >= 5 && add(b, p, { kind: "quiet", who, why: `Nobody has said anything about their plan for ${ago(n)}`, key: "quiet:" + p.id, body: WORDS.quiet(es), w: 4.2 });
    }
    if (sure(b, p)) {
      if (b.depart_date && b.status !== "complete") {
        let n = Math.round((noon2(b.depart_date) - noon2(today)) / DAY2);
        n <= 30 && n >= 7 && add(b, p, { kind: "month", who, why: `They leave in ${ago(n)}`, key: "month:" + b.id + ":" + b.depart_date, body: WORDS.month(es, n, prepare(b, p)), w: 4.5 });
      }
      if (b.return_date) {
        let n = Math.round((noon2(today) - noon2(b.return_date)) / DAY2);
        n >= 2 && n <= 21 && add(b, p, { kind: "home", who, why: `They have been home for ${ago(n)}`, key: "home:" + b.id + ":" + b.return_date, body: WORDS.home(es), w: 5.2 });
      }
    }
  }
  for (let p of people.filter((p2) => p2.state === "talking" && p2.room && (p2.contact || p2.phone))) {
    let m = p.messages.at(-1);
    if (!m || m.author !== "enkiama" || m.seen_at || now - at(m.created_at) < 4 * DAY2 || now - at(m.created_at) > 30 * DAY2 || rest("unread:" + m.id)) continue;
    let es = p.page ? p.plan.lang === "es" : spanish(p.letters.map((l) => l.d.message || l.d.journey || l.d.words || "").join(" "));
    if (out.push({ kind: "unread", who: p.name || p.contact, why: `Your answer has not been opened for ${ago(Math.floor((now - at(m.created_at)) / DAY2))}`, key: "unread:" + m.id, body: WORDS.unread(es, m.body, p.page ? link(p.plan) : ""), contact: p.answer_by === "whatsapp" && p.phone ? p.phone : p.contact || p.phone, page: !1, es, b: p.page ? p.plan : null, go: "Open the conversation", set: ["answer", p.key], w: 3.8 }), p.page) {
      let q = out.findIndex((o) => o.kind === "quiet" && o.b.id === p.plan.id);
      q >= 0 && out.splice(q, 1);
    }
  }
  return out.sort((a, b) => a.w - b.w);
}
export {
  gather,
  remember,
  toDo
};
