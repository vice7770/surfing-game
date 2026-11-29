"""3.6r: the gate's summary table per arm, stance and speed, with the binding check(s) at each failing point, from the
gate reader's JSON (`gate.ts`). For the per-stance filter sets, each stance's rows come from its own set's run.

    python3 table.py <gate dir> > results/gate-table.md
"""
import json, math, sys
d = sys.argv[1]
D = 180 / math.pi
def rows(fn):
    return {(r['stance'], r['v']): r for r in json.load(open(fn))['rows']}
def zt(z):
    return f"{z['damping']:.4f}" + ('' if z['maxRadius'] < 1 else f" (|z| {z['maxRadius']:.4f})")
def why(r):
    c, out = r['checks'], []
    if not c['c1a']: out.append(f"1a ζ {zt(r['z1a'])}")
    if not c['c1b']:
        s = f"1b ζ {zt(r['z1b'])}"
        if 'z1bQ' in r: s += f", on Q {zt(r['z1bQ'])}"
        out.append(s)
    if not c['c2']: out.append(f"2 ζ {zt(r['z2'])}")
    if not c['c3l']: out.append(f"3 lean {r['run3']['bank']['0.5'] - r['t3']['bank']['0.5']:+.3f}°")
    if not c['c3h']: out.append(f"3 heading {r['run3']['head']['1.0'] - r['t3']['head']['1.0']:+.3f}°")
    if not c['c3w']: out.append(f"3 wrong way {r['run3']['minHead05'] - r['t3']['minHead05']:+.2f}°")
    for k, name, key in (('c4a', 'ankle', 'clampTicks'), ('c4t', 'twist', 'twistClampTicks'), ('c4f', 'feet', 'overBound')):
        if not c[k]:
            out.append(f"4 {name} {r['run3'][key]}/{r['run4'][key]} ({r['t3'][key]}/{r['t4'][key]})")
    if not c['c5']:
        a = r['aim']
        out.append(f"5 aim {'ankle %.3f rad' % a['ua'] if not a['ankleOk'] else ''}{'feet %.2f' % (abs(a['T']) / a['B']) if not a['feetOk'] else ''}")
    return '; '.join(out) if out else 'passes'
arms = [
    ('today\'s design (the control)', {s: f'{d}/today.json' for s in ('tall', 'Compress', 'tuck')}),
    ('`picture`', {s: f'{d}/picture.json' for s in ('tall', 'Compress', 'tuck')}),
    ('`rail` (judged at Compress only)', {'Compress': f'{d}/rail.json'}),
    ('`filter` A1 (one set), closest', {s: f'{d}/filter/A1.json' for s in ('tall', 'Compress', 'tuck')}),
    ('`filter` A2 (a set per stance): closest / closest / chosen passer', {'tall': f'{d}/filter/A2-tall.json', 'Compress': f'{d}/filter/A2-Compress.json', 'tuck': f'{d}/filter/A2-tuck.json'}),
    ('`filter` B (+ the LQR\'s weights, labelled): closest / closest / chosen passer', {'tall': f'{d}/filter/B-tall.json', 'Compress': f'{d}/filter/B-Compress.json', 'tuck': f'{d}/filter/B-tuck.json'}),
]
print('| arm | stance, speed | verdict: the binding check(s) (arm − today\'s; check 4 as arm on today\'s / on R1 (today\'s)) |')
print('| --- | --- | --- |')
for name, files in arms:
    npass = ntot = 0
    for st in ('tall', 'Compress', 'tuck'):
        if st not in files:
            continue
        rs = rows(files[st])
        for v in (6, 7, 8, 9.5):
            r = rs[(st, v)]
            ntot += 1; npass += r['pass']
            print(f"| {name} | {st} {v} | {why(r)} |")
    print(f"| **{name}** | **{npass} of {ntot} pass** | |")
