"""Named beginnings side by side on the same low turns, hands and misses, with everything felt written down (README, "One body for many low turns").
usage: pick.py <config.json of skills.py> <variants.json: [{ name, plan, y }]> <out.json> <rides> [the draw's number, 32] [heap]   (written as `begins.py` writes, for `way.py`)"""
import collections,json,os,sys
import numpy as np
from importlib.machinery import SourceFileLoader
S=SourceFileLoader('skills',os.path.join(os.path.dirname(os.path.abspath(__file__)),'skills.py')).load_module()
V=json.load(open(sys.argv[2])); rides=S.draw(np.random.default_rng(int(sys.argv[5]) if len(sys.argv)>5 else 32),S.heap(sys.argv[6] if len(sys.argv)>6 else S.C['heap']),int(sys.argv[4])); tracks=[]; rows=[]; every={}
for w in V:
    y=np.array(w['y'],float); v=S.ride([(y,q) for q in rides],w['plan'],track=True); t=S.tell(v); rows.append([S.price(v),[w['name']],t]); every[w['name']]=[{x:o[x] for x in o if x!='track'} for o in v]
    print(round(rows[-1][0],2),w['name'],t,'cost middle',round(float(np.median([o['cost'] for o in v])),1),'| waited',sum(1 for o in v if o['held']>.001),'| threw before the wave',sum(1 for o in v if o['tt'] is None or o['th'] and o['tt']>o['th']),dict(collections.Counter(o['by'] for o in v).most_common(3)),flush=True)
    tracks+=[dict(by=[w['name']],low=q['low'],hand=q['hand'],v={x:o[x] for x in o if x!='track'},track=o['track'][:o['n']-o['from']]) for q,o in zip(rides,v) if o.get('whole')]
json.dump(dict(rides=rides,first=rows,plans={w['name']:w['plan'] for w in V},ys={w['name']:w['y'] for w in V},tracks=tracks,v=every),open(sys.argv[3],'w')); print('low turns that came round',len({t['low'] for t in tracks}),'of',len({q['low'] for q in rides}))
