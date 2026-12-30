# k4: the lean comes out as the legs go long (`climb`), then the deep lean on the new side. The button with the nose at N0 (the stance let go), the stick w s later
import json,sys
B=sys.argv[1]; P=[]
F={'fold':1}; L={**F,'lean':50}
A={'ships':None,'fold':F,'lean50':L,'c34':{**L,'climb':34},'c25':{**L,'climb':25},'c12':{**L,'climb':12},'lean58':{**F,'lean':58}}
for k,leg,a in (('C','l2',.1),('L','r2',.1)):
    for n,w in ((-65,.45),(-65,.65),(-55,.3),(-55,.5),(-40,.2),(-40,.35),(-25,.0),(-25,.2)):
        t=f'trunk {k} {n}'
        if not any(p['name']==t for p in P): P.append({'name':t,'steps':[{leg:[1,.1 if leg=='l2' else 0,.1],'stick':[.75,a,.1],'until':{'round':n,'since':5.5}},{'until':{'t':1}}],'trims':False,'ends':8})
        for g,s in A.items():
            wind=[{leg:[0,0,.05],'snap':1,'until':{'t':w}}] if w else []
            P.append({'name':f'{k} {n}/{w} {g}','from':{'of':t,'step':1},'set':{'roll':1,'kick':{'roll':1,**s}} if s is not None else {},'steps':wind+[{'stick':[-1,0,.1],leg:[0,0,.05],'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}],'trims':False,'ends':8})
json.dump(P,open(B+'/plans/k4.json','w')); print(len(P))
