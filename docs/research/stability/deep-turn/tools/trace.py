"""Round B: one ride's last seconds, step by step (a look, deciding nothing).
usage: DT1=<round scratch> python3 -I trace.py <old|new> <set> <seed> <script> <wave> [from tS] [to tS] [every n steps]
Angles in deg, the turn's sign (sg = the sign of the body's lean at its largest); moments N m, + into the turn."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from load import load
src, name, seed, script, wave = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4], int(sys.argv[5])
R = load(src, name, (seed,))
e = R[(name, seed, script, wave)]
t0 = float(sys.argv[6]) if len(sys.argv) > 6 else 0; t1 = float(sys.argv[7]) if len(sys.argv) > 7 else 99; ev = int(sys.argv[8]) if len(sys.argv) > 8 else 3
o = e['o']; ks = [k for k in sorted(o) if t0 <= o[k]['tS'] <= t1]
sg = 1 if max((o[k]['bank'] for k in ks), key=abs) > 0 else -1
print('summary', e['s_'], 'sg', sg)
print('   tS  st   ask  rBank  bank  bRate  deck  dRate  rail sRail  aRaw aRest aSat   uA  | yaw    vW  | qRid   qB    qP   qAm  qRad  qFin qRail  qSuc  qTot |  aT   swT |  mg   res lim | cA    cSA   cM')
for k in ks[::ev]:
    r = o[k]; f = e['f'].get(k, {}); w = e['w'].get(k, {})
    dr = (o[k + 1]['roll'] - o[k - 1]['roll']) * 30 * sg if k + 1 in o and k - 1 in o else float('nan')
    q = lambda m: -sg * w.get(m, float('nan'))
    print(f"{r['tS']:5.2f} {sg * f.get('st', 0):4.1f} {sg * r['ask']:5.1f} {sg * r['rBank']:5.1f} {sg * r['bank']:5.1f} {sg * r['bankRate']:6.1f} {sg * r['roll']:5.1f} {dr:6.1f} {sg * r['rail']:5.1f} {r['sRail']:5.1f} {sg * r['aRaw']:5.2f} {sg * r['aRest']:5.2f} {r['aSat']:3d} {-sg * r['uA']:5.2f} | {sg * f.get('yaw', 0):5.1f} {f.get('vW', 0):5.1f} | "
          f"{q('qRid'):5.0f} {q('qB'):5.0f} {q('qP'):5.0f} {q('qAm'):5.0f} {q('qRad'):5.0f} {q('qFin'):5.0f} {q('qRail'):5.0f} {q('qSuc'):5.0f} {q('qTot'):5.0f} | {sg * w.get('aT', 0):5.0f} {sg * w.get('swT', 0):4.0f} | {f.get('mg', 0):4.2f} {f.get('res', 0):4.2f} {str(f.get('lim'))[:4]:4} | {sg * w.get('cA', 0):5.2f} {sg * w.get('cSA', 0):5.2f} {w.get('cM', 0):5.2f}")
