# q8: the legs long until the body is upright, then folded fast. z2's hands with the stick at a set time: fu = the fold only from upright on; ful / ful3 = so fast that the feet carry 0.15 / 0.35 of the weight until it leans 30 over; f-10l = from
# 10 before upright on; f14l = 0.14 s after the stick, light from upright on; fuls = ful with the hips' spin of 100 N m for 0.2 s from upright on. usage: plansq8.py FOLDER
import json,sys
B=sys.argv[1]; Z=json.load(open(B+'/plans/z2.json')); P=[p for p in Z if not p.get('from')]; L=lambda s,a=0:[a,30,s]
for p in Z:
    if not p['name'].startswith('time'): continue
    for g,s in(('fu',{'foldAt':0}),('ful',{'foldAt':0,'lightOver':L(.15)}),('ful3',{'foldAt':0,'lightOver':L(.35)}),('f-10l',{'foldAt':-10,'lightOver':L(.15,-10)}),('f14l',{'foldAfter':.14,'lightOver':L(.15)}),('fuls',{'foldAt':0,'lightOver':L(.15),'spin':[0,100,.2]})): P.append({**p,'name':f"{p['name']} {g}",'set':s})
json.dump(P,open(B+'/plans/q8.json','w')); print(len(P))
