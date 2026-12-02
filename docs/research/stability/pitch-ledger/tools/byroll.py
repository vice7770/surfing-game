"""3.8l: the gap to the upright game law by roll (steered rides, t >= 1, vS 6-10 m/s, not within 0.25 s of a fall), and
the wetted area and length, per arm. usage: python3 -I byroll.py <runs/bench/arm> [...]"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import phases as P
for folder in sys.argv[1:]:
    fs = [f for f in P.load(folder) if f['t'] >= 1.0 and 6 <= f['vS'] < 10 and not f['script'].endswith('straight') and not (f['fell'] is not None and f['t'] > f['fell'] - 0.25)]
    print(f'== {folder}: roll | n vS att N/W Nz Lw A | law@Nz gap')
    for lo, hi in ((0, 5), (5, 15), (15, 25), (25, 35), (35, 60)):
        p = [f for f in fs if lo <= f['roll'] < hi]
        if len(p) < 20: continue
        V = P.med(p, 'vS'); Nz = P.med(p, 'Nz'); N = P.med(p, 'N'); lw = P.law(V, Nz, N); a = P.med(p, 'att')
        print(f'  {lo:2d}-{hi:2d} | {len(p):5d} {V:5.2f} {a:5.2f} {P.med(p,"NW"):4.2f} {Nz:5.3f} {P.med(p,"Lw"):4.2f} {P.med(p,"A"):5.3f} | {lw:5.2f} {a-lw:+5.2f}')
