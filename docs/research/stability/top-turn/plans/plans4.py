# s4: the game's own quick come-up carried through the thrown stick (`up`), the legs push and then give, the hips a while after the throw, the readings one by one
import json,sys
B=sys.argv[1]; first=json.load(open(B+'/plans/s1c.json'))[0]['steps'][0]; P=[]
LEGS=[[0,.12,2],[.12,.25,.4]]
ARMS={'up':dict(up=12),'legs':dict(legs=LEGS),'up+legs':dict(up=12,legs=LEGS),'hips.2':dict(hips=[.2,.4,100]),'up+hips.2':dict(up=12,hips=[.2,.4,100]),'up+hips.4':dict(up=12,hips=[.4,.4,100]),'up+legs+hips.3':dict(up=12,legs=LEGS,hips=[.3,.4,100]),'roll+ankle':dict(reads='roll ankle'),'body':dict(reads='body'),'swing':dict(reads='swing')}
for b in (6.38,6.45):
    t=f'L{b}'
    P.append({'name':'to-'+t,'steps':[first,{'stick':0,'until':{'since':b}},{'stick':1,'l2':[1,0,.2],'r2':0,'until':{'since':7.9}},{}],'trims':False,'ends':12})
    for a,s in ARMS.items():
        for k in range(9):
            T=round(7.95+.1*k,2); P.append({'name':f'{t} {a} {T}','from':{'of':'to-'+t,'step':3},'steps':[{'until':{'since':T}},{'stick':-1,'until':{'t':1.5}},{'stick':0}],'trims':False,'ends':T+2.5,'set':s})
json.dump(P,open(B+'/plans/s4.json','w')); print(len(P))
