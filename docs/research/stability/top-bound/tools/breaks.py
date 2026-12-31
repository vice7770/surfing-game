"""What breaks one body on many low turns (README, "One body for many low turns"): named bodies on every low turn of some heaps, with the player's hand and the sea's misses and without, and one low turn many times.
usage: breaks.py <config.json of skills.py> <bodies.json: [{ name, plan, y }]> <out.json> <heaps with commas> <ways with commas: 'drawn' (hand and miss drawn), 'hand' (the hand drawn, no miss), 'miss' (the plan's own hand, the miss drawn), 'clean' (neither)> [a low turn's name, times]"""
import json,os,sys
import numpy as np
from importlib.machinery import SourceFileLoader
S=SourceFileLoader('skills',os.path.join(os.path.dirname(os.path.abspath(__file__)),'skills.py')).load_module()
B=json.load(open(sys.argv[2])); names=[x for h in sys.argv[4].split(',') if h for x in S.heap(h)]; out=[]; rng=np.random.default_rng(909); base=[dict(low=n,hand=S.hand(rng),miss=S.miss(rng,n)) for n in names]
if len(sys.argv)>6: base=[dict(low=sys.argv[6],hand=S.hand(rng),miss=S.miss(rng,sys.argv[6])) for _ in range(int(sys.argv[7]))]
for b in B:
    y=np.array(b['y'],float); own=dict(off=0.,gap=round(b['plan']['gap']+(y[1]-y[0])*0,3))
    for w in sys.argv[5].split(','):
        rides=[dict(low=q['low'],hand=q['hand'] if w in('drawn','hand') else own,miss=q['miss'] if w in('drawn','miss') else {}) for q in base]; v=S.ride([(y,q) for q in rides],b['plan'],track=True)
        rows=[dict(low=q['low'],hand=q['hand'],miss=q['miss'],v={k:o[k] for k in o if k!='track'},track=o['track'][:o['n']-o['from']+20]) for q,o in zip(rides,v)]; out.append(dict(body=b['name'],way=w,rows=rows)); print(b['name'],'|',w,S.tell(v),{k:x[1:] for k,x in S.apart(rides,v).items()},flush=True)
json.dump(out,open(sys.argv[3],'w'))
