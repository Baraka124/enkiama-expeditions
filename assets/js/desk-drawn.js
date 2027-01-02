/* A journey somebody drew on the site, read back from the link in their letter: the same engine, so the same days they saw. */
const NAME = { kilimanjaro: 'moshi' };   /* the engine's first stop is the coffee country under the mountain, not the climb */
const ES = { short: 'Una semana', mid: 'Diez días', long: 'Dos semanas', m: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'] };
export function drawn(text) {
  const T = window.EnkiamaTrip, hit = /(\/es)?\/your-journey(?:\.html)?#(1[0-3][0-2][0-9a-c][0-2][0-2][0-3](?:~[^\s]*)?)/.exec(text || ''); if (!T || !hit) return null;
  const a = T.decode(hit[2]); if (!a) return null;
  /* "perhaps the sea": the places written beside the link say whether they kept it */
  const list = /Journey they drew: ([^\n]+)/.exec(text), sea = !list || /Stone Town|Zanz/i.test(list[1]), t = T.build(a, { ocean: sea }), es = !!hit[1];
  const asked = /They also asked about: ([^\n]+)/.exec(text);
  return { stops: t.stops.map(s => [NAME[s.key] || s.key, s.nights]), title: es ? ES[a.time] + (a.month ? ' en ' + ES.m[a.month - 1] : ' en Tanzania') : t.subtitle, lang: es ? 'es' : 'en', month: a.month, days: t.days, asked: asked ? asked[1] : '', link: 'your-journey.html#' + hit[2] };
}
