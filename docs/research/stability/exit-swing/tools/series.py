"""3.8w: one ride's time series, base and arm, toward the steer (signs as swing.py)."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from sets import get
name, rid = sys.argv[1], sys.argv[2]
t0, t1, step = (float(x) for x in (sys.argv[3:6] if len(sys.argv) > 5 else (1.8, 3.0, 0.05)))
bn, base, an, armr, legs = get(name)
for lab, rd in ((bn, base[rid]), (an, armr[rid])):
    sd = rd.sd
    L = rd.label
    print(f'== {name} {lab} {rid} fell {L.get("fell")} {L.get("cause")} {L.get("fellAt")}')
    print(' tS    yaw  roll  rail  bank   ask  rBnk  aRst  aT    M    | yWAT  yHul yFoil yRid  twAct twT  hipC | qWAT  qPrs qRl  qRid | dkT   dWAT dAnk dCarry dGrav dLeg dYawC dSw apt | vS   pM')
    n = round(t0 * 60)
    while n <= round(t1 * 60):
        fr = rd.fr.get(n)
        if fr and all(k in fr for k in 'fow'):
            o, f, w, r = fr['o'], fr['f'], fr['w'], fr.get('r')
            yw = sd * (w['yP'] + w['yB'] + w['ySuc'] + w['yFr'] + w['yRail'] + w['yFin'] + w['yAm'] + w['yRad'] + w['yBed'] + w['yFro'] + w['yGy'])
            yh = sd * (w['yP'] + w['yB'] + w['ySuc'] + w['yFr']); yf = sd * (w['yRail'] + w['yFin'])
            qw = -sd * (w['qP'] + w['qB'] + w['qSuc'] + w['qFr'] + w['qRail'] + w['qFin'] + w['qAm'] + w['qRad'] + w['qBed'] + w['qFro'] + w['qGy'])
            if r:
                dk = r['dk']; g = lambda k: sd * dk.get(k, 0.0)
                dw = sum(g(k) for k in ('weight', 'buoyancy', 'pressure', 'suction', 'friction', 'fins', 'rails', 'froth', 'addedMass', 'gyro', 'riderWater'))
                ds = f"{sd*r['dkT']:+6.1f} {dw:+6.1f} {g('ankle'):+6.1f} {g('carry'):+6.1f} {g('gravity'):+6.1f} {g('leg'):+6.1f} {g('yawCouple'):+6.1f} {g('swing'):+5.1f} {r['apt']:2d}"
            else:
                ds = '-'
            print(f"{n/60:5.2f} {sd*f['yaw']:+5.0f} {sd*o['roll']:+5.1f} {sd*o['rail']:+5.1f} {sd*o['bank']:+5.1f} {sd*o['ask']:+5.1f} {sd*o['rBank']:+5.1f} {sd*w['aRest']*57.3:+5.1f} {sd*w['aT']:+5.0f} {-sd*w['qRid']:+5.0f} | {yw:+5.0f} {yh:+5.0f} {yf:+5.0f} {sd*w['yRid']:+5.0f} {sd*w['twAct']:+5.0f} {sd*w['twT']:+5.0f} {sd*o['tw']:+5.0f} | {qw:+5.0f} {-sd*w['qP']:+5.0f} {-sd*w['qRail']:+5.0f} {-sd*w['qRid']:+5.0f} | {ds} | {o['vS']:.2f} {sd*o['pM']:+5.0f}")
        n += round(step * 60)
