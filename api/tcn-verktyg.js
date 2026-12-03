// Vercel-funktion: delad verktygslista + "hämta verktyg från nätet" för TCN-sidan (buttercup.nu/tcn/, källa
// ~/code/konstruktion/test-med-maskinkod-till-fras/pdf2tcn, PLM-kort #929).
//
// POST JSON { token, gor: 'lista' }                         -> { verktyg: [...], andrad }
// POST JSON { token, gor: 'spara', verktyg: {...}, ersatt? } -> { verktyg, andrad }   (ersatt = gammalt T-nr vid omnumrering)
// POST JSON { token, gor: 'ta_bort', nr }                    -> { verktyg, andrad }
// POST JSON { token, gor: 'hamta', fraga?, url? }            -> { forslag: {falt...}, kallor: {falt: {kalla, url?, citat?}}, kallsidor, leverantor, modell, ms, anrop_idag, tak }
//   AI läser tillverkarens datablad (sidan i url hämtas av servern + webbsökning) och returnerar verktygsfälten med källa per värde.
//   Inget sparas här – sidan visar förslaget och sparar först när människan trycker ✓ Spara.
// Låsta standardverktyg (finns i sidans Cam.STD_VERKTYG) kan inte sparas över eller tas bort: 7001, 8001, 8506.
//
// Lagring: Vercel Blob (BLOB_READ_WRITE_TOKEN), en ny fil per ändring tcn-verktyg/lista-<ms>-<slump>.json (nyaste gäller,
//   de 10 senaste sparas som historik) – undviker CDN-cache på överskrivna filer.
// Miljö: GARDEROB_TOKEN (samma behörighet som garderobens/snickeriets AI), OPENAI_API_KEY, ANTHROPIC_API_KEY (finns den -> Claude),
//   TCN_AI_LEVERANTOR / TCN_AI_MODELL, TCN_AI_DAGTAK (standard 50), KV_REST_API_URL + KV_REST_API_TOKEN (dygnsräknare, annars i minnet).
const crypto = require('crypto');

const LAST = [7001, 8001, 8506];
const API = 'https://vercel.com/api/blob';
const PREFIX = 'tcn-verktyg/';
const TIMEOUT_MS = 55000;
const TYPER = ['plan', 'kula', 'v'];

const eq = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const ren = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n);
const tal = (x, lo, hi) => { const v = typeof x === 'string' ? parseFloat(x.replace(',', '.')) : +x; return Number.isFinite(v) && v >= lo && v <= hi ? Math.round(v * 10000) / 10000 : null; };

// ---------- Blob REST (som api/sticker-studio-board.js) ----------
const btok = () => process.env.BLOB_READ_WRITE_TOKEN || '';
const storeId = () => btok().split('_')[3] || '';
const bh = (extra = {}) => ({ authorization: 'Bearer ' + btok(), 'x-api-version': '13', 'x-vercel-blob-store-id': storeId(), ...extra });
async function blobFel(r) { let m = ''; try { const j = await r.json(); m = (j.error && (j.error.code + ' ' + (j.error.message || ''))) || ''; } catch (e) { m = ''; } return new Error('blob ' + r.status + ' ' + m); }
async function lista() {
  const r = await fetch(API + '?' + new URLSearchParams({ prefix: PREFIX, limit: '1000' }), { headers: bh() });
  if (!r.ok) throw await blobFel(r);
  return ((await r.json()).blobs || []).sort((a, b) => (Date.parse(b.uploadedAt) || 0) - (Date.parse(a.uploadedAt) || 0) || String(b.pathname).localeCompare(String(a.pathname)));
}
async function lasVerktyg() {
  const b = await lista();
  if (!b.length) return { verktyg: [], andrad: null, blobs: b };
  const r = await fetch(b[0].url + '?t=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) throw new Error('kunde inte läsa listan (' + r.status + ')');
  const j = await r.json();
  return { verktyg: Array.isArray(j.verktyg) ? j.verktyg : [], andrad: j.andrad || b[0].uploadedAt, blobs: b };
}
async function skrivVerktyg(verktyg, gamla) {
  const andrad = new Date().toISOString();
  const kropp = JSON.stringify({ verktyg, andrad }, null, 1);
  const p = `${PREFIX}lista-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.json`;
  const r = await fetch(API + '/?' + new URLSearchParams({ pathname: p }), { method: 'PUT', body: kropp,
    headers: bh({ 'x-vercel-blob-access': 'public', 'x-content-type': 'application/json', 'x-add-random-suffix': '1', 'x-cache-control-max-age': '60' }) });
  if (!r.ok) throw await blobFel(r);
  const bort = (gamla || []).slice(9).map(x => x.url);   // behåll 10 versioner (9 gamla + den nya)
  if (bort.length) fetch(API + '/delete', { method: 'POST', headers: bh({ 'content-type': 'application/json' }), body: JSON.stringify({ urls: bort }) }).catch(() => {});
  return { verktyg, andrad };
}

// ---------- validering av ett verktyg ----------
function stada(v) {
  const fel = [];
  const o = {
    nr: tal(v.nr, 1, 99999), namn: ren(v.namn, 80), diam: tal(v.diam, 0.1, 200), typ: TYPER.includes(v.typ) ? v.typ : 'plan',
    vinkel: tal(v.vinkel, 1, 179), skarlangd: tal(v.skarlangd, 0.1, 300), maxdjup: tal(v.maxdjup, 0.1, 400), skar: tal(v.skar, 1, 12),
    rotation: v.rotation === 'vanster' ? 'vanster' : 'hoger', rpm: tal(v.rpm, 500, 40000), rpm_min: tal(v.rpm_min, 500, 40000), rpm_max: tal(v.rpm_max, 500, 40000),
    matning: tal(v.matning, 0.1, 60), nedgang: tal(v.nedgang, 0.05, 30), tillverkare: ren(v.tillverkare, 60), artikel: ren(v.artikel, 60),
    kalla: ren(v.kalla, 300), kallor: null, av: ren(v.av, 40), tid: new Date().toISOString(),
  };
  if (v.kallor && typeof v.kallor === 'object') {
    o.kallor = {};
    for (const [k, x] of Object.entries(v.kallor).slice(0, 30)) if (x && typeof x === 'object') o.kallor[ren(k, 20)] = { kalla: ren(x.kalla, 20), url: /^https?:\/\//.test(x.url || '') ? ren(x.url, 300) : undefined, citat: ren(x.citat, 200) || undefined };
  }
  if (!o.nr || !Number.isInteger(o.nr)) fel.push('T-nummer (heltal)');
  if (!o.diam) fel.push('Ø');
  if (!o.skarlangd) fel.push('skärlängd');
  if (!o.rpm) fel.push('rpm');
  if (!o.matning) fel.push('matning');
  if (!o.nedgang) fel.push('nedgång');
  if (o.typ === 'v' && !o.vinkel) fel.push('vinkel för V-fräs');
  if (o.rpm_min && o.rpm_max && o.rpm_min > o.rpm_max) fel.push('rpm min > max');
  if (o.rpm && o.rpm_max && o.rpm > o.rpm_max) fel.push('rpm över max');
  if (o.rpm && o.rpm_min && o.rpm < o.rpm_min) fel.push('rpm under min');
  if (o.maxdjup && o.skarlangd && o.maxdjup < o.skarlangd * 0.5) fel.push('maxdjup verkar för litet');
  for (const k of Object.keys(o)) if (o[k] === null || o[k] === '' || o[k] === undefined) delete o[k];
  return { o, fel };
}

// ---------- AI: läs datablad ----------
let minne = { dag: '', n: 0 };
const dag = () => new Date().toISOString().slice(0, 10);
async function rakna(oka) {
  const url = process.env.KV_REST_API_URL, tok = process.env.KV_REST_API_TOKEN, nyckel = `tcn-verktyg-ai:${dag()}`;
  if (url && tok) {
    try {
      const h = { Authorization: 'Bearer ' + tok };
      const j = await (await fetch(`${url}/${oka ? 'incr' : 'get'}/${nyckel}`, { headers: h })).json();
      if (oka) await fetch(`${url}/expire/${nyckel}/172800`, { headers: h });
      return [parseInt(j.result || 0, 10), 'kv'];
    } catch (e) { console.error('kv', e); }
  }
  if (minne.dag !== dag()) minne = { dag: dag(), n: 0 };
  if (oka) minne.n++;
  return [minne.n, 'minne'];
}
function leverantor() {
  let lev = (process.env.TCN_AI_LEVERANTOR || '').toLowerCase(), modell = process.env.TCN_AI_MODELL || '';
  if (modell.includes(':')) [lev, modell] = modell.split(':', 2);
  if (!lev) lev = process.env.ANTHROPIC_API_KEY ? 'anthropic' : 'openai';
  if (lev === 'anthropic' && !process.env.ANTHROPIC_API_KEY) lev = 'openai';
  if (lev === 'anthropic' && !/^claude/.test(modell)) modell = 'claude-opus-5-5';
  if (lev === 'openai' && (!modell || /^claude/.test(modell))) modell = process.env.GARDEROB_MODEL || 'gpt-5.5';
  return { lev, modell };
}
async function sidtext(url, signal) {   // produktsidan som ren text (≤ 24 000 tecken); PDF-datablad lämnas åt webbsökningen
  try {
    const r = await fetch(url, { signal, redirect: 'follow', headers: { 'user-agent': 'Mozilla/5.0 (Macintosh) buttercup-tcn-verktyg', accept: 'text/html,*/*' } });
    const typ = r.headers.get('content-type') || '';
    if (!r.ok) return { fel: `sidan svarade ${r.status}` };
    if (!/html|text/.test(typ)) return { fel: `sidan är ${typ.split(';')[0]} (läses via webbsökningen)` };
    let h = (await r.text()).slice(0, 600000);
    h = h.replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi, ' ').replace(/<(br|p|div|li|tr|h\d|td|th)[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#(\d+);/g, (m, d) => String.fromCharCode(+d)).replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n');
    return { text: h.trim().slice(0, 24000) };
  } catch (e) { return { fel: e.name === 'AbortError' ? 'sidan svarade inte' : String(e.message || e).slice(0, 100) }; }
}
const REGLER = `Du hjälper en snickeriverkstad att lägga in en fräs i verktygstabellen för en CNC-router (TPA/TCN, trä/MDF/plywood/laminat).
Ta reda på verktygets data ur TILLVERKARENS produktsida/datablad (sök på nätet; föredra tillverkarens egen sida, annars återförsäljare).
För VARJE fält: ange källan – "datablad" (står uttryckligen hos tillverkaren/återförsäljaren, ge url och ett kort citat),
"beräknat" (räknat ur andra värden, skriv formeln i citat) eller "uppskattat" (inte hittat – rimligt värde för typen, förklara kort).
Hitta ALDRIG på att något står i ett datablad. Mått i mm, varvtal i rpm, matning och nedgång i m/min.
Matning för trä/MDF: anges databladet bara för metall/aluminium, eller inte alls, räkna fram för MDF: matning = rpm × antal skär × fz / 1000,
med fz ≈ 0,05 (Ø≤4), 0,08 (Ø≤6), 0,12 (Ø≤10), 0,18 (Ø≤16), 0,25 (större) mm/tand för hårdmetall; diamant (PCD) samma men max ~25 m/min.
Nedgång (instick, m/min) ≈ 1/4 av matningen för spiralfräs med centrumskär, 1/10 för fräs utan centrumskär. Förvalt rpm = inom tillverkarens intervall,
gärna 18 000 för Ø≤12 i trä om inget annat anges. maxdjup = största totala fräsdjup (ofta skärlängd eller fri längd/hals) – lämna null om okänt.
typ: "plan" (rak/spiral med plan botten), "kula" (kulfräs/hålkäl, radie = Ø/2) eller "v" (V-fräs/fasfräs, ange vinkel i grader).
rotation: "hoger" (högerskärande, M03 – vanligast) eller "vanster".`;
const SCHEMA = `Svara ENDAST med ett JSON-objekt:
{"hittad": true|false, "namn": "kort namn, t.ex. 'Spiralfräs Ø12×42 Z3 HM'", "tillverkare": str, "artikel": "artikelnummer"|null,
 "diam": tal, "skarlangd": tal, "maxdjup": tal|null, "skar": heltal, "typ": "plan|kula|v", "vinkel": tal|null, "rotation": "hoger|vanster",
 "rpm_min": tal|null, "rpm_max": tal|null, "rpm": tal, "matning": tal, "nedgang": tal,
 "kallor": {"<fält>": {"kalla": "datablad|beräknat|uppskattat", "url": str|null, "citat": str}} (ett per fält ovan utom hittad/namn),
 "anmarkning": "en mening: material/beläggning, ev. osäkerhet (t.ex. flera varianter)"}`;
async function anropa(lev, modell, text, signal) {
  if (lev === 'anthropic') {
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', signal,
      headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: modell, max_tokens: 4000, system: REGLER, tools: [{ type: 'web_search_20250305', name: 'web_search', max_uses: 4 }],
        messages: [{ role: 'user', content: text }] }) });
    const j = await r.json();
    if (!r.ok) throw Object.assign(new Error((j.error && j.error.message) || `Anthropic ${r.status}`), { status: r.status });
    const u = j.usage || {};
    return { text: (j.content || []).filter(c => c.type === 'text').map(c => c.text).join(''), tin: (u.input_tokens || 0) + (u.cache_read_input_tokens || 0), tut: u.output_tokens || 0 };
  }
  const r = await fetch('https://api.openai.com/v1/responses', { method: 'POST', signal,
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env.OPENAI_API_KEY },
    body: JSON.stringify({ model: modell, instructions: REGLER, input: text, tools: [{ type: 'web_search' }],
      ...(/^gpt-5|^o\d/.test(modell) ? { reasoning: { effort: process.env.TCN_AI_EFFORT || 'low' } } : {}) }) });
  const j = await r.json();
  if (!r.ok) throw Object.assign(new Error((j.error && j.error.message) || `OpenAI ${r.status}`), { status: r.status });
  const ut = []; const kallsidor = [];
  for (const o of j.output || []) for (const c of o.content || []) if (c.type === 'output_text') {
    ut.push(c.text); for (const a of c.annotations || []) if (a.type === 'url_citation' && a.url) kallsidor.push(a.url);
  }
  return { text: ut.join(''), kallsidor, tin: (j.usage || {}).input_tokens || 0, tut: (j.usage || {}).output_tokens || 0 };
}
function tolka(t) {
  try { return JSON.parse(t); } catch (e) { /* */ }
  const m = /\{[\s\S]*\}/.exec(t || ''); if (!m) throw new Error('AI-svaret var inte JSON');
  return JSON.parse(m[0]);
}
const FZ = d => d <= 4 ? 0.05 : d <= 6 ? 0.08 : d <= 10 ? 0.12 : d <= 16 ? 0.18 : 0.25;
function efterkontroll(s) {   // fyll luckor (markerade beräknat/uppskattat) och håll värdena rimliga
  const k = s.kallor = (s.kallor && typeof s.kallor === 'object') ? s.kallor : {};
  const satt = (f, v, kalla, citat) => { s[f] = v; k[f] = { kalla, citat }; };
  const diam = tal(s.diam, 0.1, 200);
  if (!diam) return s;
  if (!tal(s.skar, 1, 12)) satt('skar', diam <= 6 ? 2 : 3, 'uppskattat', 'antal skär okänt – vanligt för diametern');
  if (!TYPER.includes(s.typ)) satt('typ', 'plan', 'uppskattat', 'typ okänd');
  if (!tal(s.skarlangd, 0.1, 300)) satt('skarlangd', Math.round(diam * 2.5), 'uppskattat', 'skärlängd okänd – ca 2,5 × Ø');
  if (!s.rotation) satt('rotation', 'hoger', 'uppskattat', 'högerskärande är standard');
  const rmax = tal(s.rpm_max, 500, 40000), rmin = tal(s.rpm_min, 500, 40000);
  if (!tal(s.rpm, 500, 40000)) satt('rpm', Math.min(rmax || 24000, Math.max(rmin || 0, diam <= 12 ? 18000 : 15000)), 'uppskattat', 'förval för trä inom tillverkarens intervall');
  if (rmax && s.rpm > rmax) satt('rpm', rmax, 'beräknat', 'sänkt till tillverkarens max');
  if (!tal(s.matning, 0.1, 60)) {
    const f = Math.round(Math.min(25, Math.max(1, s.rpm * s.skar * FZ(diam) / 1000)) * 10) / 10;
    satt('matning', f, 'beräknat', `${s.rpm} rpm × ${s.skar} skär × fz ${FZ(diam)} mm / 1000 (MDF)`);
  }
  if (!tal(s.nedgang, 0.05, 30)) satt('nedgang', Math.round(s.matning / 4 * 100) / 100, 'beräknat', 'matning / 4 (instick)');
  for (const f of ['namn', 'tillverkare', 'artikel', 'diam', 'skarlangd', 'maxdjup', 'skar', 'typ', 'vinkel', 'rotation', 'rpm_min', 'rpm_max', 'rpm', 'matning', 'nedgang'])
    if (s[f] != null && s[f] !== '' && !k[f] && !['namn'].includes(f)) k[f] = { kalla: 'uppskattat', citat: 'källa ej angiven av AI' };
  return s;
}
async function hamta(b) {
  const fraga = ren(b.fraga, 200), url = /^https?:\/\/[^\s]+$/.test(String(b.url || '').trim()) ? String(b.url).trim().slice(0, 500) : '';
  if (!fraga && !url) return [400, { fel: 'skriv märke + modell eller klistra in en länk' }];
  const { lev, modell } = leverantor();
  if (lev === 'openai' && !process.env.OPENAI_API_KEY) return [503, { fel: 'ingen AI-nyckel på servern' }];
  const tak = parseInt(process.env.TCN_AI_DAGTAK || '50', 10);
  const [fore] = await rakna(false);
  if (fore >= tak) return [429, { fel: `dagens tak nått (${fore}/${tak} sökningar) – fyll i egen info`, anrop_idag: fore, tak }];
  const t0 = Date.now(), ac = new AbortController(), tid = setTimeout(() => ac.abort(), TIMEOUT_MS);
  const [nu, rk] = await rakna(true);
  try {
    let text = `Verktyg: ${fraga || '(se länken)'}${url ? `\nProduktlänk: ${url}` : ''}`;
    let sida = null;
    if (url) {
      const ac2 = new AbortController(), t2 = setTimeout(() => ac2.abort(), 9000);
      sida = await sidtext(url, ac2.signal); clearTimeout(t2);
      text += sida.text ? `\n\nPRODUKTSIDANS TEXT (hämtad av servern, källa = ${url}):\n${sida.text}` : `\n(Servern kunde inte läsa länken: ${sida.fel} – sök upp sidan själv.)`;
    }
    text += '\n\n' + SCHEMA;
    const r = await anropa(lev, modell, text, ac.signal);
    const s = efterkontroll(tolka(r.text));
    const { o } = stada({ ...s, nr: 1 });
    delete o.nr; delete o.tid; delete o.av;
    return [200, { forslag: o, hittad: s.hittad !== false, anmarkning: ren(s.anmarkning, 300), kallsidor: [...new Set([...(r.kallsidor || []), ...(url ? [url] : [])])].slice(0, 8),
      sida: sida ? (sida.text ? 'läst' : sida.fel) : null, leverantor: lev, modell, ms: Date.now() - t0, tokens: { in: r.tin, ut: r.tut }, anrop_idag: nu, tak, raknare: rk }];
  } catch (e) {
    const avbrutet = e.name === 'AbortError';
    return [avbrutet ? 504 : 502, { fel: avbrutet ? 'AI-sökningen tog för lång tid – försök med en produktlänk eller fyll i själv' : String(e.message || e).slice(0, 300), leverantor: lev, modell, ms: Date.now() - t0, anrop_idag: nu, tak }];
  } finally { clearTimeout(tid); }
}

// ---------- handler ----------
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');   // token krävs ändå (lokal dev-server)
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ fel: 'POST' });
  let b; try { b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {}); } catch (e) { return res.status(400).json({ fel: 'ogiltig JSON' }); }
  const tok = [process.env.GARDEROB_TOKEN, process.env.SNICKERI_TOKEN].filter(Boolean);
  if (!tok.length || !tok.some(t => eq(t, b.token || ''))) return res.status(401).json({ fel: 'ej behörig' });
  try {
    if (b.gor === 'hamta') { const [kod, ut] = await hamta(b); return res.status(kod).json(ut); }
    if (!btok()) return res.status(503).json({ fel: 'servern saknar lagring (BLOB_READ_WRITE_TOKEN)' });
    const nu = await lasVerktyg();
    if (b.gor === 'lista' || !b.gor) return res.status(200).json({ verktyg: nu.verktyg, andrad: nu.andrad, last: LAST });
    if (b.gor === 'spara') {
      const { o, fel } = stada(b.verktyg || {});
      if (fel.length) return res.status(400).json({ fel: 'saknas/fel: ' + fel.join(', ') });
      if (LAST.includes(o.nr)) return res.status(409).json({ fel: `T${o.nr} är ett låst standardverktyg` });
      const ersatt = tal(b.ersatt, 1, 99999);
      if ((!ersatt || ersatt !== o.nr) && nu.verktyg.some(v => v.nr === o.nr) && !b.skrivover) return res.status(409).json({ fel: `T${o.nr} finns redan`, finns: true });
      const lista_ = nu.verktyg.filter(v => v.nr !== o.nr && v.nr !== ersatt).concat([o]).sort((x, y) => x.nr - y.nr).slice(0, 200);
      return res.status(200).json({ ...(await skrivVerktyg(lista_, nu.blobs)), last: LAST });
    }
    if (b.gor === 'ta_bort') {
      const nr = tal(b.nr, 1, 99999);
      if (LAST.includes(nr)) return res.status(409).json({ fel: `T${nr} är ett låst standardverktyg` });
      if (!nu.verktyg.some(v => v.nr === nr)) return res.status(404).json({ fel: `T${nr} finns inte` });
      return res.status(200).json({ ...(await skrivVerktyg(nu.verktyg.filter(v => v.nr !== nr), nu.blobs)), last: LAST });
    }
    return res.status(400).json({ fel: 'okänd åtgärd' });
  } catch (e) {
    console.error('tcn-verktyg', e);
    return res.status(502).json({ fel: String(e.message || e).slice(0, 200) });
  }
};
module.exports.config = { maxDuration: 60 };
