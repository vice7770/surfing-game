# jobs.py: the queue of LINE.md, "The queue for the whole night": three beginnings, their landing, two long searches of turn and landing together. O: the bench folder, where the jobs are written.
import json,copy,os
W=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; T=os.environ['O']+'/'; R=W+'rides/real.jsonl'
old=json.load(open(W+'jobs/real-G2.json')); base={k:v for k,v in old.items() if k not in('stages','begin','tick','name','seed')}; base['donors']=[[W+'rides/'+f.split('/')[-1],l,t] for f,l,t in base['donors']]
CL={"up":[[-0.2,2.1,0.15],[0,2.6,0.15]],"slow":[[0.3,1.2,0.2]],"done":[0.52,0.03],"peak":[0.3,0.5,0.04]}
FEET={'of':'load','sign':-1,'fine':0.25,'unit':0.08,'since':0.1,'to':0.45}
WALLS={'nose':55,'high':0.6,'down':0.4,'push':1.5}
LANDED=[[W+'rides/into.jsonl',10,2.2],[W+'rides/r2.jsonl',0,2.283333333333333],[W+'rides/into.jsonl',21,2.0166666666666666],[W+'rides/into.jsonl',17,2.183333333333333]]
def terms(l):
    out=[]
    for t in l:
        if t['of']=='light' and t.get('since')==0.2: t={**t,'since':0.55,'to':0.75}
        if t['of']=='seen' and t.get('when')==0.45 and t['fine']==-45: t={**t,'when':0.4}
        out.append(t)
    return out
def st(i,**k): s=copy.deepcopy(old['stages'][i]); s.update(terms=terms(s['terms'])+[FEET],clips=CL,lets=20,**k); return s
def turn(name,later,rides=800,sigma=0.15): return st(0,name=name,rides=rides,sigma=sigma,till=round(1.4+later,2))
def land():
    a,b,c=[st(i,quit=1) for i in (1,2,3)]; a.update(joins=LANDED,few=3,short=250); c.update(walls=WALLS); return [a,b,c]
def long(rides=20000): return [st(3,name='joint',quit=1,walls=WALLS,stall=40,rides=rides,sigma=0.12,since=-0.9,ends=2,till=2.9,watch=2.2)]
def write(name,**k): json.dump({**base,'name':name,'tick':30,**k},open(T+name+'.json','w'))
if __name__=='__main__':
    write('M-a2',begin=f'{R}:29',seed=7100,stages=[turn('turn',.2)])
    write('M-a3',begin=f'{R}:31',seed=7200,stages=[turn('turn',.3)])
    s=turn('mix',.3,800,.35); s.update(toward=f'{R}:31'); write('M-mix',begin=f'{R}:29',seed=7300,stages=[s])
