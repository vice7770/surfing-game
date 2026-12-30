# q12: what a sliding tail would bring (`slide`, the fins' hold taken away for a while), new hull. sl0 / sl3: none / 0.3 of it from the stick on, 0.6 s; sl0u: none from upright on, 0.5 s; sl0w: sl0 with the spin while the feet press; sl0l: sl0 with light feet from upright on. usage: plansq12.py FOLDER
import json,sys
B=sys.argv[1]; Z=json.load(open(B+'/plans/z2.json')); P=[p for p in Z if not p.get('from')]; W={'load':.9,'near':10,'most':.12}
for p in Z:
    if not p['name'].startswith('time'): continue
    for g,s in (('sl0',{'slide':[0,-90,.6]}),('sl3',{'slide':[.3,-90,.6]}),('sl0u',{'slide':[0,0,.5]}),('sl0w',{'slide':[0,-90,.6],'whirl':W}),('sl0l',{'slide':[0,-90,.6],'lightOver':[0,30,.35,.38]})): P.append({**p,'name':f"{p['name']} {g}",'set':s})
json.dump(P,open(B+'/plans/q12.json','w')); print(len(P))
