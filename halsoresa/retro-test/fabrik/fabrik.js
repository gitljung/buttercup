// Pass-fabriken (kort #1159): retro-sidan läser pass och övningar som DATA.
//   pass/<id>.json            – namn, varv, jobb/vila (s), lista med övningar
//   ovningar/<id>/ovning.json  – recept: rubrik, takt, skyltar per fas, hållna lägen, kamera, klotbana
//   ovningar/<id>/ark.png+json – färdigrenderat pixel-3D-ark (24 fps) + klotets bana i pixlar
// Arken ritas vid bygget (~/code/hasse3d/fabrik/arkbygge) – telefonen laddar bara PNG, ingen three.js/GLB.
const BAS = new URL('./', import.meta.url).href;
const HASSE = new URLSearchParams(location.search).get('hasse');   // kort #1262: 'mall' = Pixelorama-mallens huvud
const bild = src => new Promise((ok, fel) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fel; i.src = src; });
const json = u => fetch(u, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });

export async function ladda(passId = 'b') {
  const pass = await json(`${BAS}pass/${passId}.json`);
  const ovn = {};
  await Promise.all(pass.ovningar.map(async ({ id }) => {
    // kort #1262: ?hasse=mall = Pixelorama-mallens huvud + palett (ark_mall.*) där det finns, annars fabrikens vanliga ark
    let ark = 'ark';
    if (HASSE === 'mall') ark = await fetch(`${BAS}ovningar/${id}/ark_mall.json`, { method: 'HEAD', cache: 'no-cache' }).then(r => r.ok ? 'ark_mall' : 'ark', () => 'ark');
    const [o, m, im] = await Promise.all([json(`${BAS}ovningar/${id}/ovning.json`), json(`${BAS}ovningar/${id}/${ark}.json`), bild(`${BAS}ovningar/${id}/${ark}.png`)]);
    ovn[id] = { ...o, ark: m, img: im, fasFn: hallFas(o.t, o.hall || []) };
  }));
  return { pass, ovn, rita };
}

// hållna lägen: [fas, sekunder] – rörelsen står still så länge i det läget (slutläget syns), resten går fortare
function hallFas(t, hall) {
  const H = hall.reduce((a, h) => a + h[1], 0);
  if (!H || H >= t * 0.6) return p => p;
  const v = (t - H) / t;                       // andel av repen som är rörelse
  const hs = [...hall].sort((a, b) => a[0] - b[0]);
  // brytpunkter i tid (0–1) -> fas
  const pts = [[0, 0]]; let tid = 0, fas = 0;
  for (const [f, s] of hs) { tid += (f - fas) * v; pts.push([tid, f]); tid += s / t; pts.push([tid, f]); fas = f; }
  pts.push([1, 1]);
  return p => {
    p = ((p % 1) + 1) % 1;
    for (let i = 1; i < pts.length; i++) if (p <= pts[i][0]) { const [t0, f0] = pts[i - 1], [t1, f1] = pts[i]; return t1 > t0 ? f0 + (f1 - f0) * (p - t0) / (t1 - t0) : f1; }
    return p;
  };
}

// ritar Hasse i ruta för fas p (0–1 i repen). X = canvas-kontext, (x, y) = rutans övre vänstra hörn
function rita(X, o, p, x, y, visa = { bana: true, skylt: true }) {
  const a = o.ark, f = o.fasFn(p), n = a.n, i = Math.floor(f * n) % n;
  if (visa.bana && o.klotbana) {
    // klotets hela bana som gul prickad linje + svans (de senaste 6 lägena)
    X.fillStyle = 'rgba(255,210,63,.55)';
    for (let k = 0; k < n; k += 2) { const [bx, by] = a.bana[k]; X.fillRect(x + Math.round(bx), y + Math.round(by), 1, 1); }
    for (let k = 1; k <= 6; k++) { const [bx, by] = a.bana[(i - k * 2 + n * 4) % n]; X.fillStyle = `rgba(255,210,63,${(0.9 - k * 0.12).toFixed(2)})`; X.fillRect(x + Math.round(bx) - 1, y + Math.round(by) - 1, 2, 2); }
  }
  X.drawImage(o.img, i * a.RW, 0, a.RW, a.RH, x, y, a.RW, a.RH);
  if (visa.skylt && o.skyltar && o.skyltar.length) {
    let txt = o.skyltar[0][1];
    for (const [fs, t] of o.skyltar) if (f >= fs) txt = t;
    X.font = '8px P2P'; X.textAlign = 'center'; X.textBaseline = 'top';
    const w = X.measureText(txt).width + 6, cx = x + a.RW / 2;
    X.fillStyle = 'rgba(11,6,20,.75)'; X.fillRect(Math.round(cx - w / 2), y - 13, Math.round(w), 11);
    X.fillStyle = '#ffd23f'; X.fillText(txt, cx, y - 11);
  }
  return i;
}
