# q9: the spin given while the feet still press (tools/settings.ts `whirl`), z2's hands with the stick at a set time: w12 = from the load falling through 0.9 body weights, the body within 10 degrees of upright, for 0.12 s at most, as much as the
# hips and the grip give; c = for 0.25 s after it the balance may not twist the board back; w20c = 0.2 s; g12c = up to 1.8 times the hips' strength where the grip holds it; w12cu = w12c with the legs folding only from upright on.
# usage: plansq9.py FOLDER
import json,sys
B=sys.argv[1]; Z=json.load(open(B+'/plans/z2.json')); P=[p for p in Z if not p.get('from')]
for p in Z:
    if not p['name'].startswith('time'): continue
    for g,s in(('w12',{'whirl':{}}),('w12c',{'whirl':{'coast':.25}}),('w20c',{'whirl':{'most':.2,'coast':.25}}),('g12c',{'whirl':{'free':1.8,'coast':.25}}),('w12cu',{'whirl':{'coast':.25},'foldAt':0})): P.append({**p,'name':f"{p['name']} {g}",'set':s})
json.dump(P,open(B+'/plans/q9.json','w')); print(len(P))
