# q6: push, then light. z2's hands whose stick goes over at a set time after the button, on the Snap as built (q3's b18 is the ride beside them). h25 / h15: the stance is kept with the button and let go 0.25 / 0.15 s before the stick, so
# that the legs push at the end of the climb (a hand alone, no change of the game); l: once the body is upright the legs fold so fast that the feet carry 0.15 of the weight until it leans 30 over (`lightOver`); h25l / h15l: both;
# p20: legs folded on the climb by the bench, pushing for 0.2 s from the stick on; f14: the fold 0.14 s after the stick. usage: plansq6.py FOLDER
import json,sys
B=sys.argv[1]; Z=json.load(open(B+'/plans/z2.json')); P=[p for p in Z if not p.get('from')]; L={'lightOver':[0,30,.15]}
def held(p,x):
    a,*rest=p['steps']; T=a['until']['t']; k='l2' if 'l2' in a else 'r2'
    return [{k:1,'snap':1,'until':{'t':round(T-x,3)}},{k:[0,0,.05],'snap':1,'until':{'t':x}},*rest]
for p in Z:
    if not p['name'].startswith('time'): continue
    for g,s,x in(('h25',{},.25),('h15',{},.15),('l',L,0),('h25l',L,.25),('h15l',L,.15),('p20',{'pushAt':[.67,.2]},0),('f14',{'foldAfter':.14},0)): P.append({**p,'name':f"{p['name']} {g}",'set':s,**({'steps':held(p,x)} if x else {})})
json.dump(P,open(B+'/plans/q6.json','w')); print(len(P)); print([p for p in P if p['name']=='time L -40/0.5 h25'][0])
