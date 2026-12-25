"""counts.py FOLDER : the near end of today's reef in the game's own seas (the reef builder's runs, 20 rows a second): every wall that stands (share 0.9 or more) at the white's end between x 55 and 30, and how
much of that way it is high enough to throw a lip, a slit, a tube. Height over the 1.70 m of the top: 0.92 a lip and no tube, 1.05 a slit, 1.18 a tube (the runs)."""
import sys,json
import numpy as np
F=sys.argv[1]
def rows(p):
    for l in open(p):
        try: q=json.loads(l)
        except ValueError: continue
        yield q
for part,names in (('the game\'s seas',('reef.game.B1t','reef.game.B2t','reef.game.B3t')),('the films\' seas',('reef.film.B1t','reef.film.B2t'))):
    tot={k:0 for k in (1.0,1.05,1.1,1.18,1.22)}; n=0; secs=0
    for nm in names:
        W={}
        for q in rows(f'{F}/{nm}.jsonl'):
            r=q if 'at' in q else q.get('wall') if isinstance(q.get('wall'),dict) else None
            if r is None or not r.get('at') or r['at'][0] is None: continue
            h,g=r['at'][0][0],r['at'][0][1]
            if g>=.9 and 30<=r['x']<=55: W.setdefault(r['id'],[]).append((r['t'],r['x'],h))
        out=[]
        for i,R in W.items():
            R=np.array(sorted(R)); 
            if len(R)<8: continue
            n+=1; q=R[:,2]/1.70; best=np.array([np.convolve(q,np.ones(8)/8,'valid').max()])
            for k in tot: tot[k]+=int((q>=k).mean()*(R[-1,0]-R[0,0])>=.5)
            out.append((float(np.median(R[:,2])),i,f'#{i} {R[0,0]:.1f}-{R[-1,0]:.1f} s x {R[0,1]:.0f}-{R[-1,1]:.0f} H {np.median(R[:,2]):.2f} ({R[:,2].min():.2f}-{R[:,2].max():.2f}) H/d {np.median(q):.2f} tube {100*(q>=1.18).mean():.0f}% of {R[-1,0]-R[0,0]:.1f} s'))
        print(nm); [print('  ',o[2]) for o in sorted(out,reverse=True)]
    print(part,'walls',n,'| with half a second or more at H/d',tot)
