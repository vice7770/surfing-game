# q3: z2's hands on the Snap that takes the surfer over quickly from any lean and moves the hips back from the button on, with the way back at 0, 0.12, 0.18 and 0.24 m (`SNAP_MOVE.back`). usage: plansq3.py FOLDER
import json,sys
B=sys.argv[1]; Z=json.load(open(B+'/plans/z2.json')); P=[p for p in Z if not p.get('from')]
for p in Z:
    if p.get('from'): P+=[{**p,'name':f"{p['name']} b{int(m*100)}",'set':{'its':{'back':m}}} for m in(0,.12,.18,.24)]
json.dump(P,open(B+'/plans/q3.json','w')); print(len(P))
