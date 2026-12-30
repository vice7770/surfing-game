# the turn back alone: a surfer put down on the steep wall already going up it, and the stick thrown over at once; what the game's top turn can do when nothing before it went wrong
import json,sys,itertools
B,tag,wave=sys.argv[1],sys.argv[2],int(sys.argv[3]); F={}
for l in open(f'{B}/runs/faces-{tag}.jsonl'):
    o=json.loads(l)
    if o['wave']==wave: F[round(o['t'],1)]={c[0]:c for c in o['cells']}
P=[]
for t in (8.5,9,9.5,10):
    C=F.get(t) or {}; S=[c for c in C.values() if c[3]>=42]
    if not S: continue
    mid=sorted(c[0] for c in S)[len(S)//2]
    for x,ahead,rnd,v in itertools.product((mid-3,mid+3),(1.5,2.5,3.5),(45,60),(5,7)):
        if x not in C: continue
        for act in ('stick','snap','R2'):
            for st in ('','noFall'):
                s=[{'r2':[1,0,.05] if act=='R2' else 0,'until':{'t':.05}},{'stick':-1,'snap':[1,0,.05] if act=='snap' else 0,'until':{'t':1.2}},{'stick':0,'snap':0,'r2':0}]
                P.append({'name':f'{t} {x} {ahead} {rnd} {v} {act} {st or "as it is"}','steps':s,'place':{'t':t,'along':x,'crest':C[x][1],'ahead':ahead,'round':rnd,'speed':v},'ends':t+2.5,**({'set':{st:1}} if st else {})})
json.dump(P,open(f'{B}/plans/s2.json','w')); print(len(P))
