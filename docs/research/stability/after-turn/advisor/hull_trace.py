"""Advisor read: the hull's pressure on one ride, in the board's frame (attack, sideslip, load, drag), from 3.8h's bl rows."""
import math, os, sys
TOOLS = '/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/after-turn/docs/research/stability/after-turn/tools'
sys.path.insert(0, TOOLS)
from rows import load_run, standing, side_of
RUN, KEY = sys.argv[1], sys.argv[2]
T0, T1 = float(os.environ.get('T0', 1.0)), float(os.environ.get('T1', 4.2))
STEP = int(os.environ.get('STEP', 3))
rides, labels, _ = load_run(RUN)
fr_all = standing(rides[KEY])
side = side_of(KEY)
def dot(a, b): return sum(x*y for x, y in zip(a, b))
def sub(a, b): return [x-y for x, y in zip(a, b)]
def norm(a): return math.sqrt(dot(a, a))
def cross(a, b): return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]
print(KEY, labels[KEY].get('fellAt'), labels[KEY].get('cause'))
print('   t    vS   |u|  roll  bank  wet   attack sideslip  Fp.n(N)  N/W   Fp_track  Fp_up  Fp_side Ffr_tr  Fb_y   Frw_tr   Fam_tr  Frad_tr  Ffin_tr  rider-board dv  sy')
for i, fr in enumerate(fr_all):
    t = fr['tS']
    if not (T0 <= t <= T1) or 'vb' not in fr: continue
    if round(t * 60) % STEP: continue
    u = sub(fr['vb'], fr['w'])  # board through the water
    U = norm(u)
    bf, bu = fr['bf'], fr['bu']
    bs = cross(bu, bf)
    # attack: the flow meets the bottom; relative water velocity = -u. Angle of u below the deck plane: u.bu < 0 means moving down into water
    att = math.degrees(math.asin(max(-1, min(1, -dot(u, bu) / U))))
    slip = math.degrees(math.atan2(dot(u, bs), dot(u, bf)))
    W = (fr['mb'] + fr['mr']) * 9.81
    e = [u[0], 0, u[2]]; ne = norm(e); e = [x / ne for x in e]
    sig = fr['sl'][0]*e[0] + fr['sl'][1]*e[2]
    def along(F): return F[0]*e[0] + F[2]*e[2] + sig*F[1]
    Fp = fr['Fp']
    Fn = dot(Fp, bu)
    rb = norm(sub(fr['vr'], fr['vb']))
    print(f"{t:5.2f} {fr['vS']:5.2f} {U:5.2f} {side*fr['roll']:5.1f} {side*fr['bank']:5.1f} {fr['wet']:5.3f} {att:6.1f} {slip:7.1f} {Fn:8.0f} {Fn/W:5.2f} {along(Fp):8.0f} {Fp[1]:6.0f} {dot(Fp, bs)*side:7.0f} {along(fr['Ffr']):6.0f} {fr['Fb'][1]:6.0f} {along(fr['Frw']):7.0f} {along(fr['Fam']):7.0f} {along(fr['Frad']):7.0f} {along(fr['Ffin']):7.0f} {rb:6.2f} {fr['sy']:+.3f}")
