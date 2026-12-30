# z2: the Snap in the rhythm of the turn, the same hands on today's button and on `?snapMove=rhythm`: Crouch (C) or Low (L) through the low turn; with the nose N from above the stance is let go and the button goes down; the stick is
# thrown over W s later (`time`) or as the nose comes to M (`nose`, or after 1 s). Both are let go 1.1 s after the throw
import json,sys
B=sys.argv[1]; P=[]
for k,leg,a in (('C','l2',.1),('L','r2',.1)):
    def hand(kind,n,to,until):
        t=f'trunk {k} {n}'
        if not any(p['name']==t for p in P): P.append({'name':t,'steps':[{leg:[1,.1 if leg=='l2' else 0,.1],'stick':[.75,a,.1],'until':{'round':n,'since':5.5}},{'until':{'t':1}}],'trims':False,'ends':8})
        P.append({'name':f'{kind} {k} {n}/{to}','from':{'of':t,'step':1},'set':{},'steps':[{leg:[0,0,.05],'snap':1,'until':until},{'stick':[-1,0,.1],leg:[0,0,.05],'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}],'trims':False,'ends':8})
    for n in (-40,-25,-15):
        for w in (.35,.5,.65,.8): hand('time',n,w,{'t':w})
        for m in (0,15,30): hand('nose',n,m,{'round':m,'most':1})
json.dump(P,open(B+'/plans/z2.json','w')); print(len(P),sum(1 for p in P if p.get('from')))
