# The night's rides over each ride's own stretch: night-table.py <folder>: real FPS (mean, nine seconds in ten), the game's speed, worst second, control sum
import json, glob, sys, os
def mid(v, f): v = sorted(v); return v[min(len(v)-1, int(f*len(v)))]
def seconds(rows):
    out, a = [], 0
    for b in range(1, len(rows)):
        t = (rows[b][0]-rows[a][0])/1000
        if t >= 1: out.append((b-a)/t*min(1, (rows[b][5]-rows[a][5])/t)); a = b
    return out
table = {}
for f in sorted(glob.glob(sys.argv[1]+'/*.json')):
    d = json.load(open(f)); rows = d['rows']; s = seconds(rows); wall = (rows[-1][0]-rows[0][0])/1000
    sums = [x[2] for x in d.get('speed') or []]; stand = sum((b[0]-a[0])/1000 for a, b in zip(rows, rows[1:]) if len(a) > 9 and a[9] == 1)
    name = os.path.basename(f)[:-5]; table[name] = (sum(s)/len(s), mid(s, .1), (rows[-1][5]-rows[0][5])/wall, min(s), max(sums) if sums else 0, rows[0][5], rows[-1][5], stand, len(s), s)
if len(sys.argv) > 2 and sys.argv[2] == 'list':
    for n, v in table.items(): print(f"{n:<34} {v[0]:5.1f} {v[1]:5.1f}  sea {v[2]:.3f} worst s {v[3]:5.1f}  sum {v[4]:4.1f}  sea s {v[5]:.0f}-{v[6]:.0f} stood {v[7]:.0f} s")
print()
groups = {}
for n, v in table.items():
    p = n.split('-'); arm = '-'.join(p[:2]); size = p[2]; wave = p[3]; as_ = p[4] if len(p) > 4 else ''
    groups.setdefault((size, as_, arm), {})[wave] = v
for (size, as_, arm), g in sorted(groups.items()):
    every = [x for v in g.values() for x in v[9]]
    print(f"{size:<7}{as_:<11}{arm:<11}{len(g)} waves: {sum(v[0] for v in g.values())/len(g):5.1f} mean of the rides ({min(v[0] for v in g.values()):.1f} to {max(v[0] for v in g.values()):.1f}); nine s in ten {mid(every,.1):5.1f}; seconds under 25: {100*sum(x<25 for x in every)/len(every):4.1f} %; game speed {sum(v[2] for v in g.values())/len(g):.3f}")
