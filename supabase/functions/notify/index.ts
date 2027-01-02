// Enkiama: an email to the founder whenever something arrives.
// Called by a database trigger; the shared secret keeps everybody else out.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const RESEND_KEY = Deno.env.get("RESEND_API_KEY");
const TO         = Deno.env.get("NOTIFY_TO")   ?? "barakaaloyce750@gmail.com";
const FROM       = Deno.env.get("NOTIFY_FROM") ?? "Enkiama <onboarding@resend.dev>";
const SECRET     = Deno.env.get("NOTIFY_SECRET");

const TRAVELLERS = "Enkiama Expeditions <letters@enkiama.com>"; // works once enkiama.com is verified in Resend; until then Resend refuses and nothing is sent
const DB = Deno.env.get("SUPABASE_URL"), DB_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const EMAIL = /^[^\s@<>,"]+@[^\s@<>,"]+\.[^\s@<>,"]+$/;

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const WHAT: Record<string, string> = {
  enquiry: "wrote to Enkiama",
  companion: "would like company",
  journey_interest: "asks to join a journey",
  letter: "sent a letter to publish",
  proposal_replies: "answered your plan",
};

const send = (mail: Record<string, unknown>) =>
  fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(mail),
  });

// how many letters arrived in the last day, in total or from one address
async function lately(contact?: string): Promise<number> {
  const since = encodeURIComponent(new Date(Date.now() - 864e5).toISOString());
  let n = 0;
  for (const t of ["enquiries", "companions", "journey_interest"]) {
    const r = await fetch(`${DB}/rest/v1/${t}?select=id&limit=100&created_at=gte.${since}${contact ? `&contact=eq.${encodeURIComponent(contact)}` : ""}`,
      { headers: { apikey: DB_KEY!, Authorization: `Bearer ${DB_KEY}` } });
    if (!r.ok) return Infinity;
    n += (await r.json()).length;
  }
  return n;
}

// the letter a private page belongs to
async function owner(room: string): Promise<{ name: string; contact: string; words: string } | null> {
  if (!/^[a-f0-9]{32}$/.test(room)) return null;
  for (const [t, w] of [["enquiries", "message"], ["companions", "journey"], ["journey_interest", "words"]]) {
    const r = await fetch(`${DB}/rest/v1/${t}?select=name,contact,${w}&room=eq.${room}&limit=1`, { headers: { apikey: DB_KEY!, Authorization: `Bearer ${DB_KEY}` } });
    const [o] = r.ok ? await r.json() : [];
    if (o) return { name: o.name ?? "", contact: o.contact ?? "", words: o[w] ?? "" };
  }
  const [b] = await journeys(`token=eq.${room}`);
  return b ? { name: b.traveller_name ?? "", contact: b.contact ?? "", words: "" } : null;
}
// a journey whose page is open to its travellers
async function journeys(which: string): Promise<{ token: string; lang: string; traveller_name: string; contact: string }[]> {
  const r = await fetch(`${DB}/rest/v1/bookings?select=token,lang,traveller_name,contact,proposals!inner(state)&proposals.state=in.(sent,accepted)&status=neq.archived&${which}&order=created_at.desc&limit=1`, { headers: { apikey: DB_KEY!, Authorization: `Bearer ${DB_KEY}` } });
  return r.ok ? await r.json() : [];
}
// one link for one person: once their journey has a page, the conversation is there
async function place(room: string, words: string): Promise<{ es: boolean; url: string }> {
  let [b] = await journeys(`token=eq.${room}`);
  if (!b) {
    const r = await fetch(`${DB}/rest/v1/enquiries?select=id&room=eq.${room}&limit=1`, { headers: { apikey: DB_KEY!, Authorization: `Bearer ${DB_KEY}` } });
    const [e] = r.ok ? await r.json() : [];
    if (e) [b] = await journeys(`enquiry_id=eq.${e.id}`);
  }
  if (b) return { es: b.lang === "es", url: `https://enkiama.com/journey?k=${b.token}` };
  const es = spanish(words);
  return { es, url: page(room, es) };
}
const spanish = (words: string) =>
  (words.match(/\b(el|la|los|las|que|para|con|una|somos|queremos|hola|viaje|en|y)\b/gi) ?? []).length >
  (words.match(/\b(the|we|and|to|with|for|our|are|is|would|hello|trip|in|of)\b/gi) ?? []).length;
const page = (room: string, es: boolean) => `https://enkiama.com/${es ? "es/" : ""}messages#k=${room}`;
const paper = (es: boolean, p: string[], link?: [string, string]) =>
  `<!doctype html><html lang="${es ? "es" : "en"}"><body style="margin:0;background:#f4eddf"><div style="max-width:560px;margin:0 auto;padding:44px 24px;font:18px/1.6 Georgia,serif;color:#0f1712">${p.map((x) => `<p style="margin:0 0 18px">${x}</p>`).join("")}${link ? `<p style="margin:26px 0"><a href="${link[1]}" style="display:inline-block;padding:13px 22px;background:#1c3325;color:#fbf3e2;text-decoration:none">${link[0]}</a></p>` : ""}<p style="margin:30px 0 0">Enkiama Expeditions<br><a href="https://enkiama.com" style="color:#1c3325">enkiama.com</a></p></div></body></html>`;

// You answered at the desk: the traveller is told that it is there. The words themselves stay on the private page.
async function answered(room: string) {
  const o = await owner(room);
  if (!o || !EMAIL.test(o.contact)) return { ok: false, reason: "no address" };
  const { es, url } = await place(room, o.words), p = es
    ? ["Karibu.", "Enkiama te ha contestado. La respuesta está en tu página privada.", "Guarda este enlace para ti: quien lo tenga puede leer la conversación."]
    : ["Karibu.", "Enkiama has answered you. The answer is on your private page.", "Keep this link for yourself: anyone who has it can read the conversation."];
  const res = await send({ from: TRAVELLERS, to: [o.contact], reply_to: TO, subject: es ? "Tienes una respuesta de Enkiama" : "You have an answer from Enkiama", text: p.join("\n\n") + "\n\n" + url + "\n\nEnkiama Expeditions", html: paper(es, p, [es ? "Abrir tu página" : "Open your page", url]) });
  return { ok: res.ok, sent: res.ok, status: res.status, detail: res.ok ? undefined : (await res.text()).slice(0, 200) };
}

// Before anybody is alerted, the owner of the address says whether the letter is theirs.
// The email never repeats what was typed, so nobody can use the form to send their own words to a stranger.
async function ask(contact: string, words: string, key: string): Promise<"asked" | "waits" | "failed"> {
  if (!EMAIL.test(contact)) return "failed";
  const all = await lately();
  if (await lately(contact) > 3 || all > 60) {
    if (all === 61) await send({ from: FROM, to: [TO], subject: "Many letters today: please look at the desk", text: "More than sixty letters arrived in one day. The new ones wait at the desk under Not confirmed.\n\nhttps://enkiama.com/admin.html" });
    return "waits";
  }
  const es = spanish(words), url = `https://enkiama.com/${es ? "es/" : ""}confirm#k=${key}`;
  const t = es
    ? { s: "Confirma tu carta a Enkiama", b: "Ver y confirmar la carta", p: ["Karibu.", "Hemos recibido una carta para Enkiama Expeditions con este correo. Si es tuya, confírmala: entonces la leemos, y te contesta una persona, casi siempre en un día.", "Si no la has escrito tú, no tienes que hacer nada."] }
    : { s: "Confirm your letter to Enkiama", b: "See and confirm the letter", p: ["Karibu.", "We have received a letter to Enkiama Expeditions with this email address. If it is yours, please confirm it: then we read it, and a person answers you, usually within a day.", "If you did not write it, there is nothing you need to do."] };
  const res = await send({ from: TRAVELLERS, to: [contact], reply_to: TO, subject: t.s, text: t.p.join("\n\n") + "\n\n" + url + "\n\nEnkiama Expeditions", html: paper(es, t.p, [t.b, url]) });
  if (!res.ok) { console.error("ask: not sent", res.status, await res.text()); return "failed"; }
  return "asked";
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return reply({ error: "method not allowed" }, 405);
  if (SECRET && req.headers.get("x-enkiama-secret") !== SECRET) return reply({ error: "unauthorised" }, 401);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return reply({ error: "bad json" }, 400); }
  const kind = String(body.kind ?? "enquiry");
  const row = (body.row ?? {}) as Record<string, unknown>;

  if (kind === "messages") {
    if (!RESEND_KEY) return reply({ ok: true, sent: false, reason: "RESEND_API_KEY not configured" });
    const room = String(row.room ?? "");
    if (row.author === "enkiama") { const out = await answered(room); return reply(out, out.ok ? 200 : 502); }
    const o = await owner(room), who = (o?.name || o?.contact || "Someone").replace(/[\r\n]+/g, " ").slice(0, 80);
    const res = await send({ from: FROM, to: [TO], subject: `${who} wrote on their Enkiama page`, html: `<!doctype html><html><body style="margin:0;background:#f4eddf"><div style="max-width:560px;margin:0 auto;padding:32px 24px;font:17px/1.55 Helvetica,Arial,sans-serif;color:#0f1712"><h1 style="margin:0 0 22px;font:400 26px/1.25 Georgia,serif">${esc(who)} wrote to you</h1><p style="margin:0 0 16px;white-space:pre-wrap">${esc(row.body)}</p><p style="margin:26px 0 0"><a href="https://enkiama.com/admin.html" style="display:inline-block;padding:13px 22px;background:#1c3325;color:#fbf3e2;text-decoration:none">Answer from the desk</a></p></div></body></html>` });
    return reply({ ok: res.ok, sent: res.ok }, res.ok ? 200 : 502);
  }

  const contact = String(row.contact ?? "").trim();
  const words = row.message ?? row.words ?? row.journey ?? row.letter ?? "";
  const unconfirmed = typeof row.confirm_key === "string" && !row.confirmed_at;
  let unreached = false;
  if (unconfirmed && RESEND_KEY) {
    let out = "failed";
    try { out = await ask(contact, String(words), String(row.confirm_key)); } catch (e) { console.error("ask: exception", e); }
    if (out !== "failed") return reply({ ok: true, sent: out === "asked", state: out });
    unreached = true; // our email could not leave: a real letter must not be lost, so the desk hears of it now
  }

  const who = String(row.name ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, 80) || "Someone";
  const did = kind === "proposal_replies" ? (row.kind === "yes" ? "said yes to your plan" : "asks for a change in your plan") : WHAT[kind] ?? "sent something";
  const subject = `${who} ${did}`;
  const p = (html: string) => `<p style="margin:0 0 16px;white-space:pre-wrap">${html}</p>`;
  const parts = [
    unreached && p("<strong>Not confirmed.</strong> We could not send the confirmation email to this address."),
    row.confirmed_by === "guest" && p("They confirmed this email address."),
    contact && p(`<strong>${esc(contact)}</strong>${row.phone ? `<br>${esc(row.phone)}` : ""}${row.answer_by ? `<br>Answer by: ${esc(({ email: "email", whatsapp: "WhatsApp", message: "Enkiama messages, from the desk" } as Record<string, string>)[String(row.answer_by)] ?? "email")}` : ""}`),
    words && p(esc(words)),
    row.composed_journey && p(esc(row.composed_journey)),
    kind === "letter" && p(`May we publish it: ${row.consent_to_publish ? "yes" : "no"}`),
  ].filter(Boolean).join("");
  const html = `<!doctype html><html><body style="margin:0;background:#f4eddf"><div style="max-width:560px;margin:0 auto;padding:32px 24px;font:17px/1.55 Helvetica,Arial,sans-serif;color:#0f1712">
<h1 style="margin:0 0 22px;font:400 26px/1.25 Georgia,serif">${esc(subject)}</h1>${parts}
<p style="margin:26px 0 0"><a href="https://enkiama.com/admin.html" style="display:inline-block;padding:13px 22px;background:#1c3325;color:#fbf3e2;text-decoration:none">Open the desk</a></p></div></body></html>`;

  if (!RESEND_KEY) {
    console.log("notify: no RESEND_API_KEY set; nothing sent", { kind });
    return reply({ ok: true, sent: false, reason: "RESEND_API_KEY not configured" });
  }
  try {
    const res = await send({ from: FROM, to: [TO], subject, html, reply_to: EMAIL.test(contact) ? contact : undefined });
    if (!res.ok) {
      const out = await res.text();
      console.error("notify: resend error", res.status, out);
      return reply({ ok: false, status: res.status }, 502);
    }
    return reply({ ok: true, sent: true });
  } catch (e) {
    console.error("notify: exception", e);
    return reply({ ok: false }, 500);
  }
});
