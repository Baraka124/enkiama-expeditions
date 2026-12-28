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
    const r = await fetch(`${DB}/rest/v1/${t}?select=id&limit=60&created_at=gte.${since}${contact ? `&contact=eq.${encodeURIComponent(contact)}` : ""}`,
      { headers: { apikey: DB_KEY!, Authorization: `Bearer ${DB_KEY}` } });
    if (!r.ok) return Infinity;
    n += (await r.json()).length;
  }
  return n;
}

// A short word to the traveller. It never repeats what was typed, so nobody can use the form to send their own words to a stranger.
async function thank(contact: string, words: string): Promise<string> {
  if (!EMAIL.test(contact)) return "no email address";
  if (await lately(contact) > 1 || await lately() > 40) return "already written to, or too many today";
  const es = (words.match(/\b(el|la|los|las|que|para|con|una|somos|queremos|hola|viaje|en|y)\b/gi) ?? []).length >
    (words.match(/\b(the|we|and|to|with|for|our|are|is|would|hello|trip|in|of)\b/gi) ?? []).length;
  const t = es
    ? { s: "Tu carta ha llegado", p: ["Karibu.", "Tu carta ha llegado. Las leemos todas, y te contestará una persona, casi siempre en un día.", "No tienes que hacer nada más. Si has olvidado algo, responde a este correo.", "Si no nos has escrito tú, no hagas caso de este mensaje."] }
    : { s: "Your letter has arrived", p: ["Karibu.", "Your letter has arrived. We read every one, and a person will answer you, usually within a day.", "There is nothing else to do. If you forgot something, reply to this email.", "If you did not write to us, you can ignore this message."] };
  const res = await send({
    from: TRAVELLERS, to: [contact], reply_to: TO, subject: t.s, text: t.p.join("\n\n") + "\n\nEnkiama Expeditions\nhttps://enkiama.com",
    html: `<!doctype html><html lang="${es ? "es" : "en"}"><body style="margin:0;background:#f4eddf"><div style="max-width:560px;margin:0 auto;padding:44px 24px;font:18px/1.6 Georgia,serif;color:#0f1712">${t.p.map((x) => `<p style="margin:0 0 18px">${x}</p>`).join("")}<p style="margin:30px 0 0">Enkiama Expeditions<br><a href="https://enkiama.com" style="color:#1c3325">enkiama.com</a></p></div></body></html>`,
  });
  if (!res.ok) { console.log("thank: not sent", res.status, await res.text()); return "not sent"; }
  return "sent";
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return reply({ error: "method not allowed" }, 405);
  if (SECRET && req.headers.get("x-enkiama-secret") !== SECRET) return reply({ error: "unauthorised" }, 401);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return reply({ error: "bad json" }, 400); }
  const kind = String(body.kind ?? "enquiry");
  const row = (body.row ?? {}) as Record<string, unknown>;

  const who = String(row.name ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, 80) || "Someone";
  const did = kind === "proposal_replies" ? (row.kind === "yes" ? "said yes to your plan" : "asks for a change in your plan") : WHAT[kind] ?? "sent something";
  const subject = `${who} ${did}`;
  const contact = String(row.contact ?? "").trim();
  const words = row.message ?? row.words ?? row.journey ?? row.letter ?? "";
  const p = (html: string) => `<p style="margin:0 0 16px;white-space:pre-wrap">${html}</p>`;
  const parts = [
    contact && p(`<strong>${esc(contact)}</strong>${row.phone ? `<br>${esc(row.phone)}` : ""}${row.answer_by ? `<br>Answer by: ${esc(({ email: "email", whatsapp: "WhatsApp", message: "text message" } as Record<string, string>)[String(row.answer_by)] ?? "email")}` : ""}`),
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
    // answered after this reply, so it can never delay or lose the founder's alert
    // deno-lint-ignore no-explicit-any
    if (kind !== "letter" && kind !== "proposal_replies") (globalThis as any).EdgeRuntime.waitUntil(thank(contact, String(words)).then((r) => console.log("thank:", r)).catch((e) => console.error("thank: failed", e)));
    return reply({ ok: true, sent: true });
  } catch (e) {
    console.error("notify: exception", e);
    return reply({ ok: false }, 500);
  }
});
