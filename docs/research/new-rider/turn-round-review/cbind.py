"""Which of W1's three conditions binds on the held line (A0), per water/psi/stance: seconds riding; riding with share>=0.3;
riding with ground>=6; riding with both (the pass needs >= 2 s of both). p50 over lines; and the share p50 at 1/2/3 s."""
import json, os, sys, statistics as st
bots = sys.argv[1]
def q(xs, p=0.5):
    xs = sorted(xs); 
    if not xs: return float('nan')
    i = (len(xs)-1)*p; lo = int(i); hi = min(lo+1, len(xs)-1); return xs[lo] + (xs[hi]-xs[lo])*(i-lo)
def at(samples, t):
    best = None
    for x in samples:
        if abs(x['t'] - t) < 1/120 + 1e-9: best = x
    return best
for water in ('today', 'kin'):
    for c in (0, 1):
        for psi in (50, 60):
            ride = []; sh = []; gr = []; both = []; s1 = {1: [], 2: [], 3: []}
            for s in (1, 2, 3):
                d = json.load(open(os.path.join(bots, 'A0', f'{water}_s{s}.json')))
                for b in d['bots']:
                    if b['psi'] != psi or b['compress'] != c: continue
                    r = [x for x in b['samples'] if x['riding']]
                    ride.append(len(r)/60); sh.append(sum(1 for x in r if x['share'] >= 0.3)/60)
                    gr.append(sum(1 for x in r if x['ground'] >= 6)/60); both.append(sum(1 for x in r if x['share'] >= 0.3 and x['ground'] >= 6)/60)
                    for T in (1, 2, 3):
                        x = at(b['samples'], T)
                        if x and x['riding']: s1[T].append(x['share'])
            n = len(ride)
            print(f"{water:5} {'Compress' if c else 'tall':8} psi {psi}: n {n} | riding p50 {q(ride):.2f} s | share>=0.3 {q(sh):.2f} | ground>=6 {q(gr):.2f} | both {q(both):.2f} | >=2 s: riding {sum(x>=2 for x in ride)}, share {sum(x>=2 for x in sh)}, ground {sum(x>=2 for x in gr)}, both {sum(x>=2 for x in both)} | share p50 at 1/2/3 s {q(s1[1]):.2f}/{q(s1[2]):.2f}/{q(s1[3]):.2f} (n {len(s1[1])}/{len(s1[2])}/{len(s1[3])})")
