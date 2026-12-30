# from the ride G (first turn at the stand, second low turn at 6.38 s let go at 7.48 s): the stick over at every tenth of a second on the way to the wall
import json,sys
B=sys.argv[1]; P=[]
P.append({'name':'to-G','steps':[{'r2':[1,0,.1],'stick':[1,0,.1],'until':{'round':-56,'most':5}},{'stick':0,'until':{'since':6.38}},{'stick':1,'r2':0,'l2':[1,0,.2],'until':{'round':-50,'most':3}},{'stick':0,'until':{'t':3}},{'stick':0}],'trims':False,'ends':12.5})
for k in range(14):
    T=round(7.6+.1*k,2)
    for legs in ('low','go','tall'):
        for act in ('stick','snap'):
            for dur in (.4,1.):
                s=[{**({'l2':0} if legs=='tall' else {}),'until':{'since':T}},{'stick':-1,'snap':[1,0,.05] if act=='snap' else 0,**({'l2':0} if legs=='go' else {}),'until':{'t':dur}},{'stick':0,'snap':0,'l2':0}]
                P.append({'name':f'G {T} {legs} {dur} {act}','from':{'of':'to-G','step':3},'steps':s,'trims':False,'ends':T+2.5})
json.dump(P,open(B+'/plans/s1c.json','w')); print(len(P))
