# live7: running sea, Big 2 wave 6: the Snap button on the hands of plansz1.py, for a film of today's button beside the new one (the same hands in both games; the address says which game)
import json,sys
B=sys.argv[1]; P=[{'name':'to-s','steps':[{'until':{'since':.016}},{}],'trims':False,'ends':12}]; N=set()
def trunk(name,steps):
    if name not in N: N.add(name); P.append({'name':name,'from':{'of':'to-s','step':1},'steps':steps,'trims':False,'ends':9})
def hand(name,of,steps): P.append({'name':name,'from':{'of':of,'step':1},'steps':steps,'trims':False,'ends':8.5})
THROW=lambda more: [{'stick':[-1,0,.1],'snap':1,**more,'until':{'t':1.1}},{'stick':0,'snap':0,'l2':0,'r2':0}]
for k,leg,at,far,since,L in (('C','l2',.1,.75,.1,((-40,.35),(-25,.2),(-25,0),(-15,0),(-10,0))),('L','r2',0,.75,.1,((-40,.35),(-25,.2),(-25,0),(-15,0),(-10,0))),('L.5','l2',.1,1,.5,((-25,0),(-15,0))),('R1.3','r2',0,1,.3,((-25,0),(-15,0)))):
    for n,w in L:
        trunk(f'trunk {k} {n}',[{leg:[1,at,.1],'stick':[far,since,.1],'until':{'round':n,'since':6}},{'until':{'t':1}}])
        hand(f'{k} {n}/{w}',f'trunk {k} {n}',([{leg:[0,0,.05],'snap':1,'until':{'t':w}}] if w else [])+THROW({leg:[0,0,.05]}))
json.dump(P,open(B+'/plans/live7.json','w')); print(len(P))
