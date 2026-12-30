# live4: running sea, Big 2 wave 6. (a) the first turn held all the way up, (b) a second low turn begun while the board is still fast; thrown over near the top by itself
import json,sys
B=sys.argv[1]; P=[{'name':'to-s','steps':[{'until':{'since':.016}},{}],'trims':False,'ends':12}]
TOP=[{'stick':[0,0,.1],'until':{'face':.7,'t':.5}},{'stick':[-1,0,.1],'until':{'t':1.2}},{'stick':0}]
for leg,full,a in (('l2',1,.1),('l2',1,.3),('l2',1,.5),('l2',.75,.1),('l2',.75,.4),('r2',.75,.1),('r2',.75,.4)):
    P.append({'name':f'H{leg} {full} {a}','from':{'of':'to-s','step':1},'steps':[{leg:[1,.1 if leg=="l2" else 0,.1],'stick':[full,a,.1],'until':{'round':35,'most':8}}]+TOP,'trims':False,'ends':9.5})
FIRST={'P':('l2',1,.1,-56),'Q':('l2',1,.1,-45),'S':('r2',.75,.1,-56)}
for k,(leg,full,a,go) in FIRST.items():
    P.append({'name':k,'from':{'of':'to-s','step':1},'steps':[{leg:[1,.1 if leg=="l2" else 0,.1],'stick':[full,a,.1],'until':{'round':go,'most':5}},{'stick':0,'until':{'since':3.3}},{}],'trims':False,'ends':12})
    for b in (3.4,3.8,4.2,4.6,5.0):
        for low in ({'l2':[1,0,.1],'r2':[0,0,.1]},{'r2':[1,0,.1],'l2':[0,0,.1]}):
            P.append({'name':f'{k} {b} {"L" if low["l2"][0] else "C"}','from':{'of':k,'step':2},'steps':[{'until':{'since':b}},{'stick':[1,0,.1],**low,'until':{'round':35,'since':12}}]+TOP,'trims':False,'ends':10.5})
json.dump(P,open(B+'/plans/live4.json','w')); print(len(P))
