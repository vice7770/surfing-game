# k1: a Snap made of the planned balance's own moves, part by part (`settings.ts`: kick). The low turn at three quarters of the stick with Crouch or Low (Compress); the button pressed and the stance let go with the nose at N0, the stick thrown over w s later
import json,sys
B=sys.argv[1]; P=[]
A={'ships':None,'stick':{},'fold':{'fold':1},'foldtop':{'fold':1,'at':'top'},'back':{'back':.15},'hips':{'throw':200},'wind':{'throw':200,'wind':200},'wind+fold':{'throw':200,'wind':200,'fold':1},'wind+foldtop':{'throw':200,'wind':200,'fold':1,'at':'top'},'wind+back':{'throw':200,'wind':200,'back':.15},'all':{'throw':200,'wind':200,'fold':1,'back':.15},'all-top':{'throw':200,'wind':200,'fold':1,'at':'top','back':.15}}
for k,leg,a in (('C','l2',.1),('L','r2',.1)):
    for n,w in ((-25,0),(-40,.25),(-55,.3),(-55,.5)):
        t=f'trunk {k} {n}'
        if not any(p['name']==t for p in P): P.append({'name':t,'steps':[{leg:[1,.1 if leg=='l2' else 0,.1],'stick':[.75,a,.1],'until':{'round':n,'since':5.5}},{leg:[0,0,.05],'snap':1,'until':{'t':1}}],'trims':False,'ends':8})
        for g,s in A.items():
            wind=[{leg:[0,0,.05],'snap':1,'until':{'t':w}}] if w else []
            P.append({'name':f'{k} {n}/{w} {g}','from':{'of':t,'step':1},'set':{'roll':1,'kick':{'roll':1,**s}} if s is not None else {},'steps':wind+[{'stick':[-1,0,.1],leg:[0,0,.05],'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}],'trims':False,'ends':8})
json.dump(P,open(B+'/plans/k1.json','w')); print(len(P))
