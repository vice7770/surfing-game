"""3.8l Canyon reader: the pitch ledger by phase, per bench and arm (pitch-probe.ts's b, o and p rows joined on script,
wave and tS). Phases: straight (tS 0.5-1.0, before the steer), turn (1.0 -> REL), REL -> REL+0.5, REL+0.5 -> REL+1.5,
and below 4 m/s (vS < 4, any time after 1.0); every window drops the last 0.25 s before a fall. REL = 1 + the variant's
stick length (control row). Steered scripts only for the turn phases; the straight phase pools every script.
The game law: the advisor's game_hull_2d.py (upright, flat water) at the frame's speed through the water, the feet's
centre (Nz) and the hull's normal load (L + B), solved per phase at the phase's medians (not per frame).
usage: python3 -I phases.py <runs/bench/arm> [...]"""
import json, math, os, statistics as st, sys
ADV = '/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38l/advisor'
sys.path.insert(0, ADV)
import game_hull_2d as gh
G = 9.81
def law(V, x, load):
    gh.MR = load / G - gh.MB
    r = gh.equilibrium(V, x)
    return math.degrees(r[0][0]) if r else float('nan')
def dot(a, b): return sum(x*y for x, y in zip(a, b))
def load(folder):
    frames = []
    for name in sorted(os.listdir(folder)):
        if not name.endswith('.jsonl') or not ('_s' in name): continue
        rel = None; fell = {}; B = {}; O = {}; P = []
        for line in open(os.path.join(folder, name)):
            d = json.loads(line); k = d['kind']
            if k == 'control': rel = 1 + d['turnFor']; seed = d['seed']
            elif k == 'summary' and d.get('fellAfterStand') is not None: fell[(d['script'], d['wave'])] = d['fellAfterStand']
            elif k == 'b': B[(d['script'], d['wave'], d['tS'])] = d
            elif k == 'o': O[(d['script'], d['wave'], d['tS'])] = d
            elif k == 'p': P.append(d)
        for p in P:
            key = (p['script'], p['wave'], p['tS']); b = B.get(key); o = O.get(key)
            if not b or not o: continue
            u = [x - y for x, y in zip(b['vb'], b['w'])]; U = math.sqrt(dot(u, u))
            if U < 0.5: continue
            att = math.degrees(math.asin(max(-1, min(1, -dot(u, b['bu']) / U))))
            ns = [-b['sl'][0], 1, -b['sl'][1]]; nn = math.sqrt(dot(ns, ns)); ns = [x/nn for x in ns]
            pitch = math.degrees(math.asin(max(-1, min(1, dot(b['bf'], ns)))))
            W = (b['mb'] + b['mr']) * G
            f = fell.get((p['script'], p['wave']))
            frames.append(dict(seed=seed, script=p['script'], wave=p['wave'], t=p['tS'], rel=rel, fell=f, vS=o['vS'], roll=abs(o['roll']),
                               att=att, pitch=pitch, at=p['at'], NW=(p['L'] + p['B']) / W, N=p['L'] + p['B'], Nf=p['N'], Nz=p['Nz'], Gz=p.get('Gz'), Cz=p['Cz'],
                               Lz=p['Lz'], Bz=p['Bz'], Lw=p['Lw'], A=p['A'], tD=b.get('tD'), mP=p['mP'], mB=p['mB'], mFt=p['mFt'], mFin=p['mFin'], mFr=p['mFr'],
                               mRl=p['mRl'], mAm=p['mAm'] + p['mRad'], mCpl=p['mCpl'], mHip=p['mHip'], pcl=p['pcl'], ap=p['ap'],
                               pg=p['pm'].get('gravity', 0), pc=p['pm'].get('carry', 0), pp=p['pm'].get('pressure', 0), pw=p['pm'].get('riderWater', 0)))
    return frames
def med(fs, k):
    xs = [f[k] for f in fs if f.get(k) is not None and not (isinstance(f[k], float) and math.isnan(f[k]))]
    return st.median(xs) if xs else float('nan')
def phase(fs, name):
    def keep(f):
        if f['fell'] is not None and f['t'] > f['fell'] - 0.25: return False
        steered = not f['script'].endswith('straight')
        if name == 'straight': return 0.5 <= f['t'] < 1.0
        if name == 'turn': return steered and 1.0 <= f['t'] < f['rel']
        if name == 'rel+0.5': return steered and f['rel'] <= f['t'] < f['rel'] + 0.5
        if name == 'rel+1.5': return steered and f['rel'] + 0.5 <= f['t'] < f['rel'] + 1.5
        if name == 'below 4': return f['t'] >= 1.0 and f['vS'] < 4
    return [f for f in fs if keep(f)]
def main():
    for folder in sys.argv[1:]:
        fs = load(folder)
        print(f'== {folder}  frames {len(fs)}  closure max {max((f["pcl"] for f in fs), default=0):.1e}  solved-apart substeps {sum(f["ap"] for f in fs)}')
        print('phase      n    vS  roll | att  at  pitch | N/W  Nz    Gz    Cz    Lz    Bz    Lw   A    | law@Nz gap | moments mP mB mFt mFin mFr mRl mAm mCpl || pair gravity carry riderWater')
        for name in ('straight', 'turn', 'rel+0.5', 'rel+1.5', 'below 4'):
            p = phase(fs, name)
            if len(p) < 20: print(f'{name:9s} {len(p):5d}'); continue
            V = med(p, 'vS'); Nz = med(p, 'Nz'); N = med(p, 'N')
            lw = law(V, Nz, N) if V >= 3 else float('nan')
            a = med(p, 'att')
            print(f'{name:9s} {len(p):5d} {V:5.2f} {med(p,"roll"):5.1f} | {a:5.2f} {med(p,"at"):5.2f} {med(p,"pitch"):5.2f} | {med(p,"NW"):4.2f} {Nz:5.3f} {med(p,"Gz"):5.3f} {med(p,"Cz"):5.3f} {med(p,"Lz"):5.3f} {med(p,"Bz"):5.3f} {med(p,"Lw"):4.2f} {med(p,"A"):5.3f} | '
                  f'{lw:5.2f} {a-lw:+5.2f} | ' + ' '.join(f'{med(p,k):6.1f}' for k in ('mP','mB','mFt','mFin','mFr','mRl','mAm','mCpl')) + ' || ' + ' '.join(f'{med(p,k):6.1f}' for k in ('pg','pc','pw')))
        # The feet's centre by speed bin, steered rides after 1.0 s.
        print('  by speed (t >= 1, steered): vS | n att Nz Gz Cz Lz roll N/W law@Nz gap')
        for lo, hi in ((9, 13), (8, 9), (7, 8), (6, 7), (5, 6), (4, 5), (3, 4)):
            p = [f for f in fs if f['t'] >= 1.0 and lo <= f['vS'] < hi and not f['script'].endswith('straight') and not (f['fell'] is not None and f['t'] > f['fell'] - 0.25)]
            if len(p) < 20: continue
            V = med(p, 'vS'); Nz = med(p, 'Nz'); N = med(p, 'N'); lw = law(V, Nz, N) if V >= 3 else float('nan'); a = med(p, 'att')
            print(f'  {lo}-{hi} | {len(p):5d} {a:5.2f} {Nz:5.3f} {med(p,"Gz"):5.3f} {med(p,"Cz"):5.3f} {med(p,"Lz"):5.3f} {med(p,"roll"):5.1f} {med(p,"NW"):4.2f} {lw:5.2f} {a-lw:+5.2f}')
if __name__ == '__main__':
    main()
