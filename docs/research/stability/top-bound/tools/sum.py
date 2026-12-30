# sum.py <runs glob>: what the searches found: per arrival the counts and the best of each stage
import json,sys,glob,os,collections
B=os.environ.get('RUNS','.')+'/'
def rd(p):
    out=[]
    for l in open(p):
        try: out.append(json.loads(l))
        except Exception: pass
    return out
def key(p): 
    n=os.path.basename(p)[:-6].split('-'); return (n[0],int(n[1]) if len(n)>1 and n[1].isdigit() else 0)
def f(v): return f"nose {v['nose']:.0f} at {v['high']:.2f}, above {v['above']:.0f}, level {v.get('level','-')}, 45 below {v.get('to45','-')}/{v.get('both45','-')} s, least {v['least']:.2f}{' WHOLE' if v.get('whole') else ''}{' GOOD' if v.get('good') else ''}{' LOOSE' if v.get('loose') else ''}{' PASS' if v.get('pass') else ''}{' dry' if v.get('dry') else ''}"
if __name__=='__main__':
    for p in sorted(sum((glob.glob(B+a+'.jsonl') for a in sys.argv[1:]),[]),key=key):
        L=rd(p); T=[d for d in L if d['kind']=='try']; job=L[0]['job']; vs=[v for d in T for v in d['v']]; c=lambda k:sum(1 for v in vs if v.get(k))
        print(f"== {os.path.basename(p)[:-6]} {job['name']} | rides {len(vs)} | whole {c('whole')} good {c('good')} loose {c('loose')} pass {c('pass')} | {L[-1].get('seconds','running')}")
        G=collections.OrderedDict()
        for d in T: G.setdefault(d['stage'],[]).append(d)
        for k,v in G.items():
            forms=collections.Counter(d['form'] for d in v)
            b=min(v,key=lambda d:d['cost']); print(f"   {k:14s} {len(v):4d} cost {b['cost']:6.2f} {b['form']:7s} {f(b['v'][0])}")
        for d in L:
            if d['kind']=='ride' and 'near' in d: print('   RIDDEN',d['name'].split('|')[-1],f(d['verdict']),'fell',d['fell'],'| neighbours',{k:d['near'][k] for k in('of','whole','good','loose','pass')})
