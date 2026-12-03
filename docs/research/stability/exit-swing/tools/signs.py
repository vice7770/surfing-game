"""3.8w REGISTRATION §4: the sign checks on one ride, before any table."""
import math
import sys
sys.path.insert(0, __import__('os').path.dirname(__file__))
from rows import S, load

rid = sys.argv[1] if len(sys.argv) > 1 else 'big:s2:w10:compress:left'
folder = sys.argv[2] if len(sys.argv) > 2 else f'{S}/38v/ref/b1/A0'
seed = int(rid.split(':')[1][1:])
script = ':'.join(rid.split(':')[3:])
R = load(folder, 'big', [seed], keep=lambda s: s == script)
rd = R[rid]
sd = rd.sd
ns = sorted(n for n in rd.fr if all(k in rd.fr[n] for k in 'fowr'))
print(rid, folder, 'frames', len(ns), 'sd', sd, 'label', {k: rd.label[k] for k in ('fell', 'cause', 'fellAt')})
print('built switches row absent here; control riderOptions keys:', sorted((rd.ctl or {}).get('riderOptions', {}) or {}))
# (0) the stick: first frame with st == 0 after the steer
st = [(n, rd.fr[n]['f'].get('st')) for n in ns]
print('stick around REL:', [(n / 60, s) for n, s in st if 110 <= n <= 125])
# (i) yaw: yTot vs 0.449 * d(world yaw rate)/dt; o.yTot is the board's own I*domega about ... ; w.om = board angular velocity .y (rad/s)
pairs = []
for a, b in zip(ns, ns[1:]):
    if b != a + 1:
        continue
    d_om = (rd.fr[b]['w']['om'] - rd.fr[a]['w']['om']) * 60
    pairs.append((rd.fr[b]['w']['yTot'], 0.449 * d_om, rd.fr[b]['o']['yTot']))
import statistics as st_
def corr(x, y):
    mx, my = statistics_mean(x), statistics_mean(y)
    sx = math.sqrt(sum((a - mx) ** 2 for a in x)); sy = math.sqrt(sum((b - my) ** 2 for b in y))
    return sum((a - mx) * (b - my) for a, b in zip(x, y)) / (sx * sy)
def statistics_mean(x):
    return sum(x) / len(x)
x = [p[0] for p in pairs]; y = [p[1] for p in pairs]
print(f'(i) w.yTot vs 0.449*d(w.om)/dt: corr {corr(x, y):+.3f}; slope {sum(a*b for a,b in zip(x,y))/sum(b*b for b in y):+.3f}; o.yTot=w.yTot max diff {max(abs(p[0]-p[2]) for p in pairs):.3f}')
# f.yaw vs w.om (deg/s vs rad/s)
print('(i-b) f.yaw / (w.om*57.3) at a few frames:', [round(rd.fr[n]['f']['yaw'] / (rd.fr[n]['w']['om'] * 57.2958 + 1e-9), 3) for n in ns[60:70:3]])
# (ii) roll: r.dkT vs d(w.p)/dt (w.p = board angular velocity about its long axis +z; + lifts +x rail)
pairs = []
for a, b in zip(ns, ns[1:]):
    if b != a + 1:
        continue
    pairs.append((rd.fr[b]['r']['dkT'], (rd.fr[b]['w']['p'] - rd.fr[a]['w']['p']) * 60, rd.fr[b]['w']['qTot'] / 0.026))
x = [p[0] for p in pairs]; y = [p[1] for p in pairs]; z = [p[2] for p in pairs]
print(f'(ii) r.dkT vs d(w.p)/dt: corr {corr(x, y):+.3f}; slope {sum(a*b for a,b in zip(x,y))/sum(b*b for b in y):+.3f}')
print(f'(ii-b) w.qTot/0.026 vs d(w.p)/dt: corr {corr(z, y):+.3f}; slope {sum(a*b for a,b in zip(z,y))/sum(b*b for b in y):+.3f}')
# o.roll rate vs w.p
pairs = []
for a, b in zip(ns, ns[1:]):
    if b != a + 1:
        continue
    pairs.append(((rd.fr[b]['o']['roll'] - rd.fr[a]['o']['roll']) * 60, rd.fr[b]['w']['p'] * 57.2958))
x = [p[0] for p in pairs]; y = [p[1] for p in pairs]
print(f'(ii-c) d(o.roll)/dt vs w.p (deg/s): corr {corr(x, y):+.3f}; slope {sum(a*b for a,b in zip(x,y))/sum(b*b for b in y):+.3f}')
# (iii) in the steer
for t in (1.0, 1.25, 1.5, 1.75, 2.0, 2.25, 2.5):
    n = round(t * 60)
    if n in rd.fr and 'o' in rd.fr[n]:
        o, f, w, r = rd.fr[n]['o'], rd.fr[n]['f'], rd.fr[n].get('w', {}), rd.fr[n].get('r', {})
        print(f'  tS {t}: sd*roll {sd*o["roll"]:+.1f} sd*rail {sd*o["rail"]:+.1f} sd*bank {sd*o["bank"]:+.1f} sd*ask {sd*o["ask"]:+.1f} sd*yaw {sd*f["yaw"]:+.1f} sd*hdg {sd*o["hdg"]:+.1f}  M=-sd*qRid {-sd*w.get("qRid",0):+.1f} sd*pM {sd*o["pM"]:+.1f}')
# (iv) twist sign: w.twAct vs w.jTw/sH and o.twAct, o.tw
for t in (1.1, 1.5, 2.1, 2.4):
    n = round(t * 60)
    w, o = rd.fr[n]['w'], rd.fr[n]['o']
    print(f'  tS {t}: w.twAct {w["twAct"]:+.2f} o.twAct {o["twAct"]:+.2f} o.tw {o["tw"]:+.2f} w.twT {w["twT"]:+.2f} jTw/sH {w["jTw"]/w["sH"] if w["sH"] else 0:+.2f} w.yRid {w["yRid"]:+.2f} r.dk.twist {rd.fr[n]["r"]["dk"].get("twist")} r.dk.yawCouple {rd.fr[n]["r"]["dk"].get("yawCouple")}')
# (v) ankle: w.aT vs 800*(bank-roll-aRest) (rad); o.bank,o.roll deg rider sign
for t in (1.1, 1.5, 2.1, 2.4):
    n = round(t * 60)
    w, o = rd.fr[n]['w'], rd.fr[n]['o']
    est = 800 * (math.radians(o['bank'] - o['roll']) - w['aRest'])
    print(f'  tS {t}: w.aT {w["aT"]:+.2f} 800*(bank-roll-aRest) {est:+.2f} w.ank(rad) {w["ank"]:+.4f} o.bank(rad) {math.radians(o["bank"]):+.4f} aRest {w["aRest"]:+.5f} o.aRest {o["aRest"]:+.5f} dk.ankle {rd.fr[n]["r"]["dk"].get("ankle")} bm.ankle {rd.fr[n]["r"]["bm"].get("ankle")}')
print('dk keys seen:', sorted({k for n in ns for k in rd.fr[n]['r']['dk']}))
