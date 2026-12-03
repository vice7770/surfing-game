"""3.8w question 3 (REGISTRATION.md §8): `big:s3:w6:compress:left` under A0, U3 (= P in Compress), Ad, Pd.
The state, the commands and the two attributions in 0.1 s bins from tS 1.0 to each ride's fall (or 3.5 s)."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from rows import fall
from sets import get
from swing import ankle_cmd, WATER_DK, PASSIVE_DK, COMMAND_DK
RID = sys.argv[1] if len(sys.argv) > 1 else 'big:s3:w6:compress:left'
T0, T1 = 1.0, float(sys.argv[2]) if len(sys.argv) > 2 else 3.5
rides = {}
for name in ('U-b1', 'V-b1'):
    bn, base, an, armr, legs = get(name)
    rides[bn], rides[an] = base[RID], armr[RID]
for lab, rd in rides.items():
    L = rd.label
    print(f'{lab}: {"falls %.2f (%s), lowest reserve %s" % (L["fellAt"], L["cause"], L.get("lowest")) if L.get("fell") else "lasts, lowest reserve %s" % L.get("lowest")}')
def binrow(rd, a, b):
    ns = [n for n in range(a, b) if n in rd.fr and all(k in rd.fr[n] for k in 'fow')]
    if not ns:
        return None
    sd = rd.sd
    m = lambda f: sum(f(n) for n in ns) / len(ns)
    o = lambda k: m(lambda n: sd * rd.fr[n]['o'][k])
    w = lambda k: m(lambda n: sd * rd.fr[n]['w'][k])
    out = {'yaw': m(lambda n: sd * rd.fr[n]['f']['yaw']), 'roll': o('roll'), 'rail': o('rail'), 'bank': o('bank'), 'ask': o('ask'), 'pM': o('pM'),
           'aRest': w('aRest') * 57.2958, 'aT': w('aT'), 'hips': o('tw'), 'M': m(lambda n: -sd * rd.fr[n]['w']['qRid']), 'vS': m(lambda n: rd.fr[n]['o']['vS']),
           'res': m(lambda n: rd.fr[n]['f'].get('res') or 0),
           'yWAT': m(lambda n: sd * sum(rd.fr[n]['w'][k] for k in ('yP', 'yB', 'ySuc', 'yFr', 'yRail', 'yFin', 'yAm', 'yRad', 'yBed', 'yFro', 'yGy'))),
           'yFoil': w('yRail') + w('yFin'), 'twAct': w('twAct'), 'twT': w('twT')}
    whole = [n for n in ns if 'r' in rd.fr[n] and rd.fr[n]['r']['apt'] == 0]
    if whole:
        ac = ankle_cmd(rd, whole)
        dk = lambda n, k: rd.fr[n]['r']['dk'].get(k, 0.0)
        mm = lambda f: sum(f(n) for n in whole) / len(whole)
        out['dWAT'] = mm(lambda n: sd * sum(dk(n, k) for k in WATER_DK))
        out['dPAS'] = mm(lambda n: sd * (sum(dk(n, k) for k in PASSIVE_DK) + dk(n, 'ankle') - ac[n]))
        out['dCMD'] = mm(lambda n: sd * (sum(dk(n, k) for k in COMMAND_DK) + ac[n]))
        out['dT'] = mm(lambda n: sd * rd.fr[n]['r']['dkT'])
    return out
keys = ('yaw', 'roll', 'rail', 'bank', 'ask', 'pM', 'M', 'aRest', 'aT', 'hips', 'twAct', 'yWAT', 'yFoil', 'dT', 'dWAT', 'dPAS', 'dCMD', 'vS', 'res')
print('\nbin (s)   ' + ' | '.join(f'{lab:^47s}' for lab in rides))
for k in keys:
    pass
a = round(T0 * 60)
while a < round(T1 * 60):
    b = a + 6
    cells = {lab: binrow(rd, a, b) for lab, rd in rides.items()}
    print(f'\n{a/60:.1f}-{b/60:.1f}')
    for k in keys:
        print(f'  {k:6s}' + ''.join(f' {lab}:{"   -   " if not c or c.get(k) is None else format(c[k], "+8.1f" if k not in ("res", "aRest") else "+8.2f")}' for lab, c in cells.items()))
    a = b
# the first bin where the two pairs' differences part in sign on a group
print('\nthe pairs: (Pd - Ad) and (U3 - A0), by bin; the first bin where they part in sign by more than 2 units on each side')
a = round(T0 * 60)
seen = set()
while a < round(T1 * 60):
    b = a + 6
    c = {lab: binrow(rd, a, b) for lab, rd in rides.items()}
    if all(c.values()):
        for k in ('dCMD', 'dPAS', 'dWAT', 'dT', 'yWAT', 'twAct', 'M', 'pM', 'aRest', 'roll', 'bank', 'yaw'):
            if any(c[x].get(k) is None for x in c):
                continue
            d1, d2 = c['Pd'][k] - c['Ad'][k], c['U3'][k] - c['A0'][k]
            if k not in seen and d1 * d2 < 0 and abs(d1) > 2 and abs(d2) > 2:
                seen.add(k)
                print(f'  {a/60:.1f}-{b/60:.1f} {k}: Pd-Ad {d1:+.1f}, U3-A0 {d2:+.1f}')
    a = b
