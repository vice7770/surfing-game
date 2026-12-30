# live6: running sea, Big 2 wave 6: the low turn let go BEFORE the top (nose N from above), the surfer comes upright, the stick to the beach W s later
import json,sys
B=sys.argv[1]; P=[{'name':'to-s','steps':[{'until':{'since':.016}},{}],'trims':False,'ends':12}]
def first(leg,full,a,go): return {leg:[1,.1 if leg=='l2' else 0,.1],'stick':[full,a,.1],'until':go}
def second(T,leg): return [{'stick':0,'until':{'since':T}},{'stick':[1,0,.1],'l2':[1,0,.1] if leg=='L' else [0,0,.1],'r2':[1,0,.1] if leg=='C' else [0,0,.1]}]
P56=first('l2',1,.1,{'round':-56,'most':5}); S56=first('r2',.75,.1,{'round':-56,'most':5})
H={'P3.8L':[P56]+second(3.8,'L'),'P3.8C':[P56]+second(3.8,'C'),'P4.2C':[P56]+second(4.2,'C'),'S3.8C':[S56]+second(3.8,'C'),'S4.2C':[S56]+second(4.2,'C'),'P4.6C':[P56]+second(4.6,'C')}
for w in (.25,.5):
    for n in (-20,-35,-5):
        for k,s in H.items():
            t=json.loads(json.dumps(s)); t[-1]['until']={'round':n,'since':12}
            P.append({'name':f'{k} n{n} {w}','from':{'of':'to-s','step':1},'steps':t+[{'stick':[0,0,.05],'l2':[0,0,.05],'r2':[0,0,.05],'until':{'t':w}},{'stick':[-1,0,.1],'until':{'t':1.4}},{'stick':0}],'trims':False,'ends':8.5})
json.dump(P,open(B+'/plans/live6.json','w')); print(len(P))
