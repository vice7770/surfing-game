# h1: the Snap's button under other hands than z2's, out of Crouch (C) or Low (L), the stick all the way out or three quarters, the stance let go and the button down with the nose at 40, 25, 15 below.
# `held`: the low turn's stick is never thrown, the button held 1.5 s; `none`: the same without the button; `kept`: held, and the stance kept as well; `eased`: the stick eased to 0.3 for 0.3 s and out again under the button.
# `lateW`: the stick thrown 0.35 s after the stance is let go, the button W s after the stick; `again`: pressed as in z2, let go 0.35 s after the throw and pressed again 0.15 s later; `off`: let go 0.6 s after the throw, the stick still over;
# `before`: the button down from the stand on, all through the low turn, then the stick thrown
import json,sys
B=sys.argv[1]; P=[]
for k,leg,a in (('C','l2',.1),('L','r2',.1)):
    for out in (1,.75):
        for n in (-40,-25,-15):
            low={leg:[1,.1 if leg=='l2' else 0,.1],'stick':[out,a,.1]}; go={leg:[0,0,.05]}; end={'stick':0,'snap':0}
            for t,more in ((f'trunk {k} {out} {n}',{}),(f'trunkB {k} {out} {n}',{'snap':1})): P.append({'name':t,'steps':[{**low,**more,'until':{'round':n,'since':5.5}},{**more,'until':{'t':1}}],'trims':False,'ends':8})
            def hand(name,steps,of='trunk'): P.append({'name':f'{name} {k} {out} {n}','from':{'of':f'{of} {k} {out} {n}','step':1},'set':{},'steps':steps,'trims':False,'ends':8})
            hand('held',[{**go,'snap':1,'until':{'t':1.5}},end]); hand('none',[{**go,'until':{'t':1.5}},{'stick':0}])
            if out==1: hand('kept',[{'snap':1,'until':{'t':1.5}},{**go,**end}]); hand('eased',[{**go,'snap':1,'until':{'t':.4}},{'stick':[.3,0,.05],'snap':1,'until':{'t':.3}},{'stick':[out,0,.05],'snap':1,'until':{'t':.8}},end]); continue
            over={'stick':[-1,0,.1]}
            for w in (.1,.2,.4,.7): hand(f'late{w}',[{**go,'until':{'t':.35}},{**over,'until':{'t':w}},{'stick':-1,'snap':1,'until':{'t':1.1}},end])
            hand('again',[{**go,'snap':1,'until':{'t':.35}},{**over,'snap':1,'until':{'t':.35}},{'stick':-1,'snap':0,'until':{'t':.15}},{'stick':-1,'snap':1,'until':{'t':.8}},end])
            hand('off',[{**go,'snap':1,'until':{'t':.35}},{**over,'snap':1,'until':{'t':.6}},{'stick':-1,'snap':0,'until':{'t':.8}},{'stick':0,'snap':0}])
            hand('before',[{**go,'snap':1,'until':{'t':.35}},{**over,'snap':1,'until':{'t':1.1}},end],'trunkB')
json.dump(P,open(B+'/plans/h1.json','w')); print(len(P),sum(1 for p in P if p.get('from')))
