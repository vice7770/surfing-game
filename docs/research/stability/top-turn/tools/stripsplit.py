# stripsplit.py TAG: on the strip's steep climbs and the turns that come round, by where the body is at the throw and how long the button was held before it
import os,sys
s=open(os.environ['TT']+'/py/stripwhy.py').read(); s=s[:s.index('med=lambda')]; exec(s)
A=[(r,k) for k,v in G.items() for r in v]; med=lambda L:f'{np.nanmedian(L):.2f}' if L else '-'
print('all',len(A))
for lab,f,cuts in(('body off square to the water at the throw',lambda r:r['over'][r['o']],(-90,-60,-50,-40,-30,-20,-10,90)),('lean at the throw',lambda r:r['lean'][r['o']],(-90,-35,-30,-25,-20,-15,-10,90)),('s from the button to the throw',lambda r:r['d']['m']['throw']['t']-r['d']['m']['button']['t'],(0,.25,.4,.6,1.5)),('feet press at the throw, cm (- to the wave)',lambda r:r['cop'][r['o']],(-20,-12,-9,-6,-3,0,20)),('water at the throw',lambda r:r['slope'][r['o']],(0,10,15,20,30,90)),('height at the throw',lambda r:r['face'][r['o']],(0,.2,.4,.6,.8,1.1))):
    for lo,hi in zip(cuts,cuts[1:]):
        q=[(r,k) for r,k in A if lo<=f(r)<hi]
        if q: print(f"  {lab} {lo}..{hi}: {len(q)} rides, {len({r['d']['wave'] for r,k in q})} starts, come round {sum(k=='round' for r,k in q)}, body past square to the water {sum(np.nanmax(r['over'][r['o']:r['n']])>0 if r['n']>r['o']+1 else False for r,k in q)}, up after the throw {med([(r['d']['fell'] or r['d']['ends'])-r['d']['m']['throw']['t'] for r,k in q])} s")
print('left between the throw and the crest (front < 0.3 m), s:')
