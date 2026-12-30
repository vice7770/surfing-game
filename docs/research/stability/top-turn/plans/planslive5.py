# live5: running sea, Big 2 wave 6: from the six hands that brought the nose up, the stick thrown straight over once the nose is N from above; stick alone and with Snap
import json,sys
B=sys.argv[1]; P=[{'name':'to-s','steps':[{'until':{'since':.016}},{}],'trims':False,'ends':12}]
def first(leg,full,a,go): return {leg:[1,.1 if leg=='l2' else 0,.1],'stick':[full,a,.1],'until':go}
H={'Hl.5':[first('l2',1,.5,{'round':99})],'Hr.1':[first('r2',.75,.1,{'round':99})],
   'P4.2C':[first('l2',1,.1,{'round':-56,'most':5}),{'stick':0,'until':{'since':4.2}},{'stick':[1,0,.1],'r2':[1,0,.1],'l2':[0,0,.1]}],
   'Q4.2C':[first('l2',1,.1,{'round':-45,'most':5}),{'stick':0,'until':{'since':4.2}},{'stick':[1,0,.1],'r2':[1,0,.1],'l2':[0,0,.1]}],
   'P3.8L':[first('l2',1,.1,{'round':-56,'most':5}),{'stick':0,'until':{'since':3.8}},{'stick':[1,0,.1],'l2':[1,0,.1]}],
   'S4.2C':[first('r2',.75,.1,{'round':-56,'most':5}),{'stick':0,'until':{'since':4.2}},{'stick':[1,0,.1],'r2':[1,0,.1]}]}
for n in (30,15,0,-15):
    for k,s in H.items():
        for w in ('stick','snap'):
            t=json.loads(json.dumps(s)); t[-1]['until']={'round':n,'since':12}
            P.append({'name':f'{k} {n} {w}','from':{'of':'to-s','step':1},'steps':t+[{'stick':[-1,0,.1],'snap':1 if w=='snap' else 0,**({'l2':0,'r2':0} if w=='snap' else {}),'until':{'t':1.2}},{'stick':0,'snap':0}],'trims':False,'ends':8})
json.dump(P,open(B+'/plans/live5.json','w')); print(len(P))
