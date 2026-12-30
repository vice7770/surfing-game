# from the ride G: the stick over early (so that the surfer comes up out of the lean on the way up the wall) and kept there, Snap pressed later, near the top; the legs kept low, let go at the throw, or let go 0.3 s after it
import json,sys
B=sys.argv[1]; P=json.load(open(B+'/plans/s1c.json'))[:1]
for k in range(9):
    T=round(7.95+.05*k,2)
    for legs in ('low','go','go3'):
        for sn in (None,0,.3,.5,.7,.9):
            s=[{'until':{'since':T}},{'stick':-1,**({'l2':0} if legs=='go' else {'l2':[0,.3,.1]} if legs=='go3' else {}),'snap':[1,sn,.05] if sn is not None else 0,'until':{'t':2.}},{'stick':0,'snap':0,'l2':0}]
            P.append({'name':f'G {T} {legs} {"none" if sn is None else sn}','from':{'of':'to-G','step':3},'steps':s,'trims':False,'ends':T+3})
json.dump(P,open(B+'/plans/s1e.json','w')); print(len(P))
