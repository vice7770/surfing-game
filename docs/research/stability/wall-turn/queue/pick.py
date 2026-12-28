# pick.py turns | long <nth> <until> | stands | found: reads the queue's results, writes the next jobs and prints their names, prints the ride that stands, or copies every told ride of a stage into rides/found.jsonl
import json,re,sys,os,glob
import jobs as J
T=J.T; note=lambda t:print(t,file=sys.stderr)
def rows(n): return [q for q in (json.loads(l) for l in open(T+n+'.jsonl') if l.endswith('}\n')) if q.get('spec')] if os.path.exists(T+n+'.jsonl') else []
def num(rx,l,d=None): m=re.search(rx,l); return float(m[1]) if m else d
def read(q):
    s=q.get('snap') or {}; l=q['line']; return dict(cost=q['cost'],nose=s.get('nose') or -99,high=s.get('high') or 0,to45=num(r'45 below ([\d.]+) s',l),up=s.get('up') or 0,done=num(r'([\d.]+) of it done at the highest',l,0),soak=num(r'soak (-?[\d.]+)',l,9),lets=num(r'lets go (-?[\d.]+) s after',l,9),air=num(r'the board at most (-?[\d.]+) m',l,9),push=num(r'to -0.2 s\) ([\d.]+) through',l,0))
def fine(v): return v['nose']>=50 and v['to45'] is not None and v['to45']<=.4 and v['lets']>=v['to45'] and v['done']>=.48 and v['high']>=.55 and v['air']<=.3 and v['soak']<=0
def names(p): return sorted(os.path.basename(f)[:-6] for f in glob.glob(T+p+'.jsonl'))
if sys.argv[1]=='turns':
    got=[]
    for n in ('M-a2','M-a3','M-mix'):
        L=[(i,q) for i,q in enumerate(rows(n)) if q['stage'] in('turn','mix')]
        if not L: note(f'{n}: no result'); continue
        i,q=L[-1]; v=read(q); got.append((v['cost'],n,i,fine(v))); note(f'{n}: {v} {"goes on to the landing" if fine(v) else "misses"}')
    good=sorted(x for x in got if x[3])[:2]
    for k,(c,n,i,ok) in enumerate(good or sorted(got)[:2]):
        a=n.split('-')[1]
        if good: name=f'D{k+1}-{a}'; J.write(name,begin=f'{T}{n}.jsonl:{i}',seed=7600+100*k,stages=J.land())
        else: name=f'S{k+1}-{a}'; J.write(name,begin=f'{T}{n}.jsonl:{i}',seed=7800+100*k,stages=[J.turn('turn2',.3,800,.1)])
        print(name)
elif sys.argv[1]=='long':
    nth,until=int(sys.argv[2]),float(sys.argv[3]); b=[f'{T}{n}.jsonl:{i}' for n in names('[MDS]*-*') for i,_ in enumerate(rows(n))]; J.write(f'J{nth+1}-long',begins=b,nth=nth,until=until,seed=8000+500*nth,stages=J.long()); print(f'J{nth+1}-long')
elif sys.argv[1]=='stands':
    best=[]
    for n in names('[MDSJ]*-*'):
        for i,q in enumerate(rows(n)):
            v=read(q)
            if v['up']>=2 and v['lets']>=2 and v['nose']>=45 and v['to45'] is not None and v['to45']<=.45 and v['soak']<=0: best.append((v['cost'],f'{T}{n}.jsonl:{i}')); note(f'STANDS: {n}:{i} {v}')
    if best: print(min(best)[1])
else:
    out=[]
    for n in names('[MDSJ]*-*'):
        for q in rows(n)[1:]:   # the first one told is the ride it began from
            out.append(json.dumps({k:q.get(k) for k in('name','stage','cost','rides','snap','line','at','spec')},separators=(',',':')))
    text='\n'.join(out)+'\n' if out else ''
    if re.search(r'/private/|/Users/',text): sys.exit('a local path in a ride: nothing is written')
    p=J.W+'rides/found.jsonl'
    if text and (not os.path.exists(p) or open(p).read()!=text): open(p+'.new','w').write(text); os.replace(p+'.new',p); print('changed')
