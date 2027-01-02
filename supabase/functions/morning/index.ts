// Enkiama: one short email in the morning, only when the desk has something for you.
// The rules are the desk's own (desk.js is made from assets/js by scripts/build_morning.mjs), so the two never disagree.
// Called by the clock in the database (015_the_morning_email.sql). It only reads, sends one email to the founder, and writes down that it did.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { gather, toDo, remember } from "./desk.js";

const RESEND_KEY = Deno.env.get("RESEND_API_KEY");
const TO   = Deno.env.get("NOTIFY_TO")   ?? "barakaaloyce750@gmail.com";
const FROM = Deno.env.get("NOTIFY_FROM") ?? "Enkiama <onboarding@resend.dev>";
const DB = Deno.env.get("SUPABASE_URL"), DB_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const HEAD = { apikey: DB_KEY!, Authorization: `Bearer ${DB_KEY}`, "Content-Type": "application/json" };

type Row = Record<string, any>;
const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const line = (s: unknown) => String(s ?? "").replace(/[\r\n]+/g, " ").slice(0, 80);
async function rows(t: string, q = ""): Promise<Row[]> {
  const r = await fetch(`${DB}/rest/v1/${t}?select=*${q}`, { headers: HEAD });
  if (!r.ok) throw new Error(`${t}: ${r.status}`);
  return await r.json();
}
// a short mark for each thing, so that the record never holds a name or an address
async function mark(x: Row): Promise<string> {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode((x.key ?? [x.kind, x.set[1], x.kind === "person" ? "" : x.why].join("|")) + (x.late ? " late" : "")));
  return [...new Uint8Array(h)].slice(0, 6).map((b) => b.toString(16).padStart(2, "0")).join("");
}
const NUM = ["", "One thing needs", "Two things need", "Three things need", "Four things need", "Five things need", "Six things need", "Seven things need", "Eight things need", "Nine things need"];

export function letter(L: Row[], now: Date) {
  const day = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Madrid" });
  const why = (x: Row) => x.kind !== "person" ? x.why : x.why.startsWith("Waiting") ? x.why + " for your answer" : "Waits for your answer";
  const say = (x: Row) => why(x)[0].toUpperCase() + why(x).slice(1) + ".", lede = (NUM[L.length] || L.length + " things need") + " you";
  const subject = L.length === 1 ? `${line(L[0].who)}: ${line(why(L[0])[0].toLowerCase() + why(L[0]).slice(1))}` : `${lede} today`, url = "https://enkiama.com/admin.html";
  const few = L.slice(0, 8), more = L.length - few.length;
  const html = `<!doctype html><html lang="en"><body style="margin:0;background:#f4eddf"><div style="max-width:560px;margin:0 auto;padding:40px 24px;font:17px/1.5 Helvetica,Arial,sans-serif;color:#0f1712"><h1 style="margin:0;font:400 32px/1.2 Georgia,serif">${esc(day)}</h1><p style="margin:6px 0 26px;color:#3a4038">${lede}.</p>${few.map((x) => `<div style="padding:16px 0;border-top:1px solid #cfc5b0"><p style="margin:0;font:400 22px/1.25 Georgia,serif">${esc(x.who)}</p><p style="margin:3px 0 0;color:${x.late ? "#a5502d" : "#3a4038"}">${esc(say(x))}</p></div>`).join("")}${more > 0 ? `<p style="margin:0;padding:16px 0;border-top:1px solid #cfc5b0;color:#3a4038">And ${more} more at the desk.</p>` : ""}<p style="margin:22px 0 0"><a href="${url}" style="display:inline-block;padding:13px 22px;background:#1c3325;color:#fbf3e2;text-decoration:none">Open the desk</a></p><p style="margin:30px 0 0;font-size:15px;color:#565b50">This comes only when something is new, or while somebody waits for your answer. On Mondays it also repeats what is still open.</p></div></body></html>`;
  const text = `${day}\n${lede}.\n\n${few.map((x) => `${x.who}\n${say(x)}`).join("\n\n")}${more > 0 ? `\n\nAnd ${more} more at the desk.` : ""}\n\n${url}`;
  return { subject, html, text };
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return reply({ error: "method not allowed" }, 405);
  try {
    const [secret] = await rows("app_config", "&key=eq.notify_secret");
    if (!secret?.value || req.headers.get("x-enkiama-secret") !== secret.value) return reply({ error: "unauthorised" }, 401);
    const ask = await req.json().catch(() => ({})) as Row, now = new Date();
    // the clock rings at five and at six UTC; one of the two is seven in Spain, in summer and in winter
    const hour = +now.toLocaleString("en-GB", { hour: "2-digit", hour12: false, timeZone: "Europe/Madrid" });
    if (!ask.now && hour !== 7) return reply({ ok: true, sent: false, why: "not seven yet" });
    if (!RESEND_KEY) return reply({ ok: false, why: "no post office" }, 500);

    const old = "&order=created_at.desc&limit=1000";
    const [ENQ, COM, INT, MSG, BOOK, PROP, REPL, LET, MEMO, BEFORE] = await Promise.all([
      rows("enquiries"), rows("companions"), rows("journey_interest"), rows("messages", "&order=created_at.asc"), rows("bookings"), rows("proposals", "&order=version.desc"), rows("proposal_replies"), rows("letters"),
      rows("admin_audit", "&action=like.remembered*" + old), rows("admin_audit", "&action=eq.morning&order=created_at.desc&limit=1")]);
    const people = gather({ ENQ, COM, INT, MSG, BOOK, PROP });
    const none = new Proxy({}, { get: () => () => "" });   // the messages themselves are written at the desk, never here
    const L: Row[] = remember({ todo: toDo({ people, BOOK, PROP, REPL, LET }), people, BOOK, PROP, REPL, MEMO, WORDS: none });
    if (!L.length) return reply({ ok: true, sent: false, why: "nothing" });

    const last = BEFORE[0], known = new Set(String(last?.detail ?? "").split(" ")), marks = await Promise.all(L.map(mark));
    if (!ask.now && last && now.getTime() - Date.parse(last.created_at) < 20 * 36e5) return reply({ ok: true, sent: false, why: "already today" });
    const waits = L.some((x) => x.kind === "person" || x.kind === "reply"), fresh = marks.some((m) => !known.has(m)), monday = now.getUTCDay() === 1;
    if (!ask.now && !waits && !fresh && !monday) return reply({ ok: true, sent: false, why: "nothing new" });

    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${RESEND_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: FROM, to: [TO], ...letter(L, now) }) });
    if (!r.ok) { console.error("morning: not sent", r.status, (await r.text()).slice(0, 200)); return reply({ ok: false, status: r.status }, 502); }
    const w = await fetch(`${DB}/rest/v1/admin_audit`, { method: "POST", headers: HEAD, body: JSON.stringify({ actor: "the clock", action: "morning", detail: marks.join(" ") }) });
    if (!w.ok) console.error("morning: sent, not written down", w.status);
    return reply({ ok: true, sent: true, things: L.length });
  } catch (e) { console.error("morning:", e instanceof Error ? e.message : e); return reply({ ok: false }, 500); }
});
