"""3.9z R1 (REGISTRATION.md §8): a second reader, written apart from tables.py and report.py (no shared code).
It recounts from the raw rows the fall classes, the class (iii) falls' least margin and water share by phase, the turn's
median yaw rate and time to 45 deg, and the leg-wet steps by phase, then compares each with report.py's summary.json.

Usage: python3 -I r1.py <scratch> <summary.json>
"""
import json
import statistics
import sys
from collections import defaultdict

WATER = ('riderWater', 'hand')
GROUPS = [('swing', 'pitch', 'limbs'),
          ('carry', 'yawCouple', 'gyro', 'weight', 'buoyancy', 'pressure', 'suction', 'friction', 'fins', 'rails', 'froth', 'addedMass'),
          ('ankle', 'twist'), ('leg',), WATER, ('gravity',), ('assist', 'drive')]
FILES = [('C', '39w/runs/on/big_s%d.jsonl', 5, {'hisway', 'hisway:climb', 'hisway:climb1'}),
         ('S', '39x/runs/on/big_s%d.jsonl', 20, {'hisway', 'compress:straight', 'none:straight'}),
         ('T1', '39v/runs/p2/on/T1/big_s%d.jsonl', 5, {'hisway:left', 'hisway:right', 'hisway:rev', 'hisway:revR'}),
         ('T2', '39v/runs/p2/on/T2/big_s%d.jsonl', 5, {'hisway:left', 'hisway:right', 'hisway:rev', 'hisway:revR'})]


def read(path, keep):
    per = defaultdict(lambda: defaultdict(dict))
    summ = {}
    for line in open(path):
        if not line.startswith('{"kind":'):
            continue
        row = json.loads(line)
        kind = row.get('kind')
        if row.get('script') not in keep:
            continue
        if kind == 'summary':
            summ[(row['script'], row['wave'])] = row
        elif kind in ('f', 'o', 'b', 'w', 'r', 's', 'c') and row.get('tS') is not None:
            per[(row['script'], row['wave'])][int(round(row['tS'] * 60))][kind] = row
    return per, summ


def stood(step):
    fr = step.get('f')
    return fr is not None and fr['ph'] == 'standing' and fr['at'] == 1


def phase_of(setname, script, steps):
    """Phase per step index (1/60 s), by REGISTRATION.md §2, written again from the text."""
    res = {}
    idx = sorted(i for i in steps if stood(steps[i]))
    if setname in ('T1', 'T2'):
        lk = next((i for i in idx if i >= 60 and abs(steps[i]['f']['st']) == 1), None)
        for i in idx:
            res[i] = 'before' if lk is None or i < lk else ('lock' if i <= lk + 90 else 'after')
        return res, lk
    far = lambda b: b is not None and (b['fv'] == 0 or (b['aoc'] is not None and b['aoc'] >= 9))
    if setname == 'S' or script == 'hisway':
        for i in idx:
            res[i] = 'stand' if i < 60 else ('run-out' if far(steps[i].get('b')) else 'line')
        return res, None
    turned = False
    down = None
    lk = None
    for i in idx:
        sr, cr, br = steps[i].get('s'), steps[i].get('c'), steps[i].get('b')
        ph = sr['ph'] if sr else None
        mode = cr['m'] if cr else 0
        if lk is None and ph == -1 and abs(sr['st']) >= 0.999:
            lk = i
        if ph == -2:
            res[i] = 'stand'
            continue
        if mode == 2 and cr['T']:
            down = i
        name = None
        if mode == 0 and ph == -1:
            if not turned and sr['pH'] is not None and sr['pH'] >= 40:
                turned = True
            elif not turned:
                name = 'first turn'
        elif mode == 1 or (mode == 0 and ph == 1):
            name = 'up turn'
        elif mode == 0 and ph == 2:
            name = 'turn down'
        elif mode == 2 and down is not None:
            ok = cr['th'] is not None and cr['aim'] is not None and abs(cr['th'] - cr['aim']) <= 10
            if ok or (i - down) >= 72:
                down = None
            else:
                name = 'turn down'
        if name:
            if br is not None and br['fv'] == 1 and br['aoc'] is not None and 0 <= br['aoc'] < 2:
                name = 'top'
            res[i] = name
        else:
            res[i] = 'run-out' if (i >= 60 and far(br)) else 'line'
    return res, lk


def main():
    root, summ_path = sys.argv[1], sys.argv[2]
    mine = {'falls': defaultdict(int), 'drainIII': {}, 'turn': {}, 'wet': {}}
    drains = defaultdict(list)
    turns = defaultdict(list)
    wet = defaultdict(lambda: [0, 0])
    for setname, pat, n, keep in FILES:
        for seed in range(1, n + 1):
            per, summ = read(f'{root}/{pat % seed}', keep)
            for key, sm in summ.items():
                if sm.get('stand') is None:
                    continue
                steps = per.get(key, {})
                ph, lk = phase_of(setname, key[0], steps)
                fa = sm.get('fellAfterStand')
                if fa is None:
                    c = 'lasting'
                elif fa < 2.0:
                    c = '(i) take-off'
                else:
                    pre = [steps[i]['f']['vW'] for i in steps if 'f' in steps[i] and steps[i]['f']['at'] == 1 and fa - 0.6 - 1e-6 <= steps[i]['f']['tS'] <= fa - 0.3 + 1e-6]
                    if fa <= 8.0 and pre and statistics.median(pre) < 6:
                        c = '(ii) stall'
                    elif sm.get('cause') == 'balance':
                        c = '(iii) balance'
                    else:
                        c = '(iv) ' + str(sm.get('cause'))
                mine['falls'][f'{setname}|{key[0]}|{c}'] += 1
                for i, p in ph.items():
                    b = steps[i].get('b')
                    if b is None:
                        continue
                    w = wet[f'{setname}|{key[0]}|{p}']
                    w[0] += 1
                    w[1] += int(b['L5'][1] > 0.01 or b['L6'][1] > 0.01)
                if c == '(iii) balance':
                    last = max(ph)
                    win = [i for i in sorted(ph) if fa - 1.0 - 1e-9 <= steps[i]['f']['tS'] < fa - 1e-9 and steps[i]['f'].get('res') is not None]
                    if len(win) >= 2:
                        lim = steps[win[-1]]['f']['lim']
                        wl = steps[win[-1]].get('w')
                        share = None
                        if wl and wl.get('cA') is not None:
                            sgn = 1 if wl['cA'] >= 0 else -1
                            tot = defaultdict(float)
                            for j, i in enumerate(win):
                                rr = steps[i].get('r')
                                if not rr:
                                    continue
                                dt = min(steps[win[j + 1]]['f']['tS'] - steps[i]['f']['tS'], 0.02) if j + 1 < len(win) else 1 / 60
                                for src, v in (rr.get('own') or {}).items():
                                    tot[src] += sgn * v * dt
                            g = [sum(tot[s] for s in grp) for grp in GROUPS]
                            pos = sum(x for x in g if x > 0)
                            wv = g[4]
                            share = wv / pos if (pos > 0 and wv > 0) else 0.0
                        for p in (ph[last], 'all'):
                            drains[f'{setname}|{key[0]}|{p}'].append((lim, share))
                if lk is not None:
                    idx = [i for i in sorted(steps) if lk <= i <= lk + 90 and stood(steps[i])]
                    if idx and steps[idx[0]].get('o'):
                        sg = 1 if steps[lk]['f']['st'] > 0 else -1
                        yaw = statistics.median(sg * steps[i]['f']['yaw'] for i in idx)
                        h0 = steps[idx[0]]['o']['hdg']
                        climb = setname == 'C' and key[0] != 'hisway'
                        t45 = None
                        for i in idx:
                            o = steps[i].get('o')
                            if not o:
                                continue
                            if climb:
                                s = steps[i].get('s')
                                hit = s is not None and s['pH'] is not None and s['pH'] >= 40
                            else:
                                hit = sg * (((o['hdg'] - h0) + 180) % 360 - 180) >= 45
                            if hit:
                                t45 = (i - lk) / 60
                                break
                        turns[f'{setname}|{key[0]}'].append((yaw, t45))
    for k, v in drains.items():
        lim = defaultdict(int)
        for a, _ in v:
            lim[a] += 1
        sh = [s for _, s in v if s is not None]
        mine['drainIII'][k] = {'n': len(v), 'lim': dict(lim), 'ws': statistics.median(sh) if sh else None}
    for k, v in turns.items():
        t = [x for _, x in v if x is not None]
        mine['turn'][k] = {'n': len(v), 'yawMed': statistics.median(y for y, _ in v), 't45': statistics.median(t) if t else None}
    for k, (n, l) in wet.items():
        mine['wet'][k] = {'n': n, 'legs': l}
    theirs = json.load(open(summ_path))
    bad = 0
    cells = 0
    for sec in ('falls', 'drainIII', 'turn', 'wet'):
        a, b = mine[sec], theirs[sec]
        for k in sorted(set(a) | set(b)):
            x, y = a.get(k), b.get(k)
            if sec == 'falls' and (x or 0) == 0 and (y or 0) == 0:
                continue
            cells += 1
            same = x == y
            if not same and isinstance(x, dict) and isinstance(y, dict):
                same = all((abs(x[z] - y[z]) < 1e-6 if isinstance(x[z], float) and isinstance(y.get(z), float) else x[z] == y.get(z)) for z in x) and set(x) == set(y)
            if not same:
                bad += 1
                print(f'DIFFER {sec} {k}: r1 {x} | tables {y}')
    print(f'R1: {cells} cells compared, {bad} differ')


if __name__ == '__main__':
    main()
