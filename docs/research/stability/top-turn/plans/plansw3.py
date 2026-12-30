# w3: as w2, the stick thrown over by the height on the face (F of it), before the nose is up
import json,sys
B=sys.argv[1]; P=[]
FIRST={'R56':('r2',0,-56),'L45':('l2',.1,-45)}
for k,(leg,a,go) in FIRST.items():
    P.append({'name':'to-'+k,'steps':[{leg:[1,a,.1],'stick':[1,a,.1],'until':{'round':go,'most':5}},{'stick':0,'until':{'since':4.4}},{}],'trims':False,'ends':12})
    for T in (4.5,5.0,5.5,6.0,6.5,7.0):
        for low in ('l2','r2'):
            for f in (.15,.3,.45):
                P.append({'name':f'{k}{low[0]}{T} f{f} {T}','from':{'of':'to-'+k,'step':2},'steps':[{'until':{'since':T}},{'stick':1,'l2':[1,0,.2] if low=='l2' else 0,'r2':1 if low=='r2' else 0,'until':{'t':.3}},{'until':{'face':f,'most':1.8}},{'stick':-1,'until':{'t':1.0}},{'stick':0}],'trims':False,'ends':11})
json.dump(P,open(B+'/plans/w3.json','w')); print(len(P))
