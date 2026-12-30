# k5: the Snap as built (`?snapMove=rhythm`), one of its numbers changed at a time (`set.its`): the weight to the back foot once the body is nearly over, and how much of it the balance is told; the lean over the new side; the legs' depth
import json,sys
B=sys.argv[1]; P=[]
A={'base':{},'back.1':{'back':.1},'back.1-untold':{'back':.1,'known':0},'back.15':{'back':.15},'back.15-late':{'back':.15,'from':10},'lean60':{'lean':60},'lean42':{'lean':42},'crouch':{'fold':.65},'tall':{'fold':0}}
for k,leg,a in (('C','l2',.1),('L','r2',.1)):
    for n,w in ((-55,.3),(-40,.2),(-40,.35),(-25,.0),(-25,.2),(-15,.0),(-10,.0)):
        t=f'trunk {k} {n}'
        if not any(p['name']==t for p in P): P.append({'name':t,'steps':[{leg:[1,.1 if leg=='l2' else 0,.1],'stick':[.75,a,.1],'until':{'round':n,'since':5.5}},{'until':{'t':1}}],'trims':False,'ends':8})
        for g,s in A.items():
            wind=[{leg:[0,0,.05],'snap':1,'until':{'t':w}}] if w else []
            P.append({'name':f'{k} {n}/{w} {g}','from':{'of':t,'step':1},'set':{'its':s} if s else {},'steps':wind+[{'stick':[-1,0,.1],leg:[0,0,.05],'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}],'trims':False,'ends':8})
json.dump(P,open(B+'/plans/k5.json','w')); print(len(P))
