"""3.8w, not registered (README §4): is the board already coming off its rail before REL? The toward-steer roll rate at REL
(deg/s, -sd * w.p) and the roll's change over tS 1.8-2.0, arm against base, every pair up at REL; and the fins' yaw impulse
(N.m.s) from REL to the least rail within 1 s."""
import os, sys, statistics
sys.path.insert(0, os.path.dirname(__file__))
from sets import get
from swing import REL, select
from phases import val
for name in sys.argv[1:]:
    bn, base, an, armr, legs = get(name)
    prim, comp = select(base, armr)
    for grp, rids in (('primary', prim), ('comparison', comp)):
        d_rate, d_drop, fins = [], [], []
        for rid in rids:
            out = []
            for rd in (base[rid], armr[rid]):
                w = rd.fr.get(REL, {}).get('w')
                if not w or val(rd, 108, 'roll') is None or val(rd, REL, 'roll') is None:
                    out = None; break
                rails = [(val(rd, n, 'rail'), n) for n in range(REL, REL + 60) if val(rd, n, 'rail') is not None]
                nmin = min(rails)[1]
                f = sum(rd.sd * rd.fr[n]['w']['yFin'] for n in range(REL, nmin + 1) if n in rd.fr and 'w' in rd.fr[n]) / 60
                out.append((-rd.sd * w['p'] * 57.2958, val(rd, REL, 'roll') - val(rd, 108, 'roll'), f))
            if out:
                d_rate.append(out[1][0] - out[0][0]); d_drop.append(out[1][1] - out[0][1]); fins.append((out[0][2], out[1][2]))
        if d_rate:
            print(f'{name} {grp} ({len(d_rate)}): roll rate at REL arm - base median {statistics.median(d_rate):+.1f} deg/s ({sum(1 for x in d_rate if x < 0)}/{len(d_rate)} faster off the rail); roll change 1.8-2.0 arm - base {statistics.median(d_drop):+.1f} deg ({sum(1 for x in d_drop if x < 0)}/{len(d_drop)} more); fins yaw impulse REL->least rail base/arm median {statistics.median(f[0] for f in fins):+.1f}/{statistics.median(f[1] for f in fins):+.1f} N.m.s')
