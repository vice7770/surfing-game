# n1: hands without a stick thrown straight over: both games must ride them the same to the last digit (only `slow over`, the whole way in one second, still counts as a change of side). o5: the hands of planso1.py to 8.2 s after the stand
import json,sys
B=sys.argv[1]; H=[]
P=json.load(open(B+'/plans/o1.json'))
for p in P: p['ends']=8.2
json.dump(P,open(B+'/plans/o5.json','w'))
for k,g in {'r2':{'r2':[1,.2,.1]},'l2':{'l2':[1,.1,.1]},'tall':{}}.items():
    H+=[{'name':f'{k} held','steps':[{**g,'stick':[1,.3,.1]}]},
        {'name':f'{k} let go','steps':[{**g,'stick':[1,.3,.1],'until':{'since':1.7}},{'stick':0,'l2':0,'r2':0}]},
        {'name':f'{k} slow over','steps':[{**g,'stick':[1,.3,.1],'until':{'since':1.7}},{'stick':[-1,0,1.0]}]},
        {'name':f'{k} little over','steps':[{**g,'stick':[1,.3,.1],'until':{'since':1.7}},{'stick':[-.4,0,.1]}]}]
H+=[{'name':'straight','steps':[{'stick':0}]},{'name':'snap over','steps':[{'stick':[1,.3,.1],'until':{'since':1.7}},{'stick':[-1,0,.1],'snap':1}]},{'name':'right','steps':[{'r2':[1,.2,.1],'stick':[-1,.3,.1],'until':{'since':2}},{'stick':0}]}]
for h in H: h.update(trims=True,ends=8.2)
json.dump(H,open(B+'/plans/n1.json','w'))
