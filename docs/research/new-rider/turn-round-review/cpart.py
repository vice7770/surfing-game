"""Coordinator's own reader for 3.9j part C (written from the README's stated definitions; not the builder's bots.py).
usage: python3 -I cpart.py <bots dir> <ref w1b-bots dir>
"""
import json, os, sys, re, statistics as st, collections
bots_dir, ref = sys.argv[1], sys.argv[2]
FR = 60.0
def load(p):
    with open(p) as f: return json.load(f)
def endkind(e):
    e = e or ''
    for k in ('balance', 'lost board', 'held', 'wave', 'whitewater'):
        if e.startswith(k): return k
    return e.split(' at ')[0] or '?'
def endtime(e):
    m = re.search(r'at ([0-9.]+) s', e or ''); return float(m.group(1)) if m else None
def q(xs, p):
    xs = sorted(xs); 
    if not xs: return None
    i = (len(xs) - 1) * p; lo = int(i); hi = min(lo + 1, len(xs) - 1); return xs[lo] + (xs[hi] - xs[lo]) * (i - lo)
data = {}
for arm in ('A0', 'A1'):
    for water in ('today', 'kin'):
        for s in (1, 2, 3):
            p = os.path.join(bots_dir, arm, f'{water}_s{s}.json')
            if os.path.exists(p): data[(arm, water, s)] = load(p)
print('C1, the held line')
for water in ('today', 'kin'):
    for psi in (50, 60):
        for c in (0, 1):
            row = []
            for arm in ('A0', 'A1'):
                lines = passes = 0; psis = []; lock = []; ends = collections.Counter()
                for s in (1, 2, 3):
                    d = data.get((arm, water, s))
                    if not d: continue
                    for i, b in enumerate(d['bots']):
                        if b['psi'] != psi or b['compress'] != c: continue
                        if 'end' not in b: continue  # cut by the run's end: excluded, as the README's 44 a cell
                        lines += 1
                        good = sum(1 for x in b['samples'] if x['riding'] and x['share'] >= 0.3 and x['ground'] >= 6) / FR
                        passes += good >= 2.0
                        ends[endkind(b.get('end') or 'cut')] += 1
                        steer = d['heldSteer'][i]
                        for j, x in enumerate(b['samples']):
                            if x['riding'] and x['t'] >= 0.5:
                                psis.append(x['psiNow'])
                                if j < len(steer): lock.append(abs(steer[j]) >= 0.999)
                row.append(f"{arm}: lines {lines} pass {passes} psi p50 {q(psis,0.5):.1f} (p10 {q(psis,0.1):.1f} p90 {q(psis,0.9):.1f}) lock {100*sum(lock)/max(1,len(lock)):.0f}% ends {dict(ends)}")
            print(f"  {water} psi {psi} {'compress' if c else 'tall'}:\n    " + "\n    ".join(row))
print('\nC2, the S-line')
for water in ('today', 'kin'):
    for arm in ('A0', 'A1'):
        n = 0; ends = collections.Counter(); tend = []; turns = 0; survive = collections.Counter()
        for s in (1, 2, 3):
            d = data.get((arm, water, s))
            if not d: continue
            for L in d['slines']:
                n += 1; ends[endkind(L.get('end') or 'cut')] += 1; t = endtime(L.get('end')); tend.append(t if t is not None else 99)
                turns += len(L.get('turns') or [])
                last = max(x['t'] for x in L['samples'] if x['riding']) if any(x['riding'] for x in L['samples']) else 0
                for T in (1, 2, 5, 8):
                    survive[T] += last >= T - 1e-9
        print(f"  {water} {arm}: lines {n}, ends {dict(ends)}, end time p50 {q(tend,0.5):.2f} max {max(tend):.2f}, turns {turns}, standing at 1/2/5/8 s {[survive[T] for T in (1,2,5,8)]}")
print('\nA0 held-line bots against W1b vb-big-N (bots array)')
for s in (1, 2, 3):
    p = os.path.join(ref, f'vb-big-{s}.json')
    if not os.path.exists(p): print('  seed', s, 'no reference file'); continue
    r = load(p); a = data[('A0', 'today', s)]
    print('  seed', s, 'bots equal:', r['bots'] == a['bots'], 'n', len(r['bots']), len(a['bots']))
