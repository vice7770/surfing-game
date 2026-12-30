# stripspec.py NAME : the starts and hands for stripride.ts
import json,sys,os,itertools
T=os.environ['TT']; name=sys.argv[1]; P=[]; ST={'T':{},'C':{'l2':[1,.1,.1]},'L':{'r2':[1,.1,.1]}}; OFF={'T':{},'C':{'l2':[0,0,.05]},'L':{'r2':[0,0,.05]}}
high=[dict(s=s,h=h,round=r,speed=v) for s in(5,8,11) for h in(.35,.65) for r in(-75,-50) for v in(6,7.5,9)]
foot=[dict(s=s,foot=.3,round=r,speed=v) for s in(4,7,10) for r in(-60,-35,-10) for v in(6,7.5,9)]
def trunk(st,k,wait,at): return {'name':f'trunk {st}{k} w{wait} {at}','steps':[{**({a:[1,b,c] for a,(_,b,c) in ST[st].items()}),'stick':[k,wait,.1],'until':{'round':at,'since':4}},{**OFF[st],'stick':0,'until':{'t':2}}],'ends':4.5}
if name=='test': S=high[8:9]+foot[4:5]; P=[trunk('L',.75,.1,-25)]
if name=='foot': S=high+foot; P=[trunk(st,k,w,-15) for st in 'TCL' for k in(.75,1) for w in(.1,.4)]
if name in('test','foot'): json.dump({'starts':S,'plans':P},open(f'{T}/stripspec/{name}.json','w')); print(name,len(S),'starts',len(P),'plans')
import random
def draw(seed,n):
    r=random.Random(seed); out=[]; q=lambda a,b,d=2: round(r.uniform(a,b),d)
    for i in range(n): out.append(dict(s=q(4,13),h=q(.12,.55),round=q(-85,-30,0),speed=[6,7.5,9][i//2%3]) if i%2 else dict(s=q(2.5,11),foot=q(0,1.5),round=q(-70,0,0),speed=[6,7.5,9][i//2%3]))
    return out
def tr(st,k,at): return {'name':f'trunk {st}{k:g} {at}','steps':[{**ST[st],'stick':[k,.1,.1],'until':{'round':at,'since':3}},{'until':{'t':1}}],'ends':5}
def kids(st,k,at,throws=(.2,.35,.5,.8),noses=(15,30,45)):
    out=[]
    for word,b in(('time',1),('alone',0)):
        for w in throws: out.append((f'{word} {st}{k:g} {at}/{w}',b,{'t':w}))
    if at==-15:
        for w in noses: out.append((f'nose {st}{k:g} {at}/{w}',1,{'round':w,'most':1.2}))
    return [{'name':n,'from':{'of':f'trunk {st}{k:g} {at}','step':1},'set':{},'steps':[{**OFF[st],'snap':b,'until':u},{'stick':[-1,0,.1],**OFF[st],'snap':b,'until':{'t':1.1}},{'stick':0,'snap':0}],'ends':5} for n,b,u in out]
if name.startswith('top_'):
    _,seed,n=name.split('_'); S=draw(int(seed),int(n)); P=[]
    for st in 'TCL':
        for k in(.75,1):
            for at in(-40,-25,-15,0): P+=[tr(st,k,at),*kids(st,k,at)]
    json.dump({'starts':S,'plans':P},open(f'{T}/stripspec/{name}.json','w')); print(name,len(S),'starts',len(P),'plans')
if name=='toplift':
    # the 16 starts that climb best, a third of the hands, with one thing changed on the surfer at a time from the button on
    base=json.load(open(f'{T}/stripspec/high16.json')); P=[]; LIFT={'as it is':{},'asked upright':{'its':{'climb':0}},'asked 20 over':{'its':{'climb':-20}},'lean 75':{'its':{'lean':75}},'no fall rule':{'noFall':True},'quick to 45':{'quickOver':45}}
    for st in 'TC':
        for k in(.75,1):
            for at in(-40,-25,-15):
                P.append(tr(st,k,at))
                for kid in kids(st,k,at,throws=(.2,.35,.5),noses=()):
                    if kid['name'].startswith('alone'): continue
                    for lab,s in LIFT.items(): P.append({**kid,'name':f"{kid['name']} {lab}",'set':s})
    json.dump({'starts':base['starts'],'plans':P},open(f'{T}/stripspec/{name}.json','w')); print(name,len(base['starts']),len(P))
if name=='topup':
    # set down upright at the foot with the nose already up the wave: the button from the start or not at all, the stick thrown after so many s
    S=[dict(s=s,foot=f,round=r,speed=v) for s in(3,5,7.5) for f in(-.4,.3) for r in(0,20,40,60) for v in(6,7.5,9)]; P=[]
    for st in 'TC':
        for b,word in((1,'time'),(0,'alone')):
            for w in(.05,.15,.25,.35,.45,.6): P.append({'name':f'{word} {st} up/{w}','steps':[{**({a:[1,0,.001] for a in ST[st]}),'snap':b,'until':{'t':w}},{'stick':[-1,0,.1],**OFF[st],'snap':b,'until':{'t':1.1}},{'stick':0,'snap':0}],'ends':4})
    json.dump({'starts':S,'plans':P},open(f'{T}/stripspec/{name}.json','w')); print(name,len(S),len(P))
if name=='upfeet':
    S=[dict(s=s,foot=f,round=r,speed=v) for s in(3,5,7.5) for f in(-.4,.3) for r in(0,20,40,60) for v in(6,7.5,9)]; P=[]
    for st in 'TC':
        for w in(.05,.15,.25,.35,.45,.6):
            for lab,q in(('as it is',{}),('feet x2',{'feet':2}),('feet x3',{'feet':3})): P.append({'name':f'time {st} up/{w} {lab}','set':{'low':-1,**q},'steps':[{**({a:[1,0,.001] for a in ST[st]}),'snap':1,'until':{'t':w}},{'stick':[-1,0,.1],**OFF[st],'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}],'ends':4})
    json.dump({'starts':S,'plans':P},open(f'{T}/stripspec/{name}.json','w')); print(name,len(S),len(P))
if name=='liftfeet':
    base=json.load(open(f'{T}/stripspec/high16.json')); P=[]; LIFT={'feet x2':{'feet':2},'feet x3':{'feet':3},'feet x3, asked 20 over':{'feet':3,'its':{'climb':-20}}}
    for st in 'TC':
        for k in(.75,1):
            for at in(-40,-25,-15):
                P.append(tr(st,k,at))
                for kid in kids(st,k,at,throws=(.2,.35,.5),noses=()):
                    if kid['name'].startswith('alone'): continue
                    for lab,s in LIFT.items(): P.append({**kid,'name':f"{kid['name']} {lab}",'set':s})
    json.dump({'starts':base['starts'],'plans':P},open(f'{T}/stripspec/{name}.json','w')); print(name,len(base['starts']),len(P))
if name=='thin60':
    S=draw(1,60); P=[]
    for st in 'TC':
        for k in(.75,1):
            for at in(-40,-25,-15): P+=[tr(st,k,at),*[q for q in kids(st,k,at,throws=(.2,.35,.5),noses=()) if not q['name'].startswith('alone')]]
    json.dump({'starts':S,'plans':P},open(f'{T}/stripspec/{name}.json','w')); print(name,len(S),len(P))
READS={'three readings':{'reads':'swing body roll'},'body and roll':{'reads':'body roll'}}
if name=='topreads':
    # toplift's climbs with the bench's readings of a body on a steep board: from the button on (the same climb), and all the way from the set-down
    base=json.load(open(f'{T}/stripspec/high16.json')); P=[]
    for st in 'TC':
        for k in(.75,1):
            for at in(-40,-25,-15):
                P.append(tr(st,k,at)); K=[q for q in kids(st,k,at,throws=(.2,.35,.5),noses=()) if not q['name'].startswith('alone')]
                for kid in K:
                    for lab,s in READS.items(): P.append({**kid,'name':f"{kid['name']} {lab}",'set':s})
                for lab,s in READS.items():
                    a=tr(st,k,at); a['name']+=f' {lab}'; a['set']=s; P.append(a)
                    P+=[{**kid,'name':f"{kid['name']} {lab} all the way",'set':s,'from':{**kid['from'],'of':a['name']}} for kid in K]
    json.dump({'starts':base['starts'],'plans':P},open(f'{T}/stripspec/{name}.json','w')); print(name,len(base['starts']),len(P))
if name=='upreads':
    S=json.load(open(f'{T}/stripspec/upfeet.json'))['starts']; P=[]
    for st in 'TC':
        for w in(.05,.15,.25,.35,.45,.6):
            for lab,q in READS.items():
                for word,low in(('',{}),(' low counted',{'low':-1})): P.append({'name':f'time {st} up/{w} {lab}{word}','set':{**low,**q},'steps':[{**({a:[1,0,.001] for a in ST[st]}),'snap':1,'until':{'t':w}},{'stick':[-1,0,.1],**OFF[st],'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}],'ends':4})
    json.dump({'starts':S,'plans':P},open(f'{T}/stripspec/{name}.json','w')); print(name,len(S),len(P))
