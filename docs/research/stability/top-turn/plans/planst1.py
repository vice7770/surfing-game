# t1: the top turn as an ordinary player makes it: the first low turn held, the stick thrown straight over once the nose is N from above (0 along the wave), stick alone or with Snap, the stance kept or (Snap) let go
import json,sys
B=sys.argv[1]; P=[]
for k,leg,full,a in (('R.1','r2',.75,.1),('L.1','l2',.75,.1),('L.5','l2',1,.5),('R1.3','r2',1,.3)):
    for n in (-45,-35,-25,-15,-5,5):
        for w in ('stick','snap'):
            P.append({'name':f'{k} {n} {w}','steps':[{leg:[1,.1 if leg=='l2' else 0,.1],'stick':[full,a,.1],'until':{'round':n,'since':5.5}},{'stick':[-1,0,.1],**({'snap':1,'l2':0,'r2':0} if w=='snap' else {}),'until':{'t':1.2}},{'stick':0,'snap':0}],'trims':False,'ends':7.5})
json.dump(P,open(B+'/plans/t1.json','w')); print(len(P))
