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
R3='swing body roll'
WALLS={'as it is':{},'square':{'wall':{},'reads':R3},'square, own reading':{'wall':{}},'square, 30 over':{'wall':{'over':30},'reads':R3},'square, 15 over on the climb':{'wall':{'first':15},'reads':R3},'square, 0.2 ahead':{'wall':{'ahead':.2},'reads':R3}}
def lifted(labs,name):
    base=json.load(open(f'{T}/stripspec/high16.json')); P=[]
    for st in 'TC':
        for k in(.75,1):
            for at in(-40,-25,-15):
                P.append(tr(st,k,at))
                for kid in kids(st,k,at,throws=(.2,.35,.5),noses=()):
                    if kid['name'].startswith('alone'): continue
                    for lab,s in labs.items(): P.append({**kid,'name':f"{kid['name']} {lab}",'set':s})
    json.dump({'starts':base['starts'],'plans':P},open(f'{T}/stripspec/{name}.json','w')); print(name,len(base['starts']),len(P))
def upright(labs,name):
    S=json.load(open(f'{T}/stripspec/upfeet.json'))['starts']; P=[]
    for st in 'TC':
        for w in(.05,.15,.25,.35,.45,.6):
            for lab,q in labs.items(): P.append({'name':f'time {st} up/{w} {lab}','set':{'low':-1,**q},'steps':[{**({a:[1,0,.001] for a in ST[st]}),'snap':1,'until':{'t':w}},{'stick':[-1,0,.1],**OFF[st],'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}],'ends':4})
    json.dump({'starts':S,'plans':P},open(f'{T}/stripspec/{name}.json','w')); print(name,len(S),len(P))
def meet(labs,name,waits=(.3,.5,.7,.9),throws=(.15,.3,.45)):
    # the entry of the found turns: 8.5 m/s, upright, before the wall's foot, and the wall comes to the surfer; low until the button, then the throw
    S=[dict(s=s,ahead=a,round=r,speed=8.5) for s in(.5,2,3.5) for a in(4.9,5.5,6.1,6.7) for r in(-23,-8,7)]; P=[]
    for st in 'CL':
        for w in waits:
            for u in throws:
                for lab,q in labs.items(): P.append({'name':f'time {st} meet/{w}+{u} {lab}','set':{'low':-1,**q},'steps':[{**({a:[1,0,.001] for a in ST[st]}),'until':{'t':w}},{**OFF[st],'snap':1,'until':{'t':u}},{'stick':[-1,0,.1],'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}],'ends':4})
    json.dump({'starts':S,'plans':P},open(f'{T}/stripspec/{name}.json','w')); print(name,len(S),len(P))
if name=='wallclimb': lifted({k:v for k,v in WALLS.items() if k!='as it is'},name)
if name=='wallup': upright({k:v for k,v in WALLS.items() if k!='as it is'},name)
if name=='wallmeet': meet(WALLS,name)
FLIPS={'flip':{'flip':{}},'flip, no wind':{'flip':{'wind':None}},'flip, hands off':{'flip':{'hands':1}},'flip, no foot':{'flip':{'footB':None}},'flip, no swing':{'flip':{'swingB':None}},'flip, square':{'flip':{},'wall':{}}}
if name=='flipmeet': meet(FLIPS,name,waits=(.4,.6,.8),throws=(.15,.3))
if name=='flipup': upright(FLIPS,name)
if name=='flipclimb': lifted(FLIPS,name)
def hands_meet(st,w,u,at='meet'): return {'name':f'time {st} {at}/{w}+{u}','steps':[*([{**({a:[1,0,.001] for a in ST[st]}),'until':{'t':w}}] if w else []),{**(OFF[st] if w else {a:[1,0,.001] for a in ST[st]}),'snap':1,'until':{'t':u}},{'stick':[-1,0,.1],'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}],'ends':3.2}
if name=='seek_meet':
    S=[dict(s=s,ahead=a,round=r,speed=v) for s,v in((.5,8.5),(2.5,8)) for a in(4.9,5.8) for r in(-23,-33)]
    json.dump({'starts':S,'hands':[hands_meet('L',w,u) for w in(.3,.5,.7) for u in(.2,.35)]},open(f'{T}/stripspec/{name}.json','w')); print(name,len(S))
if name=='seek_all':
    # 40 starts: 13 climbs (high16), 13 upright (upfeet), 14 of the found turns' kind; every second one for the search, the others for the test at the end; three moments of the hand for each kind
    import random; rng=random.Random(11)
    H=json.load(open(f'{T}/stripspec/high16.json'))['starts']; U=json.load(open(f'{T}/stripspec/upfeet.json'))['starts']; rng.shuffle(H); rng.shuffle(U)
    M=[dict(s=round(rng.uniform(.5,3.5),2),ahead=round(rng.uniform(4.3,6.5),2),round=round(rng.uniform(-38,5)),speed=round(rng.uniform(7.7,9.2),1)) for _ in range(14)]
    S=[(k,s) for k,Q in(('C',H[:13]),('U',U[:13]),('M',M)) for s in Q]
    for part,pick in(('seek',0),('test',1)):
        Q=[x for i,x in enumerate(S) if i%2==pick]; at={k:[i+1 for i,x in enumerate(Q) if x[0]==k] for k in 'CUM'}; P=[]; T0=tr('C',1,-40); T0['at']=at['C']; T0['ends']=3; trunks=[T0]
        K=[]
        for q in kids('C',1,-40,throws=(.15,.3,.5),noses=()):
            if q['name'].startswith('alone'): continue
            q['at']=at['C']; q['ends']=3; K.append(q)
        for w in(.1,.25,.45): P.append({'name':f'time C up/{w}','at':at['U'],'steps':[{**({a:[1,0,.001] for a in ST['C']}),'snap':1,'until':{'t':w}},{'stick':[-1,0,.1],**OFF['C'],'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}],'ends':w+1.2})
        for w,u in((.25,.35),(.4,.45),(.55,.5)): P.append({'name':f'time L meet/{w}+{u}','at':at['M'],'steps':[{**({a:[1,0,.001] for a in ST['L']}),'until':{'t':w}},{**OFF['L'],'snap':1,'until':{'t':u}},{'stick':[-1,0,.1],'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}],'ends':w+u+1.2})
        json.dump({'starts':[x[1] for x in Q],'trunks':trunks,'kids':K,'hands':P},open(f'{T}/stripspec/{part}_all.json','w')); print(part,len(Q),{k:len(v) for k,v in at.items()},len(K),len(P),K[0]['from'],K[0]['name'])
def comers(n,seed):
    # surfers riding along on the flat in front of the wall, 0 to 38 deg toward the beach, as the found turns' entries do; the button 0.55 s before the wall's foot is there, the throw 0, 0.15 and 0.3 s after it
    import random,math; rng=random.Random(seed); S=[]
    while len(S)<n:
        s=dict(s=round(rng.uniform(.5,3.5),2),ahead=round(rng.uniform(6.5,10),2),round=round(rng.uniform(-38,0)),speed=round(rng.uniform(7.7,9.2),1)); t=(s['ahead']-4.3)/(7.28+s['speed']*math.sin(math.radians(s['round'])))
        if .55<=t<=1.4 and 0<=s['s']+0*t: S.append((s,t))
    return S
def comerhands(S,first=1,press=.55,throws=(0,.15,.3),st='L'):
    P=[]
    for i,(s,t) in enumerate(S):
        w=round(t-press,3)
        for u in throws:
            P.append({'name':f'time {st} come/-{press}+{u}','at':[first+i],'steps':[*([{**({a:[1,0,.001] for a in ST[st]}),'until':{'t':w}}] if w>.03 else []),{**(OFF[st] if w>.03 else {a:[1,0,.001] for a in ST[st]}),'snap':1,'until':{'t':round(press+u,3)}},{'stick':[-1,0,.1],'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}],'ends':round(max(w,0)+press+u+1.2,2)})
    return P
if name=='comers':
    S=comers(12,5); json.dump({'starts':[x[0] for x in S],'trunks':[],'kids':[],'hands':comerhands(S)},open(f'{T}/stripspec/comers_all.json','w')); print(name,len(S),[(x[0],round(x[1],2)) for x in S[:4]])
if name=='seek_two':
    # 40 starts again, half for the search and half for the test: 10 comers, 6 climbs, 2 upright at the foot, 2 near the wall in each half
    import random; rng=random.Random(23)
    H=json.load(open(f'{T}/stripspec/high16.json'))['starts']; U=json.load(open(f'{T}/stripspec/upfeet.json'))['starts']; rng.shuffle(H); rng.shuffle(U)
    M=[dict(s=round(rng.uniform(.5,3.5),2),ahead=round(rng.uniform(4.9,6.5),2),round=round(rng.uniform(-38,-10)),speed=round(rng.uniform(7.7,9.2),1)) for _ in range(4)]; O=comers(20,31)
    for part,k in(('seek2',0),('test2',1)):
        o=O[k::2]; S=[x[0] for x in o]+H[k*6:k*6+6]+U[k*2:k*2+2]+M[k*2:k*2+2]; t0=tr('C',1,-40); t0['at']=list(range(11,17)); t0['ends']=3; K=[]
        for q in kids('C',1,-40,throws=(.15,.3,.5),noses=()):
            if q['name'].startswith('alone'): continue
            q['at']=list(range(11,17)); q['ends']=3; K.append(q)
        P=comerhands(o)
        for w in(.1,.25,.45): P.append({'name':f'time C up/{w}','at':[17,18],'steps':[{**({a:[1,0,.001] for a in ST['C']}),'snap':1,'until':{'t':w}},{'stick':[-1,0,.1],**OFF['C'],'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}],'ends':w+1.2})
        for w,u in((.02,.4),(.02,.6),(.1,.7)): P.append({'name':f'time L meet/{w}+{u}','at':[19,20],'steps':[{**({a:[1,0,.001] for a in ST['L']}),'until':{'t':w}},{**OFF['L'],'snap':1,'until':{'t':u}},{'stick':[-1,0,.1],'snap':1,'until':{'t':1.1}},{'stick':0,'snap':0}],'ends':w+u+1.2})
        json.dump({'starts':S,'trunks':[t0],'kids':K,'hands':P},open(f'{T}/stripspec/{part}_all.json','w')); print(part,len(S),len(K),len(P))
