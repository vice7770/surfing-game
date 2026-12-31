# q10: how deep and how light. q8's ful3 (the legs long until the body is upright, then folded so fast that the feet carry 0.35 of the weight until it leans 30 over, 0.45 m deep at most) with 0.30 and 0.38 m (d30, d38), with half the weight (h5),
# and with the spin given while the feet press (d38w: plansq9.py's w12c). usage: plansq10.py FOLDER
import json,sys
B=sys.argv[1]; Z=json.load(open(B+'/plans/z2.json')); P=[p for p in Z if not p.get('from')]
for p in Z:
    if not p['name'].startswith('time'): continue
    for g,s in(('d30',{'lightOver':[0,30,.35,.3]}),('d38',{'lightOver':[0,30,.35,.38]}),('h5',{'lightOver':[0,30,.5,.38]}),('d38w',{'lightOver':[0,30,.35,.38],'whirl':{'coast':.25}})): P.append({**p,'name':f"{p['name']} {g}",'set':{'foldAt':0,**s}})
json.dump(P,open(B+'/plans/q10.json','w')); print(len(P))
