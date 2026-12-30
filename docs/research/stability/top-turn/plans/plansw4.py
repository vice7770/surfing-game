# w4: a player who comes up out of the low turn BEFORE the top: second low turn from T, stick and stance let go together once the nose is N from above, the stick thrown to the beach W s later
import json,sys
B=sys.argv[1]; P=[{'name':'to-R56','steps':[{'r2':[1,0,.1],'stick':[1,0,.1],'until':{'round':-56,'most':5}},{'stick':0,'until':{'since':5}},{}],'trims':False,'ends':13}]
for T in (5.2,5.8,6.4,7.0):
    for low in ('l2','r2'):
        for up in (-40,-25,-10,5):
            for w in (.25,.5,.75):
                P.append({'name':f'{low[0]}{T} n{up} {w}','from':{'of':'to-R56','step':2},'steps':[{'until':{'since':T}},{'stick':1,'l2':[1,0,.2] if low=='l2' else 0,'r2':1 if low=='r2' else 0,'until':{'round':up,'t':2.5}},{'stick':[0,0,.05],'l2':[0,0,.05],'r2':[0,0,.05],'until':{'t':w}},{'stick':-1,'until':{'t':1.2}},{'stick':0}],'trims':False,'ends':11})
json.dump(P,open(B+'/plans/w4.json','w')); print(len(P))
