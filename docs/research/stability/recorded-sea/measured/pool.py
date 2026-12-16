"""pool.py <root:sea,sea,..> ... -- <arm ...>: the same rides of several arms pooled over seas (only rides every arm has), by kind of drive and side.
Heading toward the stick and lean 0.5, 1, 1.5, 2 s after the stick (median over the rides still up); rides up to the end; falls in the first 2 s, balance falls (bala), other ends; seconds ridden after 2 s per balance fall; mean speed after 1 s.
env STICK=0.8, TREAD=<first seconds not counted as a fall of the drive, default 0>"""
import json, sys, os, statistics as st
i = sys.argv.index('--'); roots = [a.split(':') for a in sys.argv[1:i]]; arms = sys.argv[i + 1:]
T0 = float(os.environ.get('STICK', '0.8')); AT = (0.5, 1.0, 1.5, 2.0)
unwrap = lambda a: (a + 540) % 360 - 180
D = {}
for arm in arms:
    for root, seas in roots:
        for s in seas.split(','):
            p = next((q for g in 'VUW' for q in [f'runs/{root}/{arm}/{g}/big_s{s}.jsonl'] if os.path.exists(q)), None)
            if not p: continue
            for l in open(p):
                if l.startswith('{"kind":"exp"') or l.startswith('{"kind":"true"') or l.startswith('{"kind": "true"'): continue
                try: d = json.loads(l)
                except ValueError: continue
                if d['kind'] in ('ride', 'summary') and d.get('script'): D.setdefault(arm, {}).setdefault((root, s, d['wave'], d['script']), {})[d['kind']] = d
keys = None
for arm in arms:
    k = {q for q, v in D.get(arm, {}).items() if 'ride' in v and 'summary' in v and v['summary'].get('standSea') is not None}
    keys = k if keys is None else keys & k
kind = lambda k: ('line' if 'line' in k[3] else 'surf' if 'surf' in k[3] else k[3].split(':')[-1]) + ' ' + ('R' if k[3].rstrip().endswith('R') else 'L' if k[3].rstrip().endswith('L') else '-')
print(f'{len(keys)} rides every arm has'); print('drive   arm    n | heading after ' + '/'.join('%g' % a for a in AT) + ' s | lean at the same | to the end | under 2 s | balance falls, other | s a balance fall | middle up | speed')
for g in sorted({kind(k) for k in keys}) + ['all']:
    for arm in arms:
        H = [[] for _ in AT]; B = [[] for _ in AT]; ends = []; V = []; early = bal = oth = full = 0; secs = 0
        for k in keys:
            if g != 'all' and kind(k) != g: continue
            v = D[arm][k]; d, e = v['ride'], v['summary']; f = e.get('fellAfterStand'); h = d['h']; n = len(h); end = f if f is not None else n / 60
            ends.append(end); full += f is None; b = (e.get('cause') or '').startswith('bala')
            early += f is not None and f < 2
            if f is not None and f >= 2: bal += b; oth += not b
            secs += max(0, end - 2); i0 = round(T0 * 60); sg = 1 if kind(k).endswith('L') else -1
            V += [x for x in d['v'][60:int(end * 60)] if x is not None]
            if i0 >= n or h[i0] is None: continue
            for q, a in enumerate(AT):
                j = i0 + round(a * 60)
                if j < min(n, int(end * 60)) and h[j] is not None: H[q].append(sg * unwrap(h[j] - h[i0])); B[q].append(sg * (d['b'][j] or 0))
        if not ends: continue
        m = lambda X: ' '.join('%5.1f' % st.median(x) if x else '    -' for x in X)
        print(f"{g:7s} {arm:5s} {len(ends):3d} | {m(H)} | {m(B)} | {full:3d} | {early:3d} | {bal:3d}, {oth:3d} | {secs / max(1, bal):5.1f} | {st.median(ends):5.2f} | {st.mean(V) if V else 0:.1f}")
