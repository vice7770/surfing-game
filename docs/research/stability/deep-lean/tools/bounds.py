"""3.8c (Q2): the bounds over the steer (tS 1.0-2.5, attached standing frames of the 36 turns per stance):
the ankle's rest at its range or the rail's bite (aSat), the desired centre of pressure past the support's edge (m1),
the swing (hip across) used (|swT| > 1 N*m), the knees' drop asked (w.kn > 0.05), the reserve's limiting term,
the ankle torque against the soles' bound (|aT| / (lL * 0.13)), the CoM along the board (cAl, m) and its height (cH).
usage: bounds.py <run dir>"""
import statistics as st, sys, collections
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from load import load_set
rides, _, _ = load_set(sys.argv[1])
print('| stance | frames | aSat share | m1 share (CoP wanted past the edge) | swing used share | knees asked share | ankle torque / soles bound (med, p90) | reserve limit counts | cAl m (med) | cH (med) |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for stance in ('none', 'compress', 'crouch'):
    n = sat = m1 = sw = kn = 0; ratio = []; lim = collections.Counter(); al = []; ch = []
    for k, fr in rides.items():
        p = k[1].split(':')
        if p[0] != stance or p[1] not in ('left', 'right'): continue
        g = 1 if p[1] == 'left' else -1
        for x in fr:
            if x.get('at') != 1 or x.get('ph') != 'standing' or 'aT' not in x or not (1.0 <= x['tS'] < 2.5): continue
            n += 1; sat += x.get('aSat', 0); m1 += x.get('m1', 0)
            sw += abs(x.get('w.swT', 0)) > 1; kn += x.get('w.kn', 0) > 0.05
            if x['lL'] > 1: ratio.append(abs(x['aT']) / (x['lL'] * 0.13))
            lim[x.get('lim')] += 1; al.append(x['cAl']); ch.append(x['cH'])
    ratio.sort()
    print(f"| {stance} | {n} | {sat/n:.3f} | {m1/n:.3f} | {sw/n:.3f} | {kn/n:.3f} | {st.median(ratio):.2f}, {ratio[int(0.9*len(ratio))]:.2f} | {dict(lim)} | {st.median(al):.3f} | {st.median(ch):.3f} |")
