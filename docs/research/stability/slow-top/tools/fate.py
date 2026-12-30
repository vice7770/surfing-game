# fate.py <run,…> <keys> [filters]: what becomes of each surfer (first that holds): DOWN = got off the top onto the lower half of the front (share under .45) at 6 m/s or more over the water; TOP = still on the front at the end, not down; BEHIND = the crest has passed under them; UNDER = deck deeper than half a metre; FELL before any of it.
import os,json,sys,numpy as np,collections
R=os.environ['RUNS'].rstrip('/')+'/'; keys=sys.argv[2].split(','); flt=[a.split('=') for a in sys.argv[3:]]
G=collections.OrderedDict(); K=['DOWN','TOP','BEHIND','UNDER','FELL']
for run in sys.argv[1].split(','):
    L=[json.loads(l) for l in open(R+run+'.jsonl')]; C=L[0]['columns']; c={k:i for i,k in enumerate(C)}; m=np.memmap(R+run+'.f32',dtype=np.float32,mode='r').reshape(-1,len(C))
    for d in L:
        if d['kind']!='ride' or d['count']<3: continue
        n=d['plan']['name'].split('|'); f=lambda k: run if k=='w' else d['arm'] if k=='a' else n[int(k)]
        if any(f(k) not in v.split('+') for k,v in flt): continue
        x=np.array(m[d['at']:d['at']+d['count']],float); fell=d['fell']
        if fell is not None: x=x[:max(1,int(round(fell*60)))]
        g=lambda k:x[:,c[k]]; t=g('t'); th=g('through'); sh=g('share'); ah=g('ahead'); de=g('deck'); first=lambda q:(t[np.argmax(q)] if q.any() else 99)
        tb=first((ah<-.3)); tu=first(de>.5); td=first((sh<.45)&(th>=6)&(t>.3)); w=min((tb,'BEHIND'),(tu,'UNDER'),(td,'DOWN'))
        o=w[1] if w[0]<99 else 'TOP' if fell is None else 'FELL'
        late=np.nan
        if o=='DOWN' and fell is None: late=1
        elif o=='DOWN': late=0
        G.setdefault(tuple(f(k) for k in keys),[]).append((K.index(o),w[0] if w[0]<99 else np.nan,late,min(fell or 99,t[-1])))
srt=sorted(G.items(),key=lambda kv:[(0,float(q)) if q.lstrip('-').replace('.','').isdigit() else (1,q) for q in map(str,kv[0])])
print(f"{'group':30s}   n | of 100: "+' '.join(f'{k:>6s}' for k in K)+' | DOWN: middle s, still up at the end')
for k,v in srt:
    a=np.array(v,float); n=len(a); q=a[:,0]==0
    print(f"{' '.join(k):30s} {n:3d} |         "+' '.join(f'{100*(a[:,0]==i).mean():6.0f}' for i in range(5))+(f" | {np.nanmedian(a[q,1]):4.1f} {int(np.nansum(a[q,2]))}/{q.sum()}" if q.any() else ' |'))
