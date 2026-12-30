# q11: folded with the stick as in the code, and light from upright on, more gently than q6's l: the feet at 0.35 of the weight, 0.38 m deep at most (l3), at 0.5 and 0.30 m (l5); l3 with the hips 0.24 m back (b24l3). usage: plansq11.py FOLDER
import json,sys
B=sys.argv[1]; Z=json.load(open(B+'/plans/z2.json')); P=[p for p in Z if not p.get('from')]
for p in Z:
    if not p['name'].startswith('time'): continue
    for g,s in(('l3',{'lightOver':[0,30,.35,.38]}),('l5',{'lightOver':[0,30,.5,.3]}),('b24l3',{'lightOver':[0,30,.35,.38],'its':{'back':.24}})): P.append({**p,'name':f"{p['name']} {g}",'set':s})
json.dump(P,open(B+'/plans/q11.json','w')); print(len(P))
