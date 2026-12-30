# q1: z2's hands with the button, on `?snapMove=rhythm` as it is (a0) and with one thing changed at a time (tools/settings.ts): the quick way over from any lean, until 12 over the new side (q12) or 45 (q45); the same with the feet light,
# at a third of the body's weight, from 15 on the old side until 30 on the new one (lt)
import json,sys
B=sys.argv[1]; Z=json.load(open(B+'/plans/z2.json')); P=[p for p in Z if not p.get('from')]
for p in Z:
    if p.get('from'): P+=[{**p,'name':f"{p['name']} {g}",'set':s} for g,s in (('a0',{}),('q12',{'quickOver':12}),('q45',{'quickOver':45}),('lt',{'quickOver':12,'lightOver':[-15,30,.33]}))]
json.dump(P,open(B+'/plans/q1.json','w')); print(len(P))
