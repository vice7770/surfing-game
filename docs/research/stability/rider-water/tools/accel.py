"""3.9z phase 2, added after the first read of the split (not registered): who accelerates across, the body or the board?

The registered parts (a) and (b1) are the body's and the board's across velocities in the board's own axes. Those axes
turn with the board, so when both travel at ~10 m/s, a yaw of the board changes both by the same amount with opposite
signs in the split: the (a)/(b1) shares partly measure the board's heading. This reader takes that out. Along the
board's instantaneous across axis x, the world acceleration of a velocity v held in board axes is dv_x/dt + (w x v)_x
(w the board's angular velocity, the cp row's wB). It sums that over a window for the body (vB) and the board's centre of
mass (vC), in the fall's sense sigma (+ toward the side the rider falls):
  body  = + sigma * sum (dvB_x + (w x vB)_x dt)      the body driven toward the fall side
  board = - sigma * sum (dvC_x + (w x vC)_x dt)      the board driven away from it (out from under the rider)
The across axis itself turns with the board. The growth of the body's speed against the board's centre along it
is body + board + turn, with turn = - sigma * sum (w x (vB - vC))_x dt: the relative velocity the body already has,
along the board and up, turned into the across axis as the board yaws and rolls. The identity is checked on every
fall. The swings at the feet are left out (split.py's (b2)-(b4)), and the projection along the felt vertical is not
applied here.

Usage: python3 -I accel.py <scratch> <falls.jsonl>
"""
import json
import os
import statistics as st
import sys

root, falls = sys.argv[1], sys.argv[2]
PAT = {'C': '39z/p2/runs/C/on/big_s{}.jsonl', 'T1': '39z/p2/runs/T/on/T1/big_s{}.jsonl', 'T2': '39z/p2/runs/T/on/T2/big_s{}.jsonl'}
F = [json.loads(l) for l in open(falls)]
worst = 0.0
need = {}
for r in F:
    need.setdefault((r['set'], r['seed']), {})[(r['script'], r['wave'])] = r
for (s, seed), R in need.items():
    rows = {k: {} for k in R}
    for line in open(os.path.join(root, PAT[s].format(seed))):
        if not line.startswith('{"kind":"cp"'):
            continue
        d = json.loads(line)
        k = (d['script'], d['wave'])
        if k in rows:
            rows[k][round(d['tS'], 4)] = d
    for k, r in R.items():
        ts = sorted(rows[k])
        fa, sg = r['fa'], r['sigma']
        on = fa - 1.5 + 0.1 * r['onset'] if r['onset'] is not None else fa - 0.1
        out = {}
        for nm, a in (('onset', on), ('half', fa - 0.5), ('full', fa - 1.5)):
            body = board = turn = direct = 0.0
            for t0, t1 in zip(ts, ts[1:]):
                if t0 < a - 1e-9 or t1 >= fa - 1e-9 or t1 - t0 > 0.02:
                    continue
                c0, c1 = rows[k][t0], rows[k][t1]
                w = c0['wB']
                dt = t1 - t0
                q = [c0['vB'][i] - c0['vC'][i] for i in range(3)]
                q1 = [c1['vB'][i] - c1['vC'][i] for i in range(3)]
                turn -= sg * (w[1] * q[2] - w[2] * q[1]) * dt
                direct += sg * (q1[0] - q[0])
                for v, key in ((c0['vB'], 'b'), (c0['vC'], 'c')):
                    dx = (c1['vB'][0] - c0['vB'][0]) if key == 'b' else (c1['vC'][0] - c0['vC'][0])
                    acc = dx + (w[1] * v[2] - w[2] * v[1]) * dt
                    if key == 'b':
                        body += sg * acc
                    else:
                        board -= sg * acc
            out[nm] = (body, board, turn, direct)
            worst = max(worst, abs(direct - body - board - turn))
        r['acc'] = out
groups = {}
for r in F:
    g = (r['set'], r['phase']) if r['set'] == 'C' else (r['set'], 'all')
    groups.setdefault(g, []).append(r)
print('## P2.6 Who drives the across speed: world acceleration along the board\'s across axis, body toward the fall side against the board away from it (m/s over the window; medians; not registered) [M]/[C]\n')
print(f'Identity (growth = body + board + turn), largest error over every fall and window: {worst:.1e} m/s.\n')
print('| set | phase | falls | window | growth of body less board centre (x) | body toward the fall | board away from it | turned in from along and up | largest of the three: body / board / turn (falls) |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for g, rs in sorted(groups.items(), key=lambda x: (x[0][0], str(x[0][1]))):
    for nm, lab in (('full', 'last 1.5 s'), ('onset', 'from the onset'), ('half', 'last 0.5 s')):
        A = [r['acc'][nm] for r in rs]
        cnt = [0, 0, 0]
        for a in A:
            cnt[max(range(3), key=lambda i: a[i])] += 1
        print(f'| {g[0]} | {g[1]} | {len(rs)} | {lab} | {st.median(a[3] for a in A):+.3f} | {st.median(a[0] for a in A):+.3f} | {st.median(a[1] for a in A):+.3f} | {st.median(a[2] for a in A):+.3f} | {cnt[0]} / {cnt[1]} / {cnt[2]} |')
