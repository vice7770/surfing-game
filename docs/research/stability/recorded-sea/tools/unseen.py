"""The unseen seas' lines (SEARCH.md section 19), each with its numbers and whether it is met. Read only.

usage: unseen.py <root> <control> <arm,arm,...> <seeds>      for one stance's rides: <root>/<arm>/<T1|T2|C>/big_s<seed>.jsonl
"""
import os, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rides import load, line, med, turned  # noqa: E402

root, control, arms, seeds = sys.argv[1], sys.argv[2], sys.argv[3].split(','), [int(v) for v in sys.argv[4].split(',')]
G = ('T1', 'T2', 'C')
C = load(root, control, seeds, G)
c = line(control, C)
print(f"{root}, seas {sys.argv[4]}: {c['rides']} rides an arm; {control}: balance {c['balance']}, run-aways {c['runaway']}, before 2 s {c['take-off']}, stalls {c['stall']}, other {c['other']}, lasting {c['lasting']}")


def tell(ok, text):
    print(f"  {'met   ' if ok else 'MISSED'} {text}")


for a in arms:
    A = load(root, a, seeds, G)
    if set(A) != set(C):
        print(a, 'has other rides than the control:', len(set(A) ^ set(C)))
    d = line(a, A, C)
    print(f"{a}: balance {d['balance']}, run-aways {d['runaway']}, before 2 s {d['take-off']}, stalls {d['stall']}, other {d['other']}, lasting {d['lasting']}; balance falls by drive {d['balance by drive']}")
    tell(d['balance'] * 3 <= c['balance'] * 2, f"balance falls {c['balance']} -> {d['balance']} (at most two thirds: {c['balance'] * 2 / 3:.1f})")
    tell(d['runaway'] * 2 <= c['runaway'], f"run-aways {c['runaway']} -> {d['runaway']} (at most half: {c['runaway'] / 2:.1f})")
    tell(d['take-off'] <= c['take-off'] + 3, f"before 2 s {c['take-off']} -> {d['take-off']} (at most 3 more)")
    tell(d['lasting'] >= c['lasting'] - 3, f"lasting 8 s {c['lasting']} -> {d['lasting']} (at most 3 fewer)")
    for g, nm in (('T1', '+1.0'), ('T1', '+1.5'), ('T1', 'rel+1'), ('T2', '+1.0'), ('T2', '+1.5')):
        m, n, up = d[f'{g} {nm}']
        tell(m >= 0 and up * 3 >= n * 2, f"{g} {nm}: {m:+.2f} deg, further on {up} of {n}")
    m, n, up = d['T2 rel+1']
    print(f"  told   T2 1 s after the release: {m:+.2f} deg, further on {up} of {n}")
    for t in (2.0, 3.0):
        P = []
        for k in A:
            if k[0] not in ('T1', 'T2') or k[1] not in ('left', 'right'):
                continue
            x, z = A[k], C[k]
            if x.P is None or z.P is None:
                continue
            i, j = x.P + round(t * 60), z.P + round(t * 60)
            if len(x.v) > i and len(z.v) > j:
                P.append(x.v[i] - z.v[j])
        if P:
            tell(abs(med(P)) <= 0.2, f"speed {t:.0f} s after the stick: {med(P):+.2f} m/s on {len(P)} turns")
    print(f"  told   first 5 deg {d['T1 5 deg']}, climb's 30 deg {d['climb 30 deg']}, ends 0.25 s or more sooner {d['sooner']}, later {d['later']}, moves {d['moves']}")
