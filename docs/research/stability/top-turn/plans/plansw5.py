# w5: finer round the hands of w4 that came back down: second low turn (R2) from T, let go at nose N, thrown W s later; with the stick alone, R2 pressed again with the throw, L2 with it, Snap with it
import json,sys
B=sys.argv[1]; P=[{'name':'to-R56','steps':[{'r2':[1,0,.1],'stick':[1,0,.1],'until':{'round':-56,'most':5}},{'stick':0,'until':{'since':5}},{}],'trims':False,'ends':13}]
for T in (6.4,6.7,7.0,7.3):
    for up in (-30,-20,-10):
        for w in (.15,.35,.55):
            for how in ('stick','R2','L2','snap'):
                go={'stick':{},'R2':{'r2':[1,0,.05]},'L2':{'l2':[1,0,.05]},'snap':{'snap':1}}[how]; back={'stick':{},'R2':{'r2':0},'L2':{'l2':0},'snap':{'snap':0}}[how]
                P.append({'name':f'{how} {T} n{up} {w}','from':{'of':'to-R56','step':2},'steps':[{'until':{'since':T}},{'stick':1,'r2':1,'until':{'round':up,'t':3}},{'stick':[0,0,.05],'r2':[0,0,.05],'until':{'t':w}},{'stick':-1,**go,'until':{'t':1.2}},{'stick':0,**back}],'trims':False,'ends':12})
json.dump(P,open(B+'/plans/w5.json','w')); print(len(P))
