"""3.8i, read before the registration: one ride's columns between two times (usage: peek.py <run> <ride key> <t0> <t1> <col,col,...>)."""
import sys, json
import os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
from rows import load_run, standing
run, key = sys.argv[1], sys.argv[2]
t0, t1 = float(sys.argv[3]), float(sys.argv[4])
cols = sys.argv[5].split(',')
rides, labels, _ = load_run(run)
fr = rides[key]
print(key, labels.get(key, {}).get('fellAt'), labels.get(key, {}).get('cause'))
print('tS ' + ' '.join(f'{c:>9s}' for c in cols))
for f in fr:
    if t0 <= f['tS'] <= t1:
        out = []
        for c in cols:
            v = f.get(c)
            if isinstance(v, list): v = '/'.join(f'{x:.2f}' if isinstance(x,(int,float)) else str(x) for x in v)
            elif isinstance(v, float): v = f'{v:.3f}'
            out.append(f'{str(v):>9s}')
        print(f"{f['tS']:.3f} " + ' '.join(out))
