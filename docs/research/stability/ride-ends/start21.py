"""start21.py: the stand itself, wave by wave: is it the surfer's own wave, and does the board go?"""
from class21 import *
COLS,R,W=load('next11.pickle')
X=rides('next11.pickle','score2-next11.jsonl','score3-next11.jsonl',newgame); by=collections.defaultdict(list)
for r in X: by[r['wave']].append(r)
print('wave      | down of 18, classes | at the stand: v, through, own m, crest, slope, nose, high, white at board | through at 0.5, 1.0 s, own at 0.5, 1.0 | straight: most through, end')
for w in sorted(by):
    g=R[(*w,'straight')]; P=g['p']; I=sorted(P); f=P[I[0]]; at=lambda t:P.get(round(t*20)); s=g['stand']
    um=max(P[i][2] for i in I if P[i][0]<=4.5)
    a,b=at(.5),at(1.0)
    print(w,f"{sum(r['T'] is not None for r in by[w]):2d} {dict(collections.Counter(r['cls'] for r in by[w] if r['T'] is not None))} | {f[1]:.1f} {f[2]:.1f} {g['own'][I[0]][0]:.1f} {f[C['crestSpeed']] or 0:.1f} s{f[C['slopeBeach']]:.0f} n{f[3]:.0f} {f[18]:+.2f} {f[19]} | "+(f"{a[2]:.1f} {b[2]:.1f} | {g['own'][10][0]:.1f} {g['own'][20][0]:.1f}" if a and b else '-')+f" | {um:.1f} {life(g['end'])}", {k:s[k] for k in s if k in('white','ahead','slope')})
