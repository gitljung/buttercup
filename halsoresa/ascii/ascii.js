// Kort #1268: ASCII-motorn. Allt i scenen ritas som tecken i ett rutnät; skärmen är bara en slutshader som slår upp tecknet per cell.
//  - Hasse: ljusarken (data/<id>.webp) har 2 × 3 punkter per tecken med ljusstyrka + yta. Tecknet väljs efter ljusets FORM i cellen
//    (närmaste tecken i typsnittet), färgen efter ytan. Kettlebell, ansikte och glasögon har egna teckenuppsättningar.
//  - Ringen, publiken, strålkastarna och siffrorna räknas fram här.
export const TECKEN = " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ÅÄÖ";
const IDX = {}; [...TECKEN].forEach((c, i) => IDX[c] = i);
const SETT = {
  alla: " .'`,-_:;=+<>/\\|()[]{}?!ilIctfjrvxznsyuoaekhbdpqmwTLYJCVXZUOQASEFPRNKHDGBMW013456789%#&$@*^~\"",
  klot: " .:oO0Q8@%",                 // rund och tung
  hy: " .'-:;=+coaesx%&#@",           // ansikte och händer: mjuka tecken
  oga: "=oO0@#",                      // glasögonen
  siffra: " .'`,-_:;=+/\\|()LTJ7HMWN#@8B",
};
export const FARG = [
  [255, 168, 112], [255, 196, 146], [255, 104, 44], [244, 240, 230], [120, 226, 255], [150, 196, 250], [92, 116, 224],
  [142, 152, 186], [255, 58, 52], [206, 126, 66], [255, 214, 40], [250, 236, 200], [52, 206, 108]];
const ANS = { klot: 10, oga: 4 };
const klamp = (v, a, b) => v < a ? a : v > b ? b : v;
const slump = (x, y, z = 0) => { let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

export class Ascii {
  constructor(canvas, lugn) {
    this.cv = canvas; this.lugn = lugn; this.gl = canvas.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true });
    if (!this.gl) throw new Error('WebGL saknas');
    this.program(); this.siffCache = {};
    canvas.addEventListener('webglcontextlost', e => e.preventDefault());
    canvas.addEventListener('webglcontextrestored', () => { this.program(); this.storlek(); });
  }
  program() {
    const g = this.gl, sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; };
    const p = this.p = g.createProgram();
    g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }'));
    g.attachShader(p, sh(g.FRAGMENT_SHADER, `precision highp float;
      uniform vec2 cell, grid, skarm, off, atlas; uniform sampler2D C, A;
      void main() {
        vec2 q = vec2(gl_FragCoord.x, skarm.y - gl_FragCoord.y) - off, c = floor(q / cell);
        vec3 bg = vec3(.027, .027, .036);
        if (c.x < 0. || c.y < 0. || c.x >= grid.x || c.y >= grid.y) { gl_FragColor = vec4(bg, 1.); return; }
        vec4 s = texture2D(C, (c + .5) / grid);
        float i = floor(s.a * 255. + .5), fyll = step(128., i); i -= 128. * fyll;
        vec2 uv = (vec2(mod(i, 16.), floor(i / 16.)) * cell + floor(q - c * cell) + .5) / atlas;
        float t = texture2D(A, uv).r;
        gl_FragColor = vec4(mix(bg + s.rgb * fyll * .24, s.rgb, t), 1.);
      }`));
    g.linkProgram(p); g.useProgram(p);
    const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); g.useProgram(p); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    this.u = n => g.getUniformLocation(p, n);
    const tex = e => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + e); g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; };
    this.tC = tex(0); this.tA = tex(1);
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  }
  // rutnät: stående telefon = 96 tecken brett, liggande/dator = ~70 rader högt
  storlek(bredd = innerWidth, hojd = innerHeight, dpr = Math.min(3, devicePixelRatio || 1)) {
    const g = this.gl, W = Math.round(bredd * dpr), H = Math.round(hojd * dpr), st = this.staende = bredd < hojd * .85;
    let cw, ch;
    if (st) { cw = Math.max(4, Math.min(Math.round(W / Math.max(96, Math.min(120, bredd / 7))), Math.max(Math.ceil(W / 120), Math.floor(H / 112 / 1.8))));   // låga telefoner: fler, mindre tecken (högst 120)
      ch = Math.round(cw * 1.8); }
    else { ch = Math.max(8, Math.floor(H / 70)); cw = Math.max(4, Math.round(ch / 1.8)); }
    this.cv.width = W; this.cv.height = H; this.cw = cw; this.ch = ch; this.dpr = dpr;
    const K = this.K = Math.floor(W / cw), R = this.R = Math.floor(H / ch);
    this.off = [Math.floor((W - K * cw) / 2), Math.floor((H - R * ch) / 2)];
    this.buf = new Uint8Array(K * R * 4); this.bas = new Uint8Array(K * R * 4);
    this.gorAtlas();
    g.viewport(0, 0, W, H);
    g.uniform2f(this.u('cell'), cw, ch); g.uniform2f(this.u('grid'), K, R); g.uniform2f(this.u('skarm'), W, H); g.uniform2f(this.u('off'), ...this.off);
    g.uniform2f(this.u('atlas'), this.at.width, this.at.height); g.uniform1i(this.u('C'), 0); g.uniform1i(this.u('A'), 1);
    this.siffCache = {};
  }
  gorAtlas() {
    const { cw, ch, gl: g } = this, a = this.at = document.createElement('canvas'); a.width = cw * 16; a.height = ch * 7;
    const x = a.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, a.width, a.height);
    const px = cw / .6; x.font = `800 ${px}px JBM, monospace`; x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.textAlign = 'center';
    [...TECKEN].forEach((c, i) => { const ox = (i % 16) * cw, oy = (i >> 4) * ch; x.save(); x.beginPath(); x.rect(ox, oy, cw, ch); x.clip(); x.fillText(c, ox + cw / 2, oy + ch * .5 + px * .35); x.restore(); });
    const d = x.getImageData(0, 0, a.width, a.height);
    g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, this.tA); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, d);
    // formvektor per tecken: täckning i 2 × 3 fält, normerad så att det tätaste fältet = 1
    const V = [...TECKEN].map((c, i) => { const v = [0, 0, 0, 0, 0, 0], n = [0, 0, 0, 0, 0, 0], ox = (i % 16) * cw, oy = (i >> 4) * ch;
      for (let yy = 0; yy < ch; yy++) for (let xx = 0; xx < cw; xx++) { const k = Math.min(2, Math.floor(yy / ch * 3)) * 2 + (xx * 2 >= cw ? 1 : 0); v[k] += d.data[((oy + yy) * a.width + ox + xx) * 4] / 255; n[k]++; }
      return v.map((s, k) => s / n[k]); });
    const mx = [0, 1, 2, 3, 4, 5].map(k => Math.max(...V.map(v => v[k])) || 1);
    this.V = V.map(v => v.map((s, k) => s / mx[k] ));
    this.lut = {}; for (const s in SETT) this.lut[s] = { ix: [...SETT[s]].map(c => IDX[c]), t: new Uint8Array(117649).fill(255) };   // 7^6 formlägen, fylls efter hand
  }
  form(sett, a, b, c, d, e, f) {   // sex ljusvärden 0–1 → tecken
    const L = this.lut[sett], q = v => v <= 0 ? 0 : v >= 1 ? 6 : Math.round(v * 6);
    const k = ((((q(a) * 7 + q(b)) * 7 + q(c)) * 7 + q(d)) * 7 + q(e)) * 7 + q(f);
    let r = L.t[k]; if (r !== 255) return r;
    const m = [a, b, c, d, e, f].map(v => q(v) / 6); let bd = 1e9;
    for (const i of L.ix) { const v = this.V[i]; let s = 0; for (let j = 0; j < 6; j++) { const x = v[j] - m[j]; s += x * x; } if (s < bd) { bd = s; r = i; } }
    return L.t[k] = r;
  }
  satt(B, x, y, i, r, g, b, fyll) { if (x < 0 || y < 0 || x >= this.K || y >= this.R) return; const k = (y * this.K + x) * 4; B[k] = r; B[k + 1] = g; B[k + 2] = b; B[k + 3] = i + (fyll ? 128 : 0); }
  text(B, s, x, y, f, fyll) { for (let i = 0; i < s.length; i++) if (s[i] !== ' ') this.satt(B, x + i, y, IDX[s[i]] ?? 0, f[0], f[1], f[2], fyll); }
  linje(B, x0, y0, x1, y1, f, tjock) {   // tecken efter lutning
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0, dx = x1 - x0, dy = (y1 - y0) * 1.8, v = Math.abs(dy) / (Math.abs(dx) + .001);
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n, fr = y - Math.floor(y);
      const c = v > 2.4 ? '|' : v > .45 ? (dx * dy > 0 ? '\\' : '/') : tjock ? '=' : fr < .33 ? '"' : fr < .66 ? '-' : '_';
      this.satt(B, Math.round(x), Math.floor(y), IDX[c], f[0], f[1], f[2]); }
  }

  // ---------- ringen (fast lager) ----------
  bygg(cx, fot, topp) {   // cx = mitten, fot = raden där Hasse står, topp = första raden scenen får använda
    const { K, R, bas: B } = this; B.fill(0); this.cx = cx; this.fot = fot; this.topp = topp;
    const hb = this.hb = Math.min(Math.round(K * .43), 64), bak = this.bak = fot - 7, fram = this.fram = fot + 5, hf = this.hf = Math.round(hb * 1.42), H = 27;
    const ljus = (x, y) => { const u = (x - cx) / (hb * .62), v = (y - fot + .5) / 5.5; return Math.exp(-(u * u + v * v)); };
    this.ljus = ljus;
    // publik: rader av huvuden och axlar, tätare och ljusare närmast ringen
    this.publik = [];
    for (let rad = 0, y = bak - 2; y > topp + 2; rad++, y -= 4) {
      const st = 7, fas = rad % 2 * 3.5; for (let x = -4 + fas; x < K + 4; x += st) { const j = slump(x * 2 | 0, rad, 3); this.publik.push({ x: Math.round(x + j * 3 - 1), y, rad, j, l: Math.pow(.86, rad) * (.55 + .45 * slump(x | 0, rad, 9)) }); }
    }
    // golvet: duk med perspektivlinjer, tätast i strålkastarens ellips
    for (let y = bak; y <= fram; y++) { const t = (y - bak) / (fram - bak), h = hb + (hf - hb) * t;
      for (let x = Math.ceil(cx - h); x <= cx + h; x++) {
        const l = ljus(x, y), u = (x - cx) / h, fog = Math.abs(((u * 5 + 50.5) % 1) - .5) < .018 * 5 / h * 60 / 5;
        const v = .1 + l * .5 + (slump(x, y) - .5) * .1, c = " .,:;=+*%"[klamp(Math.floor(v * 9), 0, 8)];
        const f = fog ? .55 : 1; this.satt(B, x, y, IDX[fog ? (u < 0 ? '/' : '\\') : c], (70 + 178 * l) * f, (84 + 142 * l) * f, (118 + 82 * l) * f, l > .3);
      } }
    // ringkant + sarg
    for (let x = Math.ceil(cx - hf); x <= cx + hf; x++) { this.satt(B, x, fram + 1, IDX['='], 226, 60, 48, true); const l = .45 + .55 * ljus(x, fot); for (let j = 2; j <= 4; j++) this.satt(B, x, fram + j, IDX[(x + j) % 2 ? ':' : '.'], 92 * l, 30 * l, 34 * l); }
    const sk = 'HASSES HÄLSORESA'; this.text(B, sk.split('').join(' '), cx - sk.length + 1, fram + 3, [255, 214, 150]);
    this.stolpH = H;
  }
  rep(B, t, stot) {   // rep och stolpar – repen dallrar när klockan ringer
    const { cx, hb, hf, bak, fram, stolpH: H } = this, F = [[255, 70, 58], [240, 240, 236], [255, 70, 58], [94, 140, 255]];
    for (let r = 0; r < 4; r++) { const h = 5.5 + r * 6.2, hh = h * 1.42, dall = stot * Math.sin(t * 34 + r) * .8, f = F[r], m = f.map(v => v * .72);
      const n = hb * 2; for (let i = 0; i <= n; i++) { const u = i / n, y = bak - h + Math.sin(u * Math.PI) * (.75 + dall), fr = y - Math.floor(y); this.satt(B, Math.round(cx - hb + i), Math.floor(y), IDX[fr < .33 ? '"' : fr < .66 ? '=' : '_'], m[0], m[1], m[2]); }
      this.linje(B, cx - hb, bak - h, cx - hf - 2, fram - hh, f, 1); this.linje(B, cx + hb, bak - h, cx + hf + 2, fram - hh, f, 1); }
    for (const s of [-1, 1]) { const x = cx + s * (hf + 2), f = s < 0 ? [255, 62, 52] : [84, 132, 255], z = fram - 38; if (x < -2 || x > this.K + 2) continue;
      for (let y = z; y <= fram; y++) for (let i = -2; i <= 2; i++) { const l = .85 - Math.abs(i + s) * .17; this.satt(B, x + i, y, IDX[y === z ? '_' : Math.abs(i) === 2 ? '|' : '#'], f[0] * l, f[1] * l, f[2] * l, true); }
      for (let r = 0; r < 4; r++) for (let j = 0; j < 2; j++) for (let i = -3; i <= 3; i++) this.satt(B, x + i, Math.round(fram - (5.5 + r * 6.2) * 1.42) + j, IDX['@#'[Math.abs(i) % 2]], 246, 236, 214, true); }
    for (const s of [-1, 1]) { const x = cx + s * hb, f = s < 0 ? [255, 62, 52] : [84, 132, 255];
      for (let y = bak - H; y <= bak; y++) for (let i = -1; i <= 1; i++) { const l = i === -s ? 1 : i ? .45 : .75; this.satt(B, x + i, y, IDX[y === bak - H ? '_' : i ? '|' : '#'], f[0] * l, f[1] * l, f[2] * l, true); }
      for (let r = 0; r < 4; r++) for (let i = -2; i <= 2; i++) this.satt(B, x + i, Math.round(bak - 5.5 - r * 6.2), IDX['@#'[Math.abs(i) % 2]], 246, 236, 214, true); }
  }
  // ---------- en bildruta ----------
  borja(t, stam) {
    const B = this.buf; B.set(this.bas); const { K, topp, cx, fot, bak } = this, steg = this.lugn ? 0 : Math.floor(t * 7);
    // publiken guppar; då och då en kamerablixt
    for (const p of this.publik) { const hopp = this.lugn ? 0 : Math.sin(t * (1.6 + p.j) + p.j * 40) * (.35 + stam) > .55 ? 1 : 0, y = p.y - hopp, l = p.l * (.8 + .5 * stam), f = [84 * l, 76 * l, 122 * l];
      this.text(B, p.j > .5 ? ',o.' : '.O,', p.x - 1, y, f); this.text(B, p.j > .3 ? '/###\\' : '(HHH)', p.x - 2, y + 1, f.map(v => v * .75)); if (stam > .3 && p.j > .55) this.text(B, '\\ /', p.x - 1, y - 1, f);
      if (!this.lugn && slump(p.x, p.y, steg >> 1) > .9972) { this.satt(B, p.x, y, IDX['*'], 255, 255, 255); this.satt(B, p.x - 1, y, IDX['-'], 170, 180, 220); this.satt(B, p.x + 1, y, IDX['-'], 170, 180, 220); } }
    // strålkastare: två koner från taket ner mot golvet, damm som flimrar i ljuset
    const lampor = [[cx - this.hb * .62, cx - 7], [cx + this.hb * .62, cx + 7]];
    for (let y = Math.max(0, topp - 12); y < bak; y++) { const u = (y - topp + 12) / (bak - topp + 12);
      for (const [x0, x1] of lampor) { const m = x0 + (x1 - x0) * u, h = 2 + this.hb * .46 * u;
        for (let x = Math.ceil(m - h); x < m + h; x++) { if (x < 0 || x >= K) continue; const w = 1 - Math.abs(x - m) / h, n = slump(x, y, steg), k = (y * K + x) * 4, v = w * (.36 - .14 * u) + (n - .5) * .1;
          if (v < .1) continue; if (!B[k + 3]) { const s = 60 + 210 * v; B[k] = s; B[k + 1] = s * .93; B[k + 2] = s * .74; B[k + 3] = IDX[v > .3 ? ':' : v > .19 ? '.' : "'"]; } else { B[k] = Math.min(255, B[k] + 44 * v * 2); B[k + 1] = Math.min(255, B[k + 1] + 38 * v * 2); B[k + 2] = Math.min(255, B[k + 2] + 24 * v * 2); } } } }
  }
  // Hasse ur ljusarket
  hasse(o, p, dim = 1) {
    const a = o.ark, B = this.buf, f = o.fas(p), i = Math.floor(f * a.n) % a.n, S = o.data, SW = o.bredd, bw = a.kol * 2, bh = a.rad * 3;
    const ox = (i % a.per) * bw, oy = Math.floor(i / a.per) * bh, x0 = this.cx - Math.round(a.mitt), y0 = this.fot - a.golv, { K, R } = this;
    // skugga på duken
    let lo = 1e9, hi = -1; for (let r = Math.max(0, a.golv - 2) * 3; r < Math.min(a.rad, a.golv + 1) * 3; r++) for (let k = 0; k < bw; k++) if (S[(oy + r) * SW + ox + k]) { if (k < lo) lo = k; if (k > hi) hi = k; }
    const sm = x0 + (lo + hi) / 4 - 1, sb = (hi - lo) / 4 + 5;
    if (hi > 0) for (let y = -1; y <= 2; y++) { const h = sb * Math.sqrt(1 - Math.pow((y - .4) / 2.4, 2)); for (let x = Math.ceil(sm - h); x <= sm + h; x++) { const k = ((this.fot + y) * K + x) * 4; if (x < 0 || x >= K || this.fot + y >= R) continue; const m = Math.abs(x - sm) / h > .72 || y === 2 ? .62 : .36; B[k] *= m; B[k + 1] *= m; B[k + 2] *= m + .05; B[k + 3] = IDX[':'] + (m > .5 ? 128 : 0); } }
    // klotets svans
    if (o.klotbana) for (let k = 9; k >= 1; k--) { const [bx, by] = a.bana[(i - k + a.n * 2) % a.n], l = (1 - k / 11) * dim; this.satt(B, Math.round(x0 + bx), Math.round(y0 + by), IDX[k > 6 ? '.' : k > 3 ? ':' : 'o'], 255 * l, 200 * l, 40 * l); }
    const v = [0, 0, 0, 0, 0, 0], rk = new Uint8Array(13);
    for (let r = 0; r < a.rad; r++) { const Y = y0 + r; if (Y < 0 || Y >= R) continue;
      for (let c = 0; c < a.kol; c++) { const X = x0 + c; if (X < 0 || X >= K) continue;
        let n = 0, sum = 0; rk.fill(0);
        for (let j = 0; j < 6; j++) { const s = S[(oy + r * 3 + (j >> 1)) * SW + ox + c * 2 + (j & 1)]; if (!s) { v[j] = 0; continue; } const l = (s - 1) % 19 / 18; rk[(s - 1) / 19 | 0]++; v[j] = .14 + .98 * Math.pow(l, 1.25); sum += l; n++; }
        if (!n) continue;
        let y = 0; for (let j = 1; j < 13; j++) if (rk[j] > rk[y]) y = j;
        if (rk[ANS.oga] >= 2) y = ANS.oga;
        const l = sum / n, sett = y === 10 ? 'klot' : y === 4 ? 'oga' : y < 2 ? 'hy' : 'alla', f = FARG[y], g = (.36 + .84 * l) * dim, h = Math.max(0, l - .82) * 1.6;
        let ix = this.form(sett, ...v); if (!ix) ix = IDX['.'];
        this.satt(B, X, Y, ix, Math.min(255, f[0] * g + 255 * h), Math.min(255, f[1] * g + 255 * h), Math.min(255, f[2] * g + 255 * h), n > 3);
      } }
    return f;
  }
  // stora siffror/ord byggda av tecken; radhöjd i tecken
  siffror(s, x, y, rader, f, ank = 0) {
    s = s.replace(/0/g, 'O');   // nolla utan prick syns bättre i tecken
    const nk = s + '|' + rader; let M = this.siffCache[nk];
    if (!M) { const c = document.createElement('canvas'), px = rader * 3 / .73, q = c.getContext('2d'), asp = 2 * 1.8 / 3; c.width = Math.ceil(s.length * px * .6 * asp / 2) * 2 + 2; c.height = rader * 3;
      const z = c.getContext('2d', { willReadFrequently: true }); z.scale(asp, 1); z.font = `800 ${px}px JBM, monospace`; z.fillStyle = '#fff'; z.textBaseline = 'alphabetic'; z.fillText(s, 0, rader * 3 - .2);
      M = this.siffCache[nk] = { k: c.width >> 1, d: z.getImageData(0, 0, c.width, c.height).data, w: c.width }; }
    const X0 = Math.round(x - M.k * ank), B = this.buf;
    for (let r = -3; r <= rader; r++) for (let c = -2; c < M.k + 2; c++) { const X = X0 + c, Y = y + r; if (X >= 0 && Y >= 0 && X < this.K && Y < this.R) B[(Y * this.K + X) * 4 + 3] = 0; }   // lugn yta bakom siffrorna
    for (let r = 0; r < rader; r++) for (let c = 0; c < M.k; c++) { const v = []; let n = 0; for (let j = 0; j < 6; j++) { const a = M.d[((r * 3 + (j >> 1)) * M.w + c * 2 + (j & 1)) * 4 + 3] / 255; v.push(a); n += a; }
      if (n < .5) continue; const l = .74 + .26 * (1 - r / rader); this.satt(B, X0 + c, y + r, this.form('siffra', ...v), f[0] * l, f[1] * l, f[2] * l, n > 2.6); }
    return M.k;
  }
  visa() { const g = this.gl; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.tC); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, this.K, this.R, 0, g.RGBA, g.UNSIGNED_BYTE, this.buf); g.drawArrays(g.TRIANGLES, 0, 3); }
}

// ---------- passet som data ----------
const bild = src => new Promise((ok, fel) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => fel(new Error('kunde inte ladda ' + src)); i.src = src; });
export async function ladda(url = 'data/pass_b.json', framsteg = () => {}) {
  const D = await fetch(url, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(url + ' ' + r.status); return r.json(); }); let n = 0;
  await Promise.all(D.pass.ovningar.map(async id => {
    const o = D.ovn[id], im = await bild(`data/${id}.webp?v=${D.v || 1}`), c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data;
    o.data = new Uint8Array(c.width * c.height); for (let i = 0; i < o.data.length; i++) o.data[i] = d[i * 4]; o.bredd = c.width; c.width = c.height = 0;
    const a = o.ark; a.mitt = o.ark.kol / 2; o.fas = hallFas(o.t, o.hall);
    framsteg(++n, D.pass.ovningar.length);
  }));
  return D;
}
// hållna lägen [fas, sekunder] (samma regel som pass-fabriken)
function hallFas(t, hall) {
  const H = hall.reduce((a, h) => a + h[1], 0); if (!H || H >= t * .6) return p => ((p % 1) + 1) % 1;
  const v = (t - H) / t, P = [[0, 0]]; let tid = 0, fas = 0;
  for (const [f, s] of [...hall].sort((a, b) => a[0] - b[0])) { tid += (f - fas) * v; P.push([tid, f]); tid += s / t; P.push([tid, f]); fas = f; } P.push([1, 1]);
  return p => { p = ((p % 1) + 1) % 1; for (let i = 1; i < P.length; i++) if (p <= P[i][0]) { const [a, b] = P[i - 1], [c, d] = P[i]; return c > a ? b + (d - b) * (p - a) / (c - a) : d; } return p; };
}
