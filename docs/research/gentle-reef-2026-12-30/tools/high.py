"""high.py <look today> <look trial> <waves, comma> : the height from foot to crest at the same places on both floors, by the crest's way to the reef's edge (sea.py reads it beside the white, whose end lies elsewhere on the two floors)."""
import json, sys
import numpy as np
from bends import series
from sea import EDGE
A,B=[json.load(open(p+'.json')) for p in sys.argv[1:3]]; X=[int(v) for v in range(60,-41,-10)]
def table(look,w):
    x=np.arange(look['w'])+look['x0']; F=w['frames']; y=np.array([series(f,'y')-series(f,'low') for f in F]); z=np.array([series(f,'z') for f in F]); wh=np.array([series(f,'white') for f in F]); o={}
    for c in X:
        cols=np.where(abs(x-c)<=2)[0]; at=lambda lo,hi:np.nanmedian([np.nanmean(y[:,i][(z[:,i]-EDGE(x[i])>=lo)&(z[:,i]-EDGE(x[i])<hi)]) for i in cols]); o[c]=(at(-10,-5),at(-5,0),at(0,5),at(5,10))
    return o
for n in sys.argv[3].split(','):
    a,b=[table(l,next(w for w in l['waves'] if w['wave']==int(n))) for l in (A,B)]
    print('wave',n,'height today -> trial at x, by the crest\'s way to the edge (-10..-5, -5..0, 0..5, 5..10 m over it)')
    for k in range(4): print('   ',('-10..-5','-5..0','0..5','5..10')[k].rjust(8),' '.join(f'{c}: {a[c][k]:.2f}>{b[c][k]:.2f}' for c in X),'| middle difference %.2f'%np.nanmedian([b[c][k]-a[c][k] for c in X]))
