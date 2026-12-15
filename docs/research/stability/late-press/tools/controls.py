"""The controls of REGISTRATION.md §4 (R0, R1, R2) and L3, on the rows as text. Read only.
usage: python3 -I controls.py <runs> <3.9z phase 2's T1 folder> <seed> [<seed> ...]      (rows: <runs>/{off,on,today}/big_s<seed>.jsonl)"""
import json
import os
import re
import sys
from collections import Counter, defaultdict

runs, old = sys.argv[1:3]
seeds = [int(x) for x in sys.argv[3:]]
TAG = re.compile(r'^\{"kind":"(\w+)","script":"([^"]+)","wave":(\d+),(?:"t":[-\d.]+,)?(?:"tS":([-\d.]+))?')
HEAD = ('control', 'built', 'weights', 'done')
LATE = {'m05': -3, 'p05': 3, 'p10': 6, 'p20': 12}
bad = []


def rides(path):
    """(script, wave) -> [(kind, tS or None, line)], and the head rows."""
    out, head = defaultdict(list), {}
    for line in open(path):
        m = TAG.match(line)
        if m:
            out[(m[2], int(m[3]))].append((m[1], None if m[4] is None else float(m[4]), line))
        elif line.startswith('{"kind":"summary"'):
            r = json.loads(line)
            out[(r['script'], r['wave'])].append(('summary', None, line))
        else:
            r = json.loads(line)
            head.setdefault(r['kind'], r)
            if r['kind'] not in HEAD:
                bad.append(f'unread row kind {r["kind"]} in {path}')
    return out, head


def check(ok, text):
    print(('pass  ' if ok else 'FAIL  ') + text)
    if not ok:
        bad.append(text)


def same(a, b, pick):
    n = d = 0
    for k in sorted(set(a) | set(b)):
        if not pick(k[0]):
            continue
        x, y = [l for _, _, l in a.get(k, [])], [l for _, _, l in b.get(k, [])]
        n += max(len(x), len(y))
        d += sum(p != q for p, q in zip(x, y)) + abs(len(x) - len(y))
    return n, d


for s in seeds:
    f = f'big_s{s}.jsonl'
    A = {a: rides(f'{runs}/{a}/{f}') for a in ('off', 'on')}
    off, on = A['off'][0], A['on'][0]
    print(f'--- seed {s}: {len({w for _, w in off})} waves, {sum(1 for k, v in off.items() if any(x[0] == "stand" for x in v))} rides with a stand, an arm')
    # R2, the switches built.
    for a in ('off', 'on'):
        sw = A[a][1]['built']['switches']
        odd = {k: v['built'] for k, v in sw.items() if v['built'] != v['asked']}
        opts = A[a][1]['control']['riderOptions']
        check(opts.get('bothHeld') == 'deeper' and opts.get('lateDip') == ('on' if a == 'on' else None) and 'deepen' not in opts and opts.get('reverseDip') == 'sink-pace-compress',
              f's{s} R2 {a}: bothHeld {opts.get("bothHeld")}, lateDip {opts.get("lateDip")}, deepen {opts.get("deepen")}, reverseDip {opts.get("reverseDip")}; asked but not in the config: {odd}')
    # R0: his way reversed against 3.9z phase 2's rows.
    o = rides(f'{old}/{f}')[0]
    for a in ('off', 'on'):
        for d in ('hisway:rev', 'hisway:revR'):
            n, df = same(o, A[a][0], lambda x: x == d)
            check(n > 0 and df == 0, f's{s} R0 {a} {d}: {n} rows against 3.9z phase 2, {df} differ')
    # L3, the second half: R2 down before the crossing, on = off. (His way holds it throughout.)
    n, df = same(off, on, lambda x: x.startswith('hisway') or ':m05:' in x)
    check(n > 0 and df == 0, f's{s} L3 on = off, the drives with R2 down before the crossing: {n} rows, {df} differ')
    # L3, the first half: off = today's source.
    t = f'{runs}/today/{f}'
    if os.path.exists(t) and os.path.getsize(t):
        T = rides(t)[0]
        n, df = same(T, off, lambda x: True)
        check(n > 0 and df == 0, f's{s} L3 off = today (b4a0dd21), every drive: {n} rows, {df} differ')
    # R1 and R2, by late drive.
    for held in ('l2', 'r2'):
        for at, k in LATE.items():
            c = Counter()
            first = Counter()
            for key in sorted(off):
                p = key[0].split(':')
                if p[0] != 'late' or p[1] != held or p[2] != at or not any(x[0] == 'stand' for x in off[key]):
                    continue
                c['rides'] += 1
                press = {}
                for a, R in (('off', off), ('on', on)):
                    X = P = start = None
                    co = None
                    side = 0
                    st = {}
                    for kind, ts, line in R[key]:
                        if kind == 'f':
                            r = json.loads(line)
                            if r['st'] and not side:
                                side = r['st']
                            elif r['st'] and r['st'] == -side and X is None:
                                X = ts
                        elif kind == 'x':
                            r = json.loads(line)
                            if co == 0 and r['co'] > 0 and ts > 1.0:
                                P = ts
                            co = r['co']
                        elif kind == 'o':
                            rv = json.loads(line)['rv']
                            if rv['low'] > 0 and start is None:
                                start = ts
                    press[a] = (X, P, start)
                X, P, _ = press['off']
                if X is None:
                    c['fell before the crossing'] += 1
                    continue
                c['up at the crossing'] += 1
                if P is None:
                    c['fell before the press'] += 1
                    continue
                c['up at the press'] += 1
                c[f'pressed {round((P - X) * 60)} steps'] += 1
                for a in ('off', 'on'):
                    x, p, st = press[a]
                    if st is not None:
                        c[f'{a} starts'] += 1
                        c[f'{a} starts {round((st - x) * 60)} steps after the crossing'] += 1
                # R1: every row before the press, as text.
                x = [l for _, ts, l in off[key] if ts is not None and ts < P - 1e-6]
                y = [l for _, ts, l in on[key] if ts is not None and ts < P - 1e-6]
                c['R1 rows'] += len(x)
                c['R1 differ'] += sum(p != q for p, q in zip(x, y)) + abs(len(x) - len(y))
                fd = next((ts for (_, ts, l), (_, _, m) in zip(off[key], on[key]) if l != m and ts is not None), None)
                first['none' if fd is None else round((fd - P) * 60)] += 1
            up = c['up at the press']
            want = {'off': 0 if k > 0 else c['off starts'], 'on': up if k > 0 else c['off starts']}
            # The stick's own clock can cross one step late (2.0 s in floating point), so a press before it is 3 or 4 steps early.
            ok = c['R1 differ'] == 0 and c[f'pressed {k} steps'] + (c['pressed -4 steps'] if k < 0 else 0) == up and c['off starts'] == want['off'] and c['on starts'] == want['on']
            if k > 0:
                ok = ok and c[f'on starts {k} steps after the crossing'] == up
            else:
                # A ride can fall on the crossing step itself, before its `o` row.
                ok = ok and up - 1 <= c['off starts'] == c['off starts 0 steps after the crossing'] <= up
            check(ok, f's{s} R1, R2 {held} {at}: ' + ', '.join(f'{a} {b}' for a, b in c.items()) + f'; first row that differs, steps from the press: {dict(first)}')
print('ALL CONTROLS PASS' if not bad else f'{len(bad)} FAILED')
