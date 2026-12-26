// Enkiama: an email to the founder whenever something arrives.
// Called by a database trigger; the shared secret keeps everybody else out.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const RESEND_KEY = Deno.env.get("RESEND_API_KEY");
const TO         = Deno.env.get("NOTIFY_TO")   ?? "barakaaloyce750@gmail.com";
const FROM       = Deno.env.get("NOTIFY_FROM") ?? "Enkiama <onboarding@resend.dev>";
const SECRET     = Deno.env.get("NOTIFY_SECRET");

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const WHAT: Record<string, string> = {
  enquiry: "wrote to Enkiama",
  companion: "would like company",
  journey_interest: "asks to join a journey",
  letter: "sent a letter to publish",
};

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return reply({ error: "method not allowed" }, 405);
  if (SECRET && req.headers.get("x-enkiama-secret") !== SECRET) return reply({ error: "unauthorised" }, 401);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return reply({ error: "bad json" }, 400); }
  const kind = String(body.kind ?? "enquiry");
  const row = (body.row ?? {}) as Record<string, unknown>;

  const who = String(row.name ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, 80) || "Someone";
  const subject = `${who} ${WHAT[kind] ?? "sent something"}`;
  const contact = String(row.contact ?? "").trim();
  const words = row.message ?? row.words ?? row.journey ?? row.letter ?? "";
  const p = (html: string) => `<p style="margin:0 0 16px;white-space:pre-wrap">${html}</p>`;
  const parts = [
    contact && p(`<strong>${esc(contact)}</strong>`),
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
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [TO], subject, html, reply_to: /^[^\s@<>,]+@[^\s@<>,]+\.[^\s@<>,]+$/.test(contact) ? contact : undefined }),
    });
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
