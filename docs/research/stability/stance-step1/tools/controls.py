"""Stance step 1: R1 (an arm's rows equal the control's before the press, `mK` left out) and the one-ride check (T1 left,
T2 left and :rev are one ride until tS 2.0; right with :revR), REGISTRATION.md §3 and §8. Text comparison of raw lines.
usage: python3 -I controls.py <runs root> <seeds, 1-5> [arm,arm...]"""
import re
import sys
from collections import defaultdict

ROOT, SPAN = sys.argv[1:3]
ARMS = sys.argv[3].split(',') if len(sys.argv) > 3 else ['moment', 'height']
a, b = map(int, SPAN.split('-'))
HEAD = re.compile(r'^\{"kind":"(\w+)".*?"script":"([^"]+)","wave":(\d+)')
TS = re.compile(r'"tS":(-?[\d.]+)')
ST = re.compile(r'"st":(-?[\d.]+)')


def rows(path):
    """{(script, wave): {kind: [(tS or None, line)]}} and the press (the first standing f row with a stick)."""
    R, P = defaultdict(lambda: defaultdict(list)), {}
    for line in open(path):
        m = HEAD.match(line)
        if not m:
            continue
        kind, key = m[1], (m[2], int(m[3]))
        t = TS.search(line[:160])
        t = float(t[1]) if t else None
        if kind == 'f' and key not in P and '"ph":"standing","at":1' in line and float(ST.search(line)[1]) != 0:
            P[key] = t
        R[key][kind].append((t, re.sub(r'"mK":[\d.]+,', '', line) if kind == 'o' else line))
    return R, P


def before(R, key, lim, strip=False):
    out = []
    for kind in sorted(R[key]):
        for t, line in R[key][kind]:
            if t is not None and t < lim - 1e-6:
                out.append(re.sub(r'"script":"[^"]+",', '', line) if strip else line)
    return out


bad = 0
for s in range(a, b + 1):
    files = {}
    for sub in ('T1', 'T2', 'C'):
        for arm in ['on'] + ARMS:
            files[(sub, arm)] = rows(f'{ROOT}/{"C/" + arm if sub == "C" else "T/" + arm + "/" + sub}/big_s{s}.jsonl')
        C, PC = files[(sub, 'on')]
        for arm in ARMS:
            A, PA = files[(sub, arm)]
            n = diff = rides = 0
            for key in C:
                if not C[key].get('f'):
                    continue
                rides += 1
                lim = PC.get(key, 1e9)
                if PA.get(key) != PC.get(key):
                    diff += 1
                    print('   press differs', s, sub, arm, key, PC.get(key), PA.get(key))
                x, y = before(C, key, lim), before(A, key, lim)
                n += len(x)
                x += [q for _, q in C[key]['stand']]
                y += [q for _, q in A[key]['stand']]
                d = sum(p != q for p, q in zip(x, y)) + abs(len(x) - len(y))
                diff += d
                if d:
                    print('   differs', s, sub, arm, key, next(((p[:300], q[:300]) for p, q in zip(x, y) if p != q), 'length'))
            bad += diff
            print(f'R1 s{s} {sub} {arm}: {rides} stands, {n} rows before the press, {diff} differ')
    for arm in ['on'] + ARMS:
        n = diff = 0
        T1, T2 = files[('T1', arm)][0], files[('T2', arm)][0]
        for key in T2:
            if not T2[key].get('f'):
                continue
            x = before(T2, key, 2.0 - 1 / 120, True)
            for other in (key[0], key[0].replace('left', 'rev') if 'left' in key[0] else key[0].replace('right', 'revR')):
                y = before(T1, (other, key[1]), 2.0 - 1 / 120, True)
                n += len(x)
                diff += sum(p != q for p, q in zip(x, y)) + abs(len(x) - len(y))
        bad += diff
        print(f'one ride until tS 2.0, s{s} {arm}: {n} rows, {diff} differ')
print('ALL EQUAL' if bad == 0 else f'{bad} DIFFER')
