# Kort #799: diagram ur svep_v26.json – utnyttjande per variant + sektioner v26 / a / b
import json
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle

R = json.load(open('svep_v26.json'))
kort = ['V26 nu\n1×12 djup 69', 'V26 gavel\n1×12', 'kloss\nc/c 200', 'kloss\nc/c 150', 'djup 94\n1×12', 'djup 119\n1×12',
        'djup 119\nc/c 200', 'a) 2×12\ndjup 93', '2×12 93\nc/c 200', '2×12\ndjup 118', '2×12\ndjup 143', 'b) 3×12\ndjup 117', 'a) gavel\n2×12']
fig = plt.figure(figsize=(16, 8.6))
ax = fig.add_axes([0.05, 0.36, 0.93, 0.55])
x = range(len(R))
v = [r['max_vind'] for r in R]; s = [max(r['snö osymm'], r['snö jämn'], r['vind+0,6 snö']) for r in R]
w = 0.38
def farg(u, hi): return ('#c8321a' if u > 1.0 else ('#2e7d32' if hi else '#8bc34a'))
b1 = ax.bar([i - w / 2 for i in x], v, w, color=[farg(u, True) for u in v], label='Vind 20 m/s (gällande lastbeslut)')
b2 = ax.bar([i + w / 2 for i in x], s, w, color=[farg(u, False) for u in s], hatch='//', edgecolor='white', label='Med snö sk 1,5 (om snön räknas)')
for i, (a, b) in enumerate(zip(v, s)):
    ax.text(i - w / 2, a + 0.05, f'{a:.2f}'.replace('.', ','), ha='center', fontsize=8)
    ax.text(i + w / 2, b + 0.05, f'{b:.2f}'.replace('.', ','), ha='center', fontsize=8)
ax.axhline(1.0, color='k', lw=1.5, ls='--'); ax.text(len(R) - 0.5, 1.04, 'gräns 1,0', ha='right', fontsize=10)
ax.set_xticks(list(x)); ax.set_xticklabels(kort, fontsize=9)
for t, i in zip(ax.get_xticklabels(), x):
    if i in (7, 11, 12): t.set_fontweight('bold')
ax.set_ylabel('Utnyttjandegrad'); ax.set_ylim(0, 4.5)
ax.set_title('Växthus v26-bågen omräknad (kort #799) – mellanbåge c/c 1250 med hanbjälke, röd = håller inte', fontsize=13, loc='left')
ax.legend(loc='upper right', fontsize=10)
ax.spines[['top', 'right']].set_visible(False)

# sektioner
def sek(axx, n, kh, titel, txt, rod):
    axx.set_aspect('equal'); axx.axis('off'); T = 12
    y = 0
    for k in range(n):
        axx.add_patch(Rectangle((0, y), 95, T, fc='#f6d38b' if (k == 0 or not rod) else '#c8321a', ec='k', lw=0.8)); y += T
    axx.add_patch(Rectangle((0, y), 95, kh, fc='#d9c4a0', ec='k', lw=0.8, hatch='..')); y += kh
    for k in range(n):
        axx.add_patch(Rectangle((0, y), 95, T, fc='#f6d38b' if (k == n - 1 or not rod) else '#c8321a', ec='k', lw=0.8)); y += T
    axx.annotate('', (110, 0), (110, y), arrowprops=dict(arrowstyle='<->'))
    axx.text(115, y / 2, f'{y:.0f}', va='center', fontsize=10)
    axx.set_xlim(-10, 420); axx.set_ylim(-5, 125)
    axx.set_title(titel, fontsize=11, loc='left', fontweight='bold')
    axx.text(150, 110, txt, fontsize=10, va='top')
for i, (n, kh, ti, tx, rod) in enumerate((
        (1, 45, 'V26 nu', 'fläns 1×12×95 + kloss 45\nvind 2,21 · snö 4,12', False),
        (2, 45, 'a) ★ 2×12-fläns', '+1 lamell per fläns, samma kloss\nvind 0,90 · snö 0,99 · gavel 0,59\n≈ +3 500 kr (7 skivor + lim + skruv)', True),
        (3, 45, 'b) 3×12-fläns (gamla båge B)', '+2 lameller per fläns\nvind 0,52 · snö 0,54\n≈ +7 000 kr (14 skivor + lim + skruv)', True))):
    a2 = fig.add_axes([0.04 + i * 0.32, 0.02, 0.30, 0.25]); sek(a2, n, kh, ti, tx, rod)
fig.savefig('diagram_v26.png', dpi=110)
print('ok')
