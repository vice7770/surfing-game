# liveclimb.py OUT ENTRY "T1/dur/stance,…" SETS "press/throw,…" : the running sea: the entry's keys until just before its second turn, then that turn begun at T1 s for dur s in Crouch (c), Low (l) or no stance (m); after it nothing pressed, and hands told by the wall's moment
import json,os,sys
T=os.environ['TT']; out,e,vs,sets,hands=sys.argv[1:6]; S=json.load(open(T+'/plans/sets.json')); F={'from':-90,'w.deep':0,'catch':2.4,'most':.44}; ITS=json.loads(os.environ.get('ITS','{"steep":0}'))
def setof(x):
    q={k:v for k,v in {**F,**x}.items() if not k.startswith('h.')}; p={k[2:]:q.pop(k) for k in list(q) if k[:2]=='p.'}; w={k[2:]:q.pop(k) for k in list(q) if k[:2]=='w.'}
    return {'low':-1,'flip':{'drop':3,**q},'wall':{'way':1,**w},'push':p,'turn':{'its':ITS}}
V=[(float(a),float(b),c) for a,b,c in (v.split('/') for v in vs.split(','))]; first=min(v[0] for v in V)-.1
st=[s for s in json.load(open(os.environ['ENTRIES']+f'/{e}.json'))[0]['steps'] if s.get('until',{}).get('since',99)<=first]
P=[{'name':'to-s','steps':[{'until':{'since':.016}},{}],'trims':False,'ends':12},{'name':e,'from':{'of':'to-s','step':1},'steps':st+[{'stick':0,'l2':[0,0,.05],'r2':[0,0,.05],'until':{'since':first}},{}],'trims':False,'ends':14}]
for a,d,c in V:
    n=f'{e} {a:g}/{d:g}/{c}'; g={'c':{'l2':[1,0,.1]},'l':{'r2':[1,0,.1]},'m':{}}[c]
    P.append({'name':n,'from':{'of':e,'step':len(st)+1},'steps':[{'until':{'since':a}},{'stick':[1,0,.1],**g,'until':{'since':a+d}},{'stick':[0,0,.1],'l2':[0,0,.1],'r2':[0,0,.1],'until':{'t':.2}},{}],'trims':False,'ends':14})
    P.append({'name':n+' idle','from':{'of':n,'step':3},'steps':[{'until':{'t':3}}],'trims':False,'ends':a+d+2.3})
    for s in sets.split(',') if sets else []:
        for h in hands.split(','):
            b,u=map(float,h.split('/')); P.append({'name':f'{n} {s} {u-b:+.2f}/{u:+.2f}','from':{'of':n,'step':3},'steps':[],'wall':{'press':b,'throw':u},'trims':False,'ends':14,'set':setof(S[s])})
json.dump(P,open(out,'w')); print(len(P),first)
