# q18: the pool once more, the low turn with the whole stick at once (1) and with a gentle one (0.4), tall, Crouch and Low: does the surfer stay nearer to the wall and bring more speed to it? The Snap's button at 40, 25, 15 below, the stick 0.35, 0.5, 0.65 s later. usage: plansq18.py FOLDER
import json,sys
B=sys.argv[1]; P=[]; K=[]
for s in (1,.4):
    for k,leg in (('T',None),('C','l2'),('L','r2')):
        on={leg:[1,0,.1]} if leg else {}; off={leg:[0,0,.05]} if leg else {}
        for n in (-40,-25,-15):
            t=f'trunk {k}{s} {n}'; P.append({'name':t,'steps':[{**on,'stick':[s,0,.1],'until':{'round':n,'since':6}},{'until':{'t':1}}],'trims':False,'ends':8})
            for w in (.35,.5,.65): K.append({'name':f'time {k}{s} {n}/{w}','from':{'of':t,'step':1},'set':{},'steps':[{**off,'snap':1,'until':{'t':w}},{'stick':[-1,0,.1],**off,'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}],'trims':False,'ends':8})
json.dump(P+K,open(B+'/plans/q18.json','w')); print(len(P),len(K))
