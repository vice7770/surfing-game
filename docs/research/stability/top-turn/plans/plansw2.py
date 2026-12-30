# w2: many ways of coming to the wall on every Big wave that has it: first turn, second low turn begun at T, the stick thrown straight over once the nose is N up the wave (from above) or after 1.8 s
import json,sys
B=sys.argv[1]; P=[]
FIRST={'R56':('r2',0,-56),'L45':('l2',.1,-45)}
for k,(leg,a,go) in FIRST.items():
    P.append({'name':'to-'+k,'steps':[{leg:[1,a,.1],'stick':[1,a,.1],'until':{'round':go,'most':5}},{'stick':0,'until':{'since':5}},{}],'trims':False,'ends':12})
    for T in (5.2,5.8,6.4,7.0,7.6):
        for low in ('l2','r2'):
            for up in (10,25,40):
                P.append({'name':f'{k}{low[0]}{T} n{up} {T}','from':{'of':'to-'+k,'step':2},'steps':[{'until':{'since':T}},{'stick':1,'l2':[1,0,.2] if low=='l2' else 0,'r2':1 if low=='r2' else 0,'until':{'round':up,'most':1.8}},{'stick':-1,'until':{'t':1.0}},{'stick':0}],'trims':False,'ends':11})
json.dump(P,open(B+'/plans/w2.json','w')); print(len(P))
