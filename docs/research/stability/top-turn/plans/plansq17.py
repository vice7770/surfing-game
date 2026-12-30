# q17: the hands for the Wave Pool (poolride.ts): z2's 42 hands of the count, the same `time` hands out of a tall low turn (T), and every `time` hand without the button (`alone`: the stick thrown over by itself). usage: plansq17.py FOLDER
import json,sys
B=sys.argv[1]; Z=json.load(open(B+'/plans/z2.json')); P=[p for p in Z if not p.get('from')]
for n in (-40,-25,-15): P.append({'name':f'trunk T {n}','steps':[{'stick':[.75,.1,.1],'until':{'round':n,'since':5.5}},{'until':{'t':1}}],'trims':False,'ends':8})
P+=[p for p in Z if p.get('from')]
for k,leg in (('T',None),('C','l2'),('L','r2')):
    off={leg:[0,0,.05]} if leg else {}
    for n in (-40,-25,-15):
        for w in (.35,.5,.65,.8):
            for kind,snap in (('time',1),('alone',0)):
                if kind=='time' and k!='T': continue
                P.append({'name':f"{'tall' if k=='T' and snap else kind} {k} {n}/{w}",'from':{'of':f'trunk {k} {n}','step':1},'set':{},'steps':[{**off,'snap':snap,'until':{'t':w}},{'stick':[-1,0,.1],**off,'snap':snap,'until':{'t':1.1}},{'stick':0,'snap':0}],'trims':False,'ends':8})
json.dump(P,open(B+'/plans/q17.json','w')); print(len(P),sum(1 for p in P if p.get('from')))
