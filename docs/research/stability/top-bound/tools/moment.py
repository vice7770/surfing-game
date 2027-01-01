"""How much of a movement's loss is the moment of the button? (README, "Are arrivals on their way up turned?"): for every low turn of own.py's output a grid of 30 hands without the sea's misses (the button 0.15 s before to 0.05 s after its moment, 0.25 to 0.5 s to the throw), then 24 fresh rides with the button held to the grid's best row (+-0.02 s), by the hand alone and with the sea's misses.
usage: moment.py <config.json of skills.py> <out.jsonl of own.py> <out.json>"""
import json,os,sys
import numpy as np
from importlib.machinery import SourceFileLoader
S=SourceFileLoader('skills',os.path.join(os.path.dirname(os.path.abspath(__file__)),'skills.py')).load_module(); rng=np.random.default_rng(909); OFF=(-.15,-.1,-.05,0,.05); GAP=(.25,.3,.35,.4,.45,.5); out=[]
for d in map(json.loads,open(sys.argv[2])):
    n=d['low']; y=np.array(d['movement']['y'],float); plan=d['movement']['plan']; v=S.ride([(y,dict(low=n,hand=dict(off=o,gap=g),miss={})) for o in OFF for g in GAP],plan); by={o:v[i*6:(i+1)*6] for i,o in enumerate(OFF)}; print(n,'real',S.W(v,'real'),'of 30')
    for o in OFF: print('   ',f'{o:+.2f}',' '.join(('G' if x.get('good') else 'R' if S.real(x) else 'w' if x.get('whole') else '.')+f"{(x.get('nose') or 0):3.0f}" for x in by[o]))
    k=max(OFF,key=lambda o:(S.W(by[o],'real'),-abs(o+.05))); r={}
    for nm,ms in(('hand',False),('sea',True)): r[nm]=S.tell(S.ride([(y,dict(low=n,hand=dict(off=round(float(k+rng.uniform(-.02,.02)),3),gap=round(float(rng.uniform(.25,.5)),3)),miss=S.miss(rng,n) if ms else {})) for _ in range(24)],plan))
    print('    the best row',k,'| fresh, real of 24: the hand alone',r['hand']['real'],'with the sea',r['sea']['real'],flush=True); out.append(dict(low=n,grid=S.W(v,'real'),row=k,**r))
json.dump(out,open(sys.argv[3],'w'))
