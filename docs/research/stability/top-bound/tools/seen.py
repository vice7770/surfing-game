"""The count of a hand that sees the wave (README, "A hand that sees the wave"): every start once by each hand, what it is as the button goes down, and four turns from it with the movement chosen by what is felt then (a straight-line fit over the five nearest of the ten movements that hold, `rightstates.py`).
usage: seen.py states <hands.json> <out.json> <job.json...>      hands.json: { name: { rule, errors: 0 | 1 } }
       seen.py lows <states.json> <folder of jobs> <prefix> <desks> <job.json...>   the low turns as the sticks they were, for the workers of `table.py` (do: 'skill')
       seen.py turns <states.json> <config.json> <pool.json> <state.json> <out.json>"""
import json,os,sys,zlib
import numpy as np
from importlib.machinery import SourceFileLoader
H=os.path.dirname(os.path.abspath(__file__)); G=SourceFileLoader('seer',os.path.join(H,'seer.py')).load_module(); right,right2=G.right,G.right2
wave=lambda s:s.split('|')[0]
def line(o):
    n=len(o); k=[a.get('key') for a in o]; return dict(starts=n,wall=sum(a.get('wall',0)>=45 for a in o),fell=sum(not a.get('key') and a.get('fell') is not None for a in o),right=sum(right(x) for x in k),right2=sum(right2(x) for x in k))
def count(R,key=None):
    for h in dict.fromkeys(o['hand'] for o in R):
        a=[o for o in R if o['hand']==h]
        for t,f in [('all',lambda o:True),('unsearched',lambda o:wave(o['start']) in('b1-3','m1-3'))]+[(w,lambda o,w=w:wave(o['start'])==w) for w in dict.fromkeys(wave(o['start']) for o in a)]+[("the game's own start",lambda o:'|own|' in o['start']),('reef',lambda o:'|own|' not in o['start'])]:
            b=[o for o in a if f(o)]; r=[v for o in b for v in o.get('turns',[])]; print(h.ljust(26),t.ljust(21),line(b),*([f"real {sum(v['real'] for v in r)} good {sum(v['good'] for v in r)} of {4*len(b)}",'of the right ones',sum(v['real'] for o in b if right2(o.get('key')) for v in o['turns']),'of',sum(len(o['turns']) for o in b if right2(o.get('key')))] if key else []))
if sys.argv[1]=='states':
    HANDS=json.load(open(sys.argv[2])); TP=G.tapes(sys.argv[4:]); S=[(t,s) for t in TP for s in t['starts']]; R=[]
    for h,d in HANDS.items():
        v=G.ride([(t,d['rule'],s,G.errors(np.random.default_rng(zlib.crc32(s.encode())),d['errors'])) for t,s in S],trace=True,again=True,chunk=20)
        for (t,s),o in zip(S,v): o.pop('path',None); o['low']=d['rule'].get('steps') or o.get('low') or []; R.append(dict(o,hand=h,start=s,own=t['own']))
    json.dump(R,open(sys.argv[3],'w')); count(R)
elif sys.argv[1]=='lows':
    R=json.load(open(sys.argv[2])); out,pre,desks=sys.argv[3:6]; P={}
    for f in sys.argv[6:]:
        J=json.load(open(f))
        for t in J['tapes']:
            own='/seas/' in t['dir']
            for s in t['starts']: P[s['name']]=(J,t,s['place'],own)
    K={}
    for o in R:
        if not o.get('key') or len(o['low'])<2: continue
        J,t,place,own=P[o['start']]; m=o['most']; near=4.5 if m>4.65 else round(m-.15,2); K.setdefault((J['name'],own),{}).setdefault(t['wave'],[]).append(dict(name=f"{o['start']}|{o['hand']}@{near}",place=place,low=o['low'],trims=False,watch=round(o['t']+.5,3),press=near,near=near))
    for (s,own),w in K.items():
        n=pre+s+('o' if own else ''); J=next(a for a,*_ in P.values() if a['name']==s); J={k:v for k,v in J.items() if k not in('tapes','long')}; d=f'{desks}/{pre}/{s}'+('o' if own else ''); os.makedirs(d,exist_ok=True); base=J['sea'].replace('/reef/','/seas/') if own else J['sea']; json.dump(dict(J,sea=base,do='skill',desk=d,wave=list(w)[0],waves=[dict(wave=a,lows=b) for a,b in w.items()]),open(f'{out}/{n}.json','w')); print(n,{a:len(b) for a,b in w.items()},d)
else:
    STATES,OUT=sys.argv[2],sys.argv[6]; sys.argv=['x',*sys.argv[3:6],'0','0']; T=SourceFileLoader('table',os.path.join(H,'table.py')).load_module(); S=T.S; R=json.load(open(STATES)); D=T.st['done']; L=[n for n,d in D.items() if d['real']>=8]; Y={n:np.array(D[n]['y'],float) for n in L}; Z={n:np.array(D[n]['key'],float) for n in L}
    def fit(k,five,ridge=.3): X=np.array([Z[n]/T.SCALE/3 for n in five]); V=np.array([Y[n] for n in five]); m=X.mean(0); A=X-m; return V.mean(0)+(np.array(k)/T.SCALE/3-m)@A.T@np.linalg.solve(A@A.T+ridge*np.trace(A@A.T)/len(five)*np.eye(len(five)),V-V.mean(0))
    names={}; jobs=[]; who=[]; S.sea=lambda n:n.split('-')[0]+('o' if '|own|' in n else '')
    for o in R:
        o['turns']=[]
        if not o.get('key') or len(o['low'])<2: continue
        m=o['most']; near=4.5 if m>4.65 else round(m-.15,2); n=f"{o['start']}|{o['hand']}@{near}"; S.LOWS[n]=dict(closing=o['key'][1]); five=sorted(L,key=lambda x:T.far(o['key'],Z[x]))[:5]; y=fit(o['key'],five); o['away']=round(T.far(o['key'],Z[five[0]]),3)
        for q in T.draw(n,4,np.random.default_rng(zlib.crc32(n.encode()))): jobs.append((y,q)); who.append(o)
    v=S.ride(jobs,T.PLAN,chunk=40)
    for o,d in zip(who,v): o['turns'].append(dict(real=int(S.real(d)),good=int(bool(d.get('good'))),whole=int(bool(d.get('whole'))),nose=d['nose'],high=d['high'],by=d['by'],key0=d.get('key0')))
    json.dump(R,open(OUT,'w')); count(R,1)
