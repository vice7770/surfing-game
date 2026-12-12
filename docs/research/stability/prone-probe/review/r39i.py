"""Coordinator's own reader for 3.9i (independent of the builder's prone.py).
usage: python3 -I r39i.py <39i runs dir> counts|timeline|budget|closure|flat
Differences from the builder on purpose: linear interpolation at offsets (not nearest row), per-wave MEANS beside medians,
the window from the q rows' own win flag as a cross-check of sx.today, the hull summed per row from every m* term but mTot/mRid."""
import json, math, sys, statistics as st, collections
R = sys.argv[1]; CMD = sys.argv[2]
SCRIPT = 'none:straight'
HULL = ['mB','mP','mAm','mRad','mFr','mBed','mFin','mRl','mFro','mSuc','mGy']

def load(bench, arm, seed):
    grp = 'big' if bench == 'b1' else 'med'
    q = collections.defaultdict(list); sx = {}; sm = {}
    for line in open(f'{R}/{bench}/{arm}/{grp}_s{seed}.jsonl'):
        d = json.loads(line)
        if d.get('script') != SCRIPT: continue
        k = d['kind']
        if k == 'q': q[d['wave']].append(d)
        elif k == 'sx': sx[d['wave']] = d
        elif k == 'summary': sm[d['wave']] = d
    for w in q: q[w].sort(key=lambda r: r['t'])
    return q, sx, sm

def med(x):
    x = [v for v in x if v is not None]; return st.median(x) if x else None
def mean(x):
    x = [v for v in x if v is not None]; return sum(x)/len(x) if x else None
def pct(x, p):
    x = sorted(v for v in x if v is not None)
    if not x: return None
    k = (len(x)-1)*p; lo, hi = math.floor(k), math.ceil(k); return x[lo] + (x[hi]-x[lo])*(k-lo)
def fm(v, n=1): return '—' if v is None else f'{v:.{n}f}'

def interp(rows, t, key):
    # linear interpolation between the two q rows bracketing t; None if the gap is over 0.25 s
    prev = None
    for r in rows:
        if r['t'] >= t:
            if prev is None: return r[key] if abs(r['t']-t) < 0.02 else None
            if r['t'] - prev['t'] > 0.25: return None
            a = (t - prev['t'])/(r['t'] - prev['t']) if r['t'] > prev['t'] else 0
            return prev[key] + a*(r[key]-prev[key])
        prev = r
    return None

def ang(r): return r['pit'] + r['sM']
def push(r): return r['Fp'][0]*r['dX'] + r['Fp'][2]*r['dZ']
def hull(r): return sum(r.get(k) or 0 for k in HULL)

def all_waves(bench):
    out = []
    for seed in (1,2,3):
        T = load(bench,'T',seed); K = load(bench,'K',seed)
        for w in sorted(T[2]):
            out.append((seed, w, T, K))
    return out

def counts():
    for bench in ('b1','m8'):
        W = all_waves(bench)
        tw = sum(1 for s,w,T,K in W if T[1][w]['today'] is not None)
        kw = sum(1 for s,w,T,K in W if K[1].get(w,{}).get('today') is not None)
        ts = sum(1 for s,w,T,K in W if T[2][w]['stand'] is not None)
        ks = sum(1 for s,w,T,K in W if K[2].get(w,{}).get('stand') is not None)
        # cross-checks: sx.stand == summary.stand; placed equal T/K; first win==1 q row vs sx.today
        bad_sx = sum(1 for s,w,T,K in W for A in (T,K) if w in A[1] and A[1][w]['stand'] != A[2][w]['stand'])
        bad_pl = sum(1 for s,w,T,K in W if T[2][w]['placed'] != K[2][w]['placed'])
        dwin = []
        for s,w,T,K in W:
            for A in (T,K):
                td = A[1].get(w,{}).get('today')
                fw = next((r['t'] for r in A[0].get(w,[]) if r.get('win')==1), None)
                if td is not None and fw is not None: dwin.append(abs(fw-td))
        M = [(s,w,T,K) for s,w,T,K in W if T[2][w]['stand'] is not None and K[2][w]['stand'] is None]
        lag = [K[1][w]['today'] - T[1][w]['today'] for s,w,T,K in M if K[1][w]['today'] is not None]
        print(f'{bench}: {len(W)} waves; window T/K {tw}/{kw}; stand T/K {ts}/{ks}; matched {len(M)} ({len(lag)} open on K); '
              f'K later by median {fm(med(lag),2)} s (q25 {fm(pct(lag,.25),2)}, q75 {fm(pct(lag,.75),2)}), mean {fm(mean(lag),2)}; '
              f'sx/summary stand mismatches {bad_sx}; placed differs {bad_pl}; |first win row - today| max {fm(max(dwin) if dwin else None,3)} s')

def matched(bench):
    return [(s,w,T,K) for s,w,T,K in all_waves(bench) if T[2][w]['stand'] is not None and K[2][w]['stand'] is None]

def timeline():
    for bench in ('b1','m8'):
        M = matched(bench)
        print(f'\n{bench}: {len(M)} matched waves; interpolated at offsets from T today (median over waves, T / K) [mean in brackets for angle]')
        for off in (-1.0,-0.5,0.0,0.5,1.0):
            line = []
            for key in ('pit','sN','sM','sT','vW','cN'):
                tv = med([interp(T[0][w], T[1][w]['today']+off, key) for s,w,T,K in M])
                kv = med([interp(K[0][w], T[1][w]['today']+off, key) for s,w,T,K in M])
                line.append(f'{key} {fm(tv,2 if key in ("vW","cN") else 1)}/{fm(kv,2 if key in ("vW","cN") else 1)}')
            ta = [ (interp(T[0][w], T[1][w]['today']+off,'pit') or 0) + (interp(T[0][w], T[1][w]['today']+off,'sM') or 0) for s,w,T,K in M if interp(T[0][w], T[1][w]['today']+off,'pit') is not None]
            ka = [ (interp(K[0][w], T[1][w]['today']+off,'pit') or 0) + (interp(K[0][w], T[1][w]['today']+off,'sM') or 0) for s,w,T,K in M if interp(K[0][w], T[1][w]['today']+off,'pit') is not None]
            print(f'  {off:+.1f}s angle-to-face {fm(med(ta))}/{fm(med(ka))} [{fm(mean(ta))}/{fm(mean(ka))}] n {len(ta)}/{len(ka)}; ' + ', '.join(line))
        # window span: T today -> T pop
        for nm, f in (('pit',lambda r:r['pit']),('angle',ang),('push',push),('vW',lambda r:r['vW']),('sN',lambda r:r['sN']),('sT',lambda r:r['sT'])):
            tv = [med([f(r) for r in T[0][w] if T[1][w]['today'] <= r['t'] < T[1][w]['pop']]) for s,w,T,K in M]
            kv = [med([f(r) for r in K[0][w] if T[1][w]['today'] <= r['t'] < T[1][w]['pop']]) for s,w,T,K in M]
            print(f'  window {nm}: median {fm(med(tv),2)}/{fm(med(kv),2)}  mean {fm(mean(tv),2)}/{fm(mean(kv),2)}')

def budget():
    keys = ['hull','mP','mRad','mB','mAm','rG','rWb','body','rWh','rIn','mTot','sum','Lz','Bz','L','atk','xr','xc','xk','arm']
    def val(r,k):
        if k=='hull': return hull(r)
        if k=='body': return r['rG']+r['rWb']
        if k=='sum': return hull(r)+r['rG']+r['rWb']+r['rWh']+r['rX']+r['rIn']
        if k=='arm': return r['xc']-r['xr']
        return r.get(k)
    for bench in ('b1','m8'):
        M = matched(bench)
        for nm, lo, hi in (('1 s before', lambda T,w: T[1][w]['today']-1.0, lambda T,w: T[1][w]['today']), ('window', lambda T,w: T[1][w]['today'], lambda T,w: T[1][w]['pop'])):
            print(f'\n{bench} {nm} ({len(M)} waves; lying rows prone/push; per-wave median then median | per-wave mean then mean)')
            for k in keys:
                res = []
                for arm in (2,3):
                    pm = []; pa = []
                    for s,w,T,K in M:
                        A = (T,K)[arm-2]
                        rows = [r for r in A[0][w] if lo(T,w) <= r['t'] < hi(T,w) and r['ph'] in ('prone','push')]
                        v = [val(r,k) for r in rows]
                        pm.append(med(v)); pa.append(mean(v))
                    res.append((med(pm), mean(pa)))
                n = 3 if k in ('Lz','Bz','xr','xc','xk','arm') else 1
                d = None if res[0][0] is None or res[1][0] is None else res[1][0]-res[0][0]
                print(f'  {k:5s} T {fm(res[0][0],n):>8} K {fm(res[1][0],n):>8} (K-T {fm(d,n):>7}) | means T {fm(res[0][1],n):>8} K {fm(res[1][1],n):>8}')

def closure():
    for bench in ('b1','m8'):
        for arm in ('T','K'):
            mx = 0; n = 0; nap = 0; worst = None; rel = 0
            for seed in (1,2,3):
                q,_,_ = load(bench,arm,seed)
                for w, rows in q.items():
                    for r in rows:
                        if r['ph'] not in ('prone','push'): continue
                        if r.get('ap'): nap += 1; continue
                        n += 1
                        if abs(r['rCl']) > mx: mx = abs(r['rCl']); worst = (seed,w,r['t'],r['rCl'],r['mRid'])
                        lim = max(1.0, 0.01*abs(r['mRid']))
                        if abs(r['rCl']) > lim: rel += 1
            print(f'{bench} {arm}: {n} lying rows with no substep apart, worst |rCl| {fm(mx,3)} N.m at {worst}; over the limit {rel}; rows with a substep apart {nap}')

def flat():
    import glob, os
    files = [f'{R}/flat/flat.jsonl'] + sorted(glob.glob(f'{R}/a1/flat_*.jsonl'))
    for fn in files:
        rows = [json.loads(l) for l in open(fn)]
        q = [r for r in rows if r['kind']=='q']
        segs = collections.OrderedDict()
        for r in q: segs.setdefault(r.get('seg'), []).append(r)
        out = []
        for sg, rs in segs.items():
            rs.sort(key=lambda r:r['t']); t0, t1 = rs[0]['t'], rs[-1]['t']
            half = [r for r in rs if r['t'] >= t0 + 0.5*(t1-t0)]
            out.append(f"{sg}[{t0:.1f}-{t1:.1f}s n{len(rs)}]: pit {fm(med([r['pit'] for r in half]),1)} cN {fm(100*med([r['cN'] for r in half]),1)} cm cT {fm(100*med([r['cT'] for r in half]),1)} vW {fm(3.6*med([r['vW'] for r in half]),1)} km/h atk {fm(med([r['atk'] for r in half]),1)} rWh {fm(mean([r['rWh'] for r in half]),1)} xr {fm(med([r['xr'] for r in half]),3)} rG {fm(med([r['rG'] for r in half]),0)}")
        print(os.path.basename(fn)); [print('   ', o) for o in out]

{'counts':counts,'timeline':timeline,'budget':budget,'closure':closure,'flat':flat}[CMD]()
