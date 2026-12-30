# k3: a deeper lean on the new side, the upper body's own turn planned by the balance (`aim`, `whip`), and shorter or weaker throws of the hips. Hands as in k2
import json,sys
B=sys.argv[1]; P=[]
F={'fold':1}
A={'fold':F,'lean50':{**F,'lean':50},'lean50-back':{**F,'lean':50,'back':.12,'backFor':1},'aim':{**F,'aim':45,'late':1,'over':99},'aim-whip':{**F,'aim':45,'over':-10,'whip':-45},'whip':{**F,'over':-10,'whip':-45},'lean50-aim-whip':{**F,'lean':50,'aim':45,'over':-10,'whip':-45},'lean50-whip':{**F,'lean':50,'over':-5,'whip':-45,'for':.5},'throw50':{**F,'throw':50,'over':0},'throw.15':{**F,'throw':200,'for':.15,'over':0},'lean50-back-throw.15':{**F,'lean':50,'back':.12,'backFor':1,'throw':200,'for':.15,'over':5},'tall-lean50':{'lean':50}}
for k,leg,a in (('C','l2',.1),('L','r2',.1)):
    for n,w in ((-40,.0),(-40,.2),(-40,.35),(-25,.0),(-25,.2),(-10,.0),(-10,.2)):
        t=f'trunk {k} {n}'
        if not any(p['name']==t for p in P): P.append({'name':t,'steps':[{leg:[1,.1 if leg=='l2' else 0,.1],'stick':[.75,a,.1],'until':{'round':n,'since':5.5}},{'until':{'t':1}}],'trims':False,'ends':8})
        for g,s in A.items():
            wind=[{leg:[0,0,.05],'snap':1,'until':{'t':w}}] if w else []
            P.append({'name':f'{k} {n}/{w} {g}','from':{'of':t,'step':1},'set':{'roll':1,'kick':{'roll':1,**s}},'steps':wind+[{'stick':[-1,0,.1],leg:[0,0,.05],'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}],'trims':False,'ends':8})
json.dump(P,open(B+'/plans/k3.json','w')); print(len(P))
