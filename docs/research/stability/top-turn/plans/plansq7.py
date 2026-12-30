# q7: the hips spin the board once the body is upright (tools/settings.ts `spin`), z2's hands pressed at -40 and -25 with the stick at a set time: 60 or 100 N m for 0.25 s, 100 for 0.15 s, 100 from 10 degrees over on; with the feet
# light (0.15 of the weight) from upright to 30 over as well (sl); with the legs' push at the end of the climb and light feet (hsl). usage: plansq7.py FOLDER
import json,sys
B=sys.argv[1]; Z=json.load(open(B+'/plans/z2.json')); Q={p['name']:p for p in json.load(open(B+'/plans/q6.json'))}; P=[p for p in Z if not p.get('from') and not p['name'].endswith('-15')]; L=[0,30,.15]
for p in Z:
    if not p['name'].startswith('time') or ' ' not in p['name'] or p['name'].split(' ')[2].startswith('-15'): continue
    for g,s in(('s60',{'spin':[0,60,.25]}),('s100',{'spin':[0,100,.25]}),('sh',{'spin':[0,100,.15]}),('s10',{'spin':[10,100,.25]}),('sl',{'spin':[0,100,.25],'lightOver':L})): P.append({**p,'name':f"{p['name']} {g}",'set':s})
    P.append({**p,'name':p['name']+' hsl','set':{'spin':[0,100,.25],'lightOver':L},'steps':Q[p['name']+' h15']['steps']})
json.dump(P,open(B+'/plans/q7.json','w')); print(len(P))
