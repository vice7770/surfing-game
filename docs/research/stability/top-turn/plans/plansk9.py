# k9: as k8, the lean out from the button on: at its own pace (c12) or the quick way of `comeUp` (q12, q0)
import json,sys
B=sys.argv[1]; P=[]
A={'c12':{'climb':12},'q12':{'climb':12,'quick':True},'q0':{'climb':0,'quick':True}}
for k,leg,a in (('C','l2',.1),('L','r2',.1)):
    for n,w in ((-55,.35),(-55,.5),(-40,.2),(-40,.35),(-40,.5),(-25,.2),(-25,.35),(-25,.5),(-15,.2),(-15,.35),(-15,.5),(-5,.35)):
        t=f'trunk {k} {n}'
        if not any(p['name']==t for p in P): P.append({'name':t,'steps':[{leg:[1,.1 if leg=='l2' else 0,.1],'stick':[.75,a,.1],'until':{'round':n,'since':5.5}},{'until':{'t':1}}],'trims':False,'ends':8})
        for g,s in A.items():
            P.append({'name':f'{k} {n}/{w} {g}','from':{'of':t,'step':1},'set':{'its':s} if s else {},'steps':[{leg:[0,0,.05],'snap':1,'until':{'t':w}},{'stick':[-1,0,.1],leg:[0,0,.05],'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}],'trims':False,'ends':8})
json.dump(P,open(B+'/plans/k9.json','w')); print(len(P))
