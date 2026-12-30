# z1: the Snap as the game has it beside `?snapMove=rhythm`, the same hands in every game. `rhythm C|L N0/w`: Crouch or Low let go and the button down with the nose at N0, the stick thrown over w s later; `kept C|L N`: the stance
# held on and the button with the stick; `low <turn> N`: planss1.py's throws. The stick and the button let go 1.1 s after the throw. A low turn that hands share is ridden once
import json,sys
B=sys.argv[1]; P=[]; N=set()
def trunk(name,**p):
    if name not in N: N.add(name); P.append({'name':name,**p,'trims':False,'ends':8})
THROW=lambda more: [{'stick':[-1,0,.1],'snap':1,**more,'until':{'t':1.1}},{'stick':0,'snap':0,'l2':0,'r2':0}]
def hand(name,of,steps): P.append({'name':name,'from':{'of':of,'step':1},'set':{},'steps':steps,'trims':False,'ends':8})
for k,leg,a in (('C','l2',.1),('L','r2',.1)):
    low=lambda n: [{leg:[1,.1 if leg=='l2' else 0,.1],'stick':[.75,a,.1],'until':{'round':n,'since':5.5}},{'until':{'t':1}}]
    for n,w in ((-65,.45),(-55,.3),(-40,.2),(-40,.35),(-25,.0),(-25,.2),(-15,.0),(-10,.0)):
        trunk(f'trunk {k} {n}',steps=low(n))
        hand(f'rhythm {k} {n}/{w}',f'trunk {k} {n}',([{leg:[0,0,.05],'snap':1,'until':{'t':w}}] if w else [])+THROW({leg:[0,0,.05]}))
    for n in (-35,-25,-15,-5):
        trunk(f'trunk {k} {n}',steps=low(n)); hand(f'kept {k} {n}',f'trunk {k} {n}',THROW({}))
for name,leg,at,far,since in (('R.1','r2',0,.75,.1),('L.1','l2',.1,.75,.1),('L.5','l2',.1,1,.5),('R1.3','r2',0,1,.3)):
    for n in (-25,-15):
        trunk(f'trunk {name} {n}',steps=[{leg:[1,at,.1],'stick':[far,since,.1],'until':{'round':n,'since':5.5}},{'until':{'t':1}}])
        hand(f'low {name} {n}',f'trunk {name} {n}',THROW({leg:0}))
json.dump(P,open(B+'/plans/z1.json','w')); print(len(P),sum(1 for p in P if p.get('from')))
