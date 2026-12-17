// Anonym sidetæller (17. dec. 2026): hvilke sider bruges? Svaret skal bruges til at rydde op i menuen.
//   POST /api/tael   JSON { side }             -> lægger 1 til dagens tal for siden
//   GET  /api/tael   header x-admin-kode       -> alle dage: { "ÅÅÅÅ-MM-DD": { side: antal } }
// Gemmer KUN sidens navn og datoen. Ingen IP-adresse, ingen cookies, intet om hvem der kigger.
// Bruger samme KV-lager som pressetribunen (PRESSE_KV), med nøgler "tael:ÅÅÅÅ-MM-DD".
// Cloudflares gratis KV giver 1.000 skrivninger om dagen, delt med indsendelser. Tælleren stopper derfor ved LOFT om dagen,
// så pressetribunen altid har plads. Tallene er omtrentlige: to besøg på samme sekund kan overskrive hinanden.

const LOFT = 600;
const SIDER = ["forside", "stilling", "puljekampe", "regnbue", "hold", "ranglister", "presse", "nyheder", "kamp", "traening",
  "regler", "kampdag", "skadestue", "indsend", "power", "ugens", "sidensidst", "print", "kampkladde"];
const ROBOT = /bot|crawl|spider|slurp|preview|fetch|curl|wget|python|headless|lighthouse/i;

const svar = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});
const ens = (a, b) => !!a && !!b && String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
const idag = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Copenhagen" }); // ÅÅÅÅ-MM-DD

async function tæl(env, request) {
  if (ROBOT.test(request.headers.get("user-agent") || "")) return new Response(null, { status: 204 });
  let d = {};
  try { d = JSON.parse(await request.text()); } catch {}
  const side = SIDER.includes(d.side) ? d.side : "";
  if (!side) return new Response(null, { status: 204 });
  const nøgle = "tael:" + idag();
  const tal = (await env.PRESSE_KV.get(nøgle, "json")) || {};
  const ialt = Object.values(tal).reduce((s, n) => s + n, 0);
  if (ialt >= LOFT) return new Response(null, { status: 204 });
  tal[side] = (tal[side] || 0) + 1;
  // Dagstallene slettes af sig selv efter et år.
  await env.PRESSE_KV.put(nøgle, JSON.stringify(tal), { expirationTtl: 366 * 86400 });
  return new Response(null, { status: 204 });
}

async function oversigt(env, request) {
  if (!ens(request.headers.get("x-admin-kode"), env.ADMIN_KODE)) return svar({ fejl: "Forkert redaktør-kode." }, 403);
  const ud = {};
  let cursor;
  do {
    const l = await env.PRESSE_KV.list({ prefix: "tael:", cursor });
    for (const k of l.keys) ud[k.name.slice(5)] = (await env.PRESSE_KV.get(k.name, "json")) || {};
    cursor = l.list_complete ? undefined : l.cursor;
  } while (cursor);
  return svar(ud);
}

export async function onRequest({ request, env }) {
  if (!env.PRESSE_KV || !env.ADMIN_KODE) return request.method === "GET" ? svar({ fejl: "Tælleren er ikke sat op." }, 503) : new Response(null, { status: 204 });
  if (request.method === "POST") return tæl(env, request);
  if (request.method === "GET") return oversigt(env, request);
  return svar({ fejl: "Ukendt adresse." }, 404);
}
