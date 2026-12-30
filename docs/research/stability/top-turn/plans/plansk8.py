# k8: the button pressed on the climb with the nose at N, the stick thrown W s later: the lean let out from the button on (`climb`, deg), or only from the board pointing `up` deg up the face on, at once or bit by bit until it points `long` deg up (r)
import json,sys
B=sys.argv[1]; P=[]
A={'base':{},'c12':{'climb':12},'c12-25':{'climb':12,'up':-25},'c12-10':{'climb':12,'up':-10},'r0+35':{'climb':0,'up':0,'long':35},'r-10+35':{'climb':0,'up':-10,'long':35},'r-25+10':{'climb':0,'up':-25,'long':10},'r-25+35':{'climb':0,'up':-25,'long':35}}
for k,leg,a in (('C','l2',.1),('L','r2',.1)):
    for n,w in ((-55,.5),(-40,.35),(-40,.5),(-40,.65),(-25,.2),(-25,.35),(-25,.5),(-15,.2),(-15,.35),(-5,.2)):
        t=f'trunk {k} {n}'
        if not any(p['name']==t for p in P): P.append({'name':t,'steps':[{leg:[1,.1 if leg=='l2' else 0,.1],'stick':[.75,a,.1],'until':{'round':n,'since':5.5}},{'until':{'t':1}}],'trims':False,'ends':8})
        for g,s in A.items():
            P.append({'name':f'{k} {n}/{w} {g}','from':{'of':t,'step':1},'set':{'its':s} if s else {},'steps':[{leg:[0,0,.05],'snap':1,'until':{'t':w}},{'stick':[-1,0,.1],leg:[0,0,.05],'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}],'trims':False,'ends':8})
json.dump(P,open(B+'/plans/k8.json','w')); print(len(P))
