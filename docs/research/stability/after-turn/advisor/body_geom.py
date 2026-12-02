"""Advisor read (inferred geometry, not a game run): which body part the water meets on 3.8h's standing frames.
Rebuilds the reference board (boardShape.ts, flat section) and the standing rider's legs, pelvis and reaching hand
(riderPosture.ts, AttachedRider.waterForces / legFold / standingHand) from each b/w/o row, and predicts each part's
drag along the track from its sphere's submerged share against the solver's surface, to compare with the row's Frw."""
import math, os, sys, statistics as st
TOOLS = '/Users/vicentealmeida/Documents/Codex/surfing-game/.claude/worktrees/after-turn/docs/research/stability/after-turn/tools'
sys.path.insert(0, TOOLS)
import budget, split
from rows import load_run, standing
RUN = sys.argv[1]; REL = float(os.environ.get('REL', 3.0)); PITCH = os.environ.get('PITCH', 'plumb')
L, Wd, T, VOL = 1.778, 0.464, 0.0667, 0.02575
def mono(pts):
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; n = len(pts)
    h = [xs[i+1]-xs[i] for i in range(n-1)]; d = [(ys[i+1]-ys[i])/h[i] for i in range(n-1)]
    m = [0.0]*n; m[0] = d[0]; m[-1] = d[-2]
    for i in range(1, n-1):
        if d[i-1]*d[i] <= 0: continue
        w1 = 2*h[i]+h[i-1]; w2 = h[i]+2*h[i-1]; m[i] = (w1+w2)/(w1/d[i-1]+w2/d[i])
    def f(s):
        x = min(xs[-1], max(xs[0], s)); k = 0
        while k < n-2 and x > xs[k+1]: k += 1
        t = (x-xs[k])/h[k]; t2 = t*t; t3 = t2*t
        return (2*t3-3*t2+1)*ys[k]+(t3-2*t2+t)*h[k]*m[k]+(-2*t3+3*t2)*ys[k+1]+(t3-t2)*h[k]*m[k+1]
    return f
outline = mono([(s, w*Wd) for s, w in [(0, 0.56), (0.17, 0.71), (0.47, 1), (0.83, 0.625), (0.95, 0.32), (1, 0)]])
rocker = mono([(0, 0.035), (0.3, 0.004), (0.45, 0), (0.7, 0.02), (0.9, 0.08), (1, 0.125)])
thick = mono([(s, t*T) for s, t in [(0, 0.5), (0.2, 0.9), (0.45, 1), (0.7, 0.93), (0.9, 0.55), (1, 0.2)]])
# 12 x 4 flat patches, taper solved for the volume, centre of mass by volume (boardShape.ts).
pat = []
for k in range(12):
    s = (k+0.5)/12; hw = outline(s)/2; z = -L/2+s*L
    for j in range(4):
        u = -1+((j+0.5)*2)/4
        pat.append((u*hw, rocker(s), z, L/12*(2*hw/4), thick(s), u))
plain = sum(a*st_ for _, _, _, a, st_, _ in pat); tap = sum(a*st_*u*u for _, _, _, a, st_, u in pat)
taper = (plain-VOL)/tap
vols = [(x, y, z, a*st_*(1-taper*u*u), st_*(1-taper*u*u)) for x, y, z, a, st_, u in pat]
V = sum(v[3] for v in vols)
cy = sum(v[3]*(v[1]+v[4]/2) for v in vols)/V; cz = sum(v[3]*v[2] for v in vols)/V
def deck(z):
    s = min(1, max(0, z/L+0.5)); return rocker(s)+thick(s)
rear = -L/2+0.3; front = rear+0.63; mid = (rear+front)/2
LEG_R = (3*7.5/950/(4*math.pi))**(1/3); PEL_R = (3*20/950/(4*math.pi))**(1/3)
CDA_LEG = math.pi*LEG_R**2*0.9; CDA_PEL = math.pi*PEL_R**2*0.9; CDA_HAND = 1.1*0.013; HAND_R = 0.08
RHO = 1025.0
def frac(depth, r):
    if depth <= -r: return 0.0
    if depth >= r: return 1.0
    w = depth+r; return w*w*(3*r-w)/(4*r**3)
def dot(a, b): return sum(x*y for x, y in zip(a, b))
def cross(a, b): return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]
def add(*vs): return [sum(v[i] for v in vs) for i in range(3)]
def sc(v, k): return [x*k for x in v]
def norm(a): return math.sqrt(dot(a, a))
def unit(a):
    n = norm(a); return [x/n for x in a]
def predict(fr, stance):
    bf, bu = fr['bf'], fr['bu']; bs = cross(bu, bf)
    def world(p):  # local board point -> world offset from the board's centre of mass
        return add(sc(bs, p[0]), sc(bu, p[1]-cy), sc(bf, p[2]-cz))
    def above(off):  # height of a world offset above the solver's surface there
        return off[1]-(fr['sy']+fr['sl'][0]*off[0]+fr['sl'][1]*off[2])
    base = world((0, deck(mid), mid))
    fh = unit([bf[0], 0, bf[2]]); sh = [fh[2], 0, -fh[0]]  # heading frame's +x (cos psi, 0, -sin psi)
    if dot(sh, bs) < 0: sh = sc(sh, -1)
    b = math.radians(fr['bank'])  # toward the board's +x
    up = add(sc([0, 1, 0], math.cos(b)), sc(sh, math.sin(b)))
    fwd = fh
    if PITCH == 'deck':
        # pitch the body frame with the deck: forward along bf, up = bank about it
        fwd = unit(bf); n0 = unit(cross(sh, fwd)); up = add(sc(n0, math.cos(b)), sc(sh, math.sin(b)))
        if up[1] < 0: up = sc(up, -1)
    ext = fr['le']
    out = {}
    v = norm([fr['vr'][i]-fr['w'][i] for i in range(3)])
    q = 0.5*RHO*v*v
    legs = 0.0; depths = []
    for zl in (front-0.08, rear+0.08):
        h = 0.35+deck(zl)-deck(mid)
        c = add(base, sc(up, h+ext/2), sc(fwd, zl-mid))
        d = -above(c); depths.append(d+LEG_R)  # depth of the sphere's bottom under the surface
        legs += q*CDA_LEG*frac(d, LEG_R)
    pc = add(base, sc(up, 0.78+ext))
    pel = q*CDA_PEL*frac(-above(pc), PEL_R)
    hand = 0.0
    if stance == 'compress' and abs(fr['bank']) >= 10:
        # clamped to its 3 cm dip (REACH_DIP) when its arm would reach lower (always, on these frames)
        side = sh if fr['bank'] > 0 else sc(sh, -1)
        hc = add(pc, sc(up, 0.55*math.cos(math.radians(60))-0.7*math.cos(math.radians(25))), sc(side, 0.55*math.sin(math.radians(60))+0.7*math.sin(math.radians(25))))
        hd = -above(hc)
        dip = min(hd, -(HAND_R-0.03))  # centre depth (negative = above)
        hand = q*CDA_HAND*frac(dip, HAND_R)
    return dict(legs=legs, pel=pel, hand=hand, v=v, legDepth=max(depths), baseAbove=above(base))
rows = [r for r in budget.per_ride(RUN, REL) if r['side'] != 0 and r['stance'] in ('none', 'compress', 'crouch')]
rides, labels, _ = load_run(RUN)
res = []
for r in rows:
    g = split.group(r)
    for fr in standing(rides[r['key']]):
        if 'vb' not in fr or 'le' not in fr: continue
        if not (1.0 <= fr['tS'] <= REL+1.0): continue
        if r['fellAt'] and fr['tS'] > r['fellAt']-0.25: continue
        u = [fr['vb'][i]-fr['w'][i] for i in range(3)]; e = unit([u[0], 0, u[2]])
        sig = fr['sl'][0]*e[0]+fr['sl'][1]*e[2]
        F = fr['Frw']; meas = -(F[0]*e[0]+F[2]*e[2]+sig*F[1])
        p = predict(fr, r['stance'])
        res.append(dict(g=g, st=r['stance'], t=fr['tS'], bank=abs(fr['bank']), roll=abs(fr['roll']), meas=meas, **p))
def show(sel, label):
    if not sel: return
    m = lambda k: st.mean(x[k] for x in sel)
    md = lambda k: st.median(x[k] for x in sel)
    pred = [x['legs']+x['pel']+x['hand'] for x in sel]
    print(f"{label:34s} n {len(sel):5d} | measured drag along track mean {m('meas'):6.1f} N | predicted: legs {m('legs'):6.1f} pelvis {m('pel'):5.1f} hand {m('hand'):5.1f} = {st.mean(pred):6.1f} | base above surface median {md('baseAbove'):+.3f} m | lowest leg-sphere bottom depth median {md('legDepth'):+.3f} m | v {md('v'):4.1f}")
print(f'PITCH={PITCH}  board CoM local y {cy:.4f} z {cz:.4f}; deck at stance {deck(mid):.4f}; taper {taper:.3f}; leg r {LEG_R:.4f} pelvis r {PEL_R:.4f}')
for stn in ('compress', 'crouch', 'none'):
    for lo, hi in ((0, 20), (20, 40), (40, 55), (55, 71)):
        show([x for x in res if x['st'] == stn and lo <= x['bank'] < hi], f'{stn} bank {lo}-{hi}')
print()
for g in ('S', 'K'):
    for stn in ('compress', 'crouch'):
        show([x for x in res if x['g'] == g and x['st'] == stn and REL <= x['t'] <= REL+0.5], f'{g} {stn} REL..+0.5')
# correlation
xs = [x['legs']+x['pel']+x['hand'] for x in res if x['st'] != 'none']; ys = [x['meas'] for x in res if x['st'] != 'none']
mx, my = st.mean(xs), st.mean(ys)
cov = sum((a-mx)*(b-my) for a, b in zip(xs, ys)); vx = sum((a-mx)**2 for a in xs); vy = sum((b-my)**2 for b in ys)
print(f'deep frames: corr(predicted, measured) {cov/math.sqrt(vx*vy):.2f}; slope {cov/vx:.2f}; sum measured / sum predicted {sum(ys)/sum(xs):.2f}')
