"""3.8c (Q2): the lever. Per frame over the steer (tS 1.25-2.25, attached, standing), toward the steer:
 - the rider's roll moment on the board, M = -g*qRid (N*m, puts the inside rail down);
 - the load times the CoM's offset inside the felt vertical, lL*cPA (N*m), and the ankle torque aT;
 - the lean inside the felt vertical as an angle, e = atan(cPA/cH) (deg), and in metres, cPA;
 - the hull: rail against M, binned by M, per stance (is the board's answer to the same moment the same?).
usage: lever.py <run dir>
"""
import math
import statistics as st
import sys

sys.path.insert(0, __file__.rsplit('/', 1)[0])
from load import load_set  # noqa: E402

D = 180 / math.pi
run = sys.argv[1]
rides, _, _ = load_set(run)


def frames(stance, t0=1.25, t1=2.25):
    for k, fr in rides.items():
        sc = k[1]
        if sc.split(':')[0] != stance or sc.split(':')[1] not in ('left', 'right'):
            continue
        g = 1 if sc.endswith(':left') else -1
        for x in fr:
            if x.get('at') != 1 or x.get('ph') != 'standing' or 'qRid' not in x or 'rBank' not in x:
                continue
            if not (t0 <= x['tS'] < t1):
                continue
            yield k, g, x


def lsq(xs, ys):
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    sxx = sum((a - mx) ** 2 for a in xs)
    sxy = sum((a - mx) * (b - my) for a, b in zip(xs, ys))
    syy = sum((b - my) ** 2 for b in ys)
    b = sxy / sxx
    return b, my - b * mx, sxy / math.sqrt(sxx * syy)


print(f'# {run}: tS 1.25-2.25, every attached standing frame of the 36 turns per stance\n')
print('| stance | frames | M = rider roll moment (med) | lL*cPA (med) | slope M on lL*cPA (r) | aT (med) | slope M on aT (r) | e = lean in felt vertical, deg (med) | cPA m (med) | cH m (med) | lL N (med) |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for stance in ('none', 'compress', 'crouch'):
    M, P, A, E, C, H, L = [], [], [], [], [], [], []
    for k, g, x in frames(stance):
        M.append(-g * x['qRid'])
        P.append(x['lL'] * g * x['cPA'])
        A.append(g * x['aT'])
        E.append(math.atan2(g * x['cPA'], x['cH']) * D)
        C.append(g * x['cPA'])
        H.append(x['cH'])
        L.append(x['lL'])
    b1, a1, r1 = lsq(P, M)
    b2, a2, r2 = lsq(A, M)
    print(f'| {stance} | {len(M)} | {st.median(M):.1f} | {st.median(P):.1f} | {b1:.2f} ({r1:.2f}) | {st.median(A):.1f} | {b2:.2f} ({r2:.2f}) | {st.median(E):.2f} | {st.median(C):.3f} | {st.median(H):.3f} | {st.median(L):.0f} |')

print('\n## The hull: the rail (deg) for the rider\'s roll moment M, binned; median rail (n) per stance, speeds 8.5-10.5 m/s\n')
bins = [(0, 20), (20, 40), (40, 60), (60, 80), (80, 100), (100, 130)]
print('| M bin N*m | ' + ' | '.join(['tall', 'Compress', 'Crouch']) + ' |')
print('| --- | --- | --- | --- |')
for lo, hi in bins:
    cells = []
    for stance in ('none', 'compress', 'crouch'):
        r = [g * x['rail'] for k, g, x in frames(stance, 1.0, 2.5) if lo <= -g * x['qRid'] < hi and 8.5 <= x['vW'] < 10.5]
        cells.append(f'{st.median(r):.1f} ({len(r)})' if r else '')
    print(f'| {lo}-{hi} | ' + ' | '.join(cells) + ' |')

print('\n## The lean in the felt vertical: the median e (deg) and cPA (m) per 0.25 s window, per stance\n')
wins = [(1.0, 1.25), (1.25, 1.5), (1.5, 1.75), (1.75, 2.0), (2.0, 2.25)]
print('| stance | ' + ' | '.join(f'{a}-{b}: e deg / cPA m / cH m' for a, b in wins) + ' |')
print('| --- |' + ' --- |' * len(wins))
for stance in ('none', 'compress', 'crouch'):
    cells = []
    for a, b in wins:
        E = [math.atan2(g * x['cPA'], x['cH']) * D for k, g, x in frames(stance, a, b)]
        C = [g * x['cPA'] for k, g, x in frames(stance, a, b)]
        H = [x['cH'] for k, g, x in frames(stance, a, b)]
        cells.append(f'{st.median(E):.2f} / {st.median(C):.3f} / {st.median(H):.2f}')
    print(f'| {stance} | ' + ' | '.join(cells) + ' |')
