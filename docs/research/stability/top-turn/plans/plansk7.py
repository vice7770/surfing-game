# k7: the button pressed on the climb and the stick thrown late, near the top: the lean let out from the button on (`climb`, deg), or not
import json,sys
B=sys.argv[1]; P=[]
A={'base':{},'c25':{'climb':25},'c12':{'climb':12},'c0':{'climb':0}}
for k,leg,a in (('C','l2',.1),('L','r2',.1)):
    for n,w in ((-65,.8),(-55,.5),(-55,.65),(-40,.5),(-40,.65),(-25,.35),(-25,.5),(-15,.35),(-15,.5)):
        t=f'trunk {k} {n}'
        if not any(p['name']==t for p in P): P.append({'name':t,'steps':[{leg:[1,.1 if leg=='l2' else 0,.1],'stick':[.75,a,.1],'until':{'round':n,'since':5.5}},{'until':{'t':1}}],'trims':False,'ends':8})
        for g,s in A.items():
            wind=[{leg:[0,0,.05],'snap':1,'until':{'t':w}}] if w else []
            P.append({'name':f'{k} {n}/{w} {g}','from':{'of':t,'step':1},'set':{'its':s} if s else {},'steps':wind+[{'stick':[-1,0,.1],leg:[0,0,.05],'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}],'trims':False,'ends':8})
json.dump(P,open(B+'/plans/k7.json','w')); print(len(P))
