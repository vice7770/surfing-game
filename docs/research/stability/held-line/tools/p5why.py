"""3.9q phase 5: why regress.py's three 'sooner' falls and its reserve drops on hw (F11, F13 against A0). Read only.

usage: python3 -I p5why.py <runs dir, e.g. <scratch>/39q/runs/p5>

Part 1, the three rides regress.py lists as a balance fall 0.25 s or more sooner (seed 1, waves 6 and 11): every 0.25 s
from tS 1.0, for A0 / F11 / F13, the ground speed (o.vS), the speed the balance designs at (b.kSp), the rail and the
body's bank (o.rail, o.bank, deg), the heading (o.hdg) and the stick (o.ask). The pushed rows act only above 9 m/s.
Part 2, the rides whose lowest standing reserve (f.res) dropped by more than 0.10 (regress.py's count): the lowest reserve
and its time in each, and each ride's end (rides.jsonl).
"""
import collections
import json
import sys

root = sys.argv[1]
print('#### Part 1: the three sooner falls (A0 | F11 | F13)\n')
for (seed, wave, script) in [(1, 6, 'hisway:left'), (1, 6, 'hisway:rev'), (1, 11, 'hisway:left')]:
    print(f"\n== s{seed} w{wave} {script}  (tS | v ground, k design speed, r rail, b bank, h heading, st stick)")
    rows = {}
    for arm in ('A0', 'F11', 'F13'):
        O, B = {}, {}
        for line in open(f'{root}/hw/{arm}/big_s{seed}.jsonl'):
            if f'"script":"{script}"' not in line or f'"wave":{wave},' not in line: continue
            d = json.loads(line)
            if d['kind'] == 'o': O[round(d['tS'] * 60)] = d
            elif d['kind'] == 'b' and 'kSp' in d: B[round(d['tS'] * 60)] = d
        rows[arm] = (O, B)
    for t in range(60, 400, 15):
        cells = []
        for arm in ('A0', 'F11', 'F13'):
            O, B = rows[arm]
            o, b = O.get(t), B.get(t)
            cells.append('-' if o is None else f"v{o['vS']:5.2f} k{(b or {}).get('kSp', float('nan')):5.2f} r{o['rail']:6.1f} b{o['bank']:6.1f} h{o['hdg']:6.2f} st{o.get('ask',0):5.2f}")
        if all(c == '-' for c in cells): break
        print(f'{t/60:5.2f} | ' + ' | '.join(cells))

print('\n#### Part 2: the lowest reserve down by more than 0.10\n')
def load(arm):
    lab, sea, minres, at = {}, {}, collections.defaultdict(lambda: 9), {}
    for l in open(f'{root}/hw/{arm}/rides.jsonl'):
        r = json.loads(l); _, sd, wv, sc = r['id'].split(':', 3); lab[(int(sd[1:]), int(wv[1:]), sc)] = r
    for s in (1, 2, 3):
        for l in open(f'{root}/hw/{arm}/big_s{s}.jsonl'):
            if l.startswith('{"kind":"f"'):
                r = json.loads(l)
                if r.get('ph') != 'standing' or r.get('res') is None: continue
                k = (s, r['wave'], r['script'])
                if r['res'] < minres[k]: minres[k] = r['res']; at[k] = r['tS']
            elif l.startswith('{"kind":"summary"'):
                r = json.loads(l); sea[(s, r['wave'], r['script'])] = r.get('standSea')
    return lab, sea, minres, at
A0 = load('A0')
for arm in ('F11', 'F13'):
    A = load(arm); up = down = 0
    for k in sorted(A[0]):
        if k not in A0[0] or A[1].get(k) != A0[1].get(k) or not (A[0][k]['stood'] and A0[0][k]['stood']): continue
        if A[2][k] < 9 and A0[2][k] < 9:
            d = A[2][k] - A0[2][k]
            if d < -0.10:
                a, b = A[0][k], A0[0][k]
                print(f"{arm} {k}: min reserve {A0[2][k]:.2f} at tS {A0[3][k]:.2f} -> {A[2][k]:.2f} at tS {A[3][k]:.2f}; ends A0 {'fell %.2f' % b['fellAt'] if b['fell'] else 'held'} / arm {'fell %.2f' % a['fellAt'] if a['fell'] else 'held'}")
            if d > 0.10: up += 1
    print(f'{arm}: rides whose lowest reserve rose by more than 0.10: {up}')
