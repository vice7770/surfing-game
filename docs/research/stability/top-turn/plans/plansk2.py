# k2: the hips' throw only once the body is over the board; the wind before it lifts the body. The button and the stance let go with the nose at N0, the stick w s later; `kept`: the stance kept to the throw
import json,sys
B=sys.argv[1]; P=[]
F={'fold':1}; T={'throw':200,'for':.3}
A={'ships':None,'stick':{},'fold':F,'throw-10':{**F,**T,'over':-10},'throw0':{**F,**T,'over':0},'throw+10':{**F,**T,'over':10},'wind50':{**F,**T,'over':-10,'wind':50},'wind100':{**F,**T,'over':-10,'wind':100},'windon':{**F,**T,'over':-10,'wind':100,'through':1},'windon-back':{**F,**T,'over':-10,'wind':100,'through':1,'back':.15},'throw-back':{**F,**T,'over':0,'back':.15}}
for k,leg,a in (('C','l2',.1),('L','r2',.1)):
    for n,w in ((-40,.0),(-40,.2),(-40,.35),(-25,.0),(-25,.2),(-10,.0),(-10,.2)):
        t=f'trunk {k} {n}'
        if not any(p['name']==t for p in P): P.append({'name':t,'steps':[{leg:[1,.1 if leg=='l2' else 0,.1],'stick':[.75,a,.1],'until':{'round':n,'since':5.5}},{'until':{'t':1}}],'trims':False,'ends':8})
        for g,s in A.items():
            wind=[{leg:[0,0,.05],'snap':1,'until':{'t':w}}] if w else []
            P.append({'name':f'{k} {n}/{w} {g}','from':{'of':t,'step':1},'set':{'roll':1,'kick':{'roll':1,**s}} if s is not None else {},'steps':wind+[{'stick':[-1,0,.1],leg:[0,0,.05],'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}],'trims':False,'ends':8})
json.dump(P,open(B+'/plans/k2.json','w')); print(len(P))
