# k10: z2's hands on `?snapMove=rhythm` as it is (c12), and with the balance not let twist the board against the turn back once the body is past upright (f1: a limit at nothing on one side; `free` in the trial's code, tools/arm-along.patch)
import json,sys
B=sys.argv[1]; Z=json.load(open(B+'/plans/z2.json')); P=[p for p in Z if not p.get('from')]
for p in Z:
    if p.get('from'): P+=[{**p,'name':f"{p['name']} {g}",'set':{'its':s} if s else {}} for g,s in (('c12',{}),('f1',{'free':1}))]
json.dump(P,open(B+'/plans/k10.json','w')); print(len(P))
