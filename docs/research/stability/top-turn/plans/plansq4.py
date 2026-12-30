# q4: when the legs push. z2's hands on the Snap as built (s0); its fold only 0.14 s after the throw (f14); the legs kept folded on the climb and pushing 0.14 or 0.2 s from the throw on, then folded again (p14, p20): from Crouch's depth
# in both. usage: plansq4.py FOLDER
import json,sys
B=sys.argv[1]; Z=json.load(open(B+'/plans/z2.json')); P=[p for p in Z if not p.get('from')]
for p in Z:
    if p.get('from'): P+=[{**p,'name':f"{p['name']} {g}",'set':s} for g,s in (('s0',{}),('f14',{'foldAfter':.14}),('p14',{'pushAt':[.67,.14]}),('p20',{'pushAt':[.67,.2]}))]
json.dump(P,open(B+'/plans/q4.json','w')); print(len(P))
