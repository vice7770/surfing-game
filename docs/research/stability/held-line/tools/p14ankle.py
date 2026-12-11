"""3.9q phase 14 (post hoc, not registered): the board's roll rate about its long axis (`w.p`), the ankle's rest command
(`aRest`), the body's tilt on the board (`ank`, bank.angle) and the ankle's torque (`aT`) over tS 0-0.5 s, standing, every
placed ride of `slip0` and the bank targets (all rides, not only U.7's 15). usage: python3 -I p14ankle.py <runs dir>/<run>"""
import json, sys, os, collections
root = sys.argv[1]
R = collections.defaultdict(list); A = collections.defaultdict(list); T = collections.defaultdict(list); K = collections.defaultdict(list)
for seed in (1, 2, 3, 4):
    for line in open(os.path.join(root, f'big_s{seed}.jsonl')):
        if not line.startswith('{"kind":"w"'): continue
        r = json.loads(line)
        sc = r['script']
        if not (sc == 'hisway:slip0' or sc.startswith('hisway:bank')) or r['tS'] > 0.5: continue
        R[sc].append(abs(r['p'])); A[sc].append(abs(r['aRest'])); T[sc].append(abs(r['aT'])); K[sc].append(abs(r['ank'] or 0))
q = lambda xs, p: sorted(xs)[int(p * (len(xs) - 1))]
for sc in sorted(R, key=lambda s: -1 if s.endswith('slip0') else float(s.split('bank')[1])):
    print(f"- `{sc}`: steps {len(R[sc])}; |roll rate| p50 {q(R[sc],.5):.2f} p90 {q(R[sc],.9):.2f} rad/s; |ankle rest| p50 {q(A[sc],.5):.3f} p90 {q(A[sc],.9):.3f} rad; |body's tilt on the board| p50 {q(K[sc],.5):.3f} p90 {q(K[sc],.9):.3f} rad; |aT| p50 {q(T[sc],.5):.0f} p90 {q(T[sc],.9):.0f} N m")
