# Kort #799 (val a på #273): v26-bågen 1×12×95, kloss 45×95×130 (radiellt 45 -> djup 69), fotkloss 300,
# 5 + 7 mellanklossar (c/c ~262), hanbjälke 45×120 på z 2433, c/c 1250, nock 3500, bredd 4000.
# Vind 20 m/s (beslut 2026-11-03, q = 0,25 kN/m²), snö sk 1,5 redovisas separat (beslut 2026-11-04: ingen snölast).
# Kör: ~/retro_upscale/.venv/bin/python svep_v26.py   -> svep_v26.json (skrivs efter varje rad)
import json, math, sys
base = open('belastning.py').read().rsplit("if __name__ == '__main__':", 1)[0].replace("ds = 30.0", "ds = 40.0")

def kor(PT, KH, cc_kl, han=2433.0, bagcc=1250.0, BB=95.0, KL=130.0, FOT=300.0):
    src = base
    def rep(a, b):
        nonlocal src
        assert a in src, a
        src = src.replace(a, b)
    rep("PlyT, BagB, KlossH = 15.0, 70.0, 70.0", f"PlyT, BagB, KlossH = {PT}, {BB}, {KH}")
    rep("KlossL, FackKlossL, KlossCCmax = 120.0, 250.0, 550.0", f"KlossL, FackKlossL, KlossCCmax = {KL}, {KL}, {cc_kl}")
    rep("SidoregelZ, SidoregelH, FackSpel = 1900.0, 145.0, 2.5", "SidoregelZ, SidoregelH, FackSpel = 1900.0, 95.0, 2.5")
    rep("BagCC = 1250.0", f"BagCC = {bagcc}")
    # fotkloss 300 (v26) i stället för KlossL
    rep("FotKlossS = KlossL / 2;", f"FotKlossS = {FOT} / 2;")
    rep("kl = [(0.0, KlossL, 'Fotkloss')]", f"kl = [(0.0, {FOT}, 'Fotkloss')]")
    rep("NedreM = max(1, math.ceil((FackNedreS - FackKlossL / 2 - FotKlossS - KlossL / 2) / cc) - 1)",
        "NedreM = max(1, math.ceil((FackNedreS - FackKlossL / 2 - FotKlossS - KlossL / 2) / cc) - 1)")
    g = {}; exec(src, g)
    g['qp'] = 0.5 * 1.25 * 20 ** 2 / 1000
    build0 = g['build']
    def build(E):
        m, H = build0(E)
        if han:
            def nod(side, z):
                ss = H[side]['ss']
                k = min(range(len(ss)), key=lambda k: abs(g['BagCz'] + g['R'] * math.sin(g['FotV'] + ss[k] / g['R']) - z))
                return H[side]['inn'][k]
            m.elem(nod(1, han), nod(-1, han), 45 * 120, 1.0, 'hanbjalke', hinge_j=True)
        return m, H
    m, H = build(g['E0'] / g['gM']); gd = g['gd']; ut = {}
    for nm, case, dur, cpi in (('vind', dict(G=1.2 * gd, W=1.5 * gd), 'vind', -0.3),
                               ('lyft', dict(G=1.0, W=1.5 * gd), 'vind', 0.2),
                               ('snö osymm', dict(G=1.2 * gd, S2=1.5 * gd), 'snö', 0.0),
                               ('snö jämn', dict(G=1.2 * gd, S0=1.5 * gd), 'snö', 0.0),
                               ('vind+0,6 snö', dict(G=1.2 * gd, W=1.5 * gd, S0=1.5 * gd * 0.6), 'vind', -0.3)):
        F, _ = g['loads'](m, H, case, cpi); u, f, Rr = g['solve'](m, F); lam = g['buckling'](m, f)
        amp = 1 / (1 - 1 / lam) if lam > 1 else float('inf')
        w = g['kontroll'](m, H, f, amp, g['kmod'][dur])
        ut[nm] = round(float(w[0][0]), 2); ut[nm + ' λ'] = round(float(lam), 2); ut[nm + ' var'] = '%s s=%s' % (w[0][1], w[0][3])
    ut['mellan_nedre'] = g['NedreM']; ut['mellan_ovre'] = g['OvreM']
    ut['pitch'] = [round(g['NedreP']), round(g['OvreP'])]
    return ut

VAR = [
    ('V26 mellanbåge (1×12, djup 69, kloss c/c ~262, hanbjälke)', dict(PT=12.0, KH=45.0, cc_kl=270.0)),
    ('V26 gavelbåge (halv lastbredd, utan hanbjälke)', dict(PT=12.0, KH=45.0, cc_kl=270.0, han=None, bagcc=625.0)),
    ('1×12, djup 69, klossar c/c 200', dict(PT=12.0, KH=45.0, cc_kl=200.0)),
    ('1×12, djup 69, klossar c/c 150', dict(PT=12.0, KH=45.0, cc_kl=150.0)),
    ('1×12, djup 94 (kloss 70), c/c ~262', dict(PT=12.0, KH=70.0, cc_kl=270.0)),
    ('1×12, djup 119 (kloss 95), c/c ~262', dict(PT=12.0, KH=95.0, cc_kl=270.0)),
    ('1×12, djup 119 (kloss 95), c/c 200', dict(PT=12.0, KH=95.0, cc_kl=200.0)),
    ('2×12, djup 93 (kloss 45), c/c ~262', dict(PT=24.0, KH=45.0, cc_kl=270.0)),
    ('2×12, djup 93 (kloss 45), c/c 200', dict(PT=24.0, KH=45.0, cc_kl=200.0)),
    ('2×12, djup 118 (kloss 70), c/c ~262', dict(PT=24.0, KH=70.0, cc_kl=270.0)),
    ('2×12, djup 143 (kloss 95), c/c ~262', dict(PT=24.0, KH=95.0, cc_kl=270.0)),
    ('3×12, djup 117 (kloss 45), c/c ~262', dict(PT=36.0, KH=45.0, cc_kl=270.0)),
    ('2×12 gavelbåge, djup 93', dict(PT=24.0, KH=45.0, cc_kl=270.0, han=None, bagcc=625.0)),
]
if len(sys.argv) > 1: VAR = [VAR[int(i)] for i in sys.argv[1:]]
res = []
for lab, kw in VAR:
    r = dict(variant=lab, **kw, **kor(**kw))
    r['max_vind'] = max(r['vind'], r['lyft']); r['max_alla'] = max(r['vind'], r['lyft'], r['snö osymm'], r['snö jämn'], r['vind+0,6 snö'])
    res.append(r); print(json.dumps(r, ensure_ascii=False), flush=True)
    json.dump(res, open('svep_v26.json', 'w'), ensure_ascii=False, indent=1)
