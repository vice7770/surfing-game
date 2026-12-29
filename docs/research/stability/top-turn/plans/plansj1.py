# j1: the rhythm of the legs out of the first low turn, the hand the owner plays: the stance let go with the nose N below along the wave, the stick over to the other side 0.3 s later, the stance pressed again 0.4 s after that (`again`) or not (`long`); or kept to the end (`kept`). j3: no stick at all, one ride a stance
import json,sys
B=sys.argv[1]; P=[]
for k,leg,full,a,a0 in (('L.75','l2',.75,.3,.1),('L1','l2',1,.5,.1),('R.75','r2',.75,.1,0),('R1','r2',1,.3,0)):
    for n in (-45,-30,-15):
        for w in ('again','long','kept'):
            low={leg:[1,a0,.1],'stick':[full,a,.1],'until':{'round':n,'since':5.5}}
            go={'until':{'t':.3},**({} if w=='kept' else {leg:[0,0,.05]})}
            over=[{'stick':[-1,0,.1],'until':{'t':.4}},{leg:[1,0,.1],'until':{'t':.8}}] if w=='again' else [{'stick':[-1,0,.1],'until':{'t':1.2}}]
            P.append({'name':f'{k} {n} {w}','steps':[low,go]+over+[{'stick':0}],'trims':True,'ends':8.7})
json.dump(P,open(B+'/plans/j1.json','w')); print(len(P))
json.dump([{'name':k,'steps':[{**g,'stick':0}],'trims':True,'ends':8.7} for k,g in (('Crouch',{'l2':[1,.1,.1]}),('Compress',{'r2':[1,.2,.1]}),('tall',{}))],open(B+'/plans/j3.json','w'))
