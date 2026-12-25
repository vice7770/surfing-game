"""samestab.py <run> [<run> ...], e.g. big_s2 tw-ride_none_straight: the stability report's own rows, today beside the path, ride by ride: is every number the same?
A row is every line the rider writes for a ride (the stand, each moment, the end), with all its fields. Nothing is left out: a field that differs is named. The control line differs by its address and is shown apart."""
import json,sys,collections,os
S=__import__('os').environ.get('RIDES','.')+'/stab/'
def read(arm,run):
    R=collections.defaultdict(list); other=[]
    for l in open(f'{S}{arm}/{run}.jsonl'):
        if not l.endswith('\n'): print(f'   {arm}/{run}: the last line is cut off'); continue
        d=json.loads(l)
        if 'script' in d: R[d['script'],d.get('wave')].append(d)
        else: other.append(d)
    return R,other
total=collections.Counter(); ARM=os.environ.get('ARM','path')   # ARM=end: the gentler end of the path
for run in sys.argv[1:]:
    if not all(os.path.exists(f'{S}{a}/{run}.jsonl') for a in('today',ARM)): print(run,'is not in on both sides'); continue
    (A,oa),(B,ob)=read('today',run),read(ARM,run)
    print(f'{run}: rides today {len(A)}, path {len(B)}'+('' if set(A)==set(B) else f'  NOT THE SAME RIDES: only today {sorted(set(A)-set(B))}, only path {sorted(set(B)-set(A))}'))
    G=collections.OrderedDict()
    for k in A:
        if k not in B: continue
        a,b=A[k],B[k]; f=collections.Counter(); first=None
        for x,y in zip(a,b):
            for q in x.keys()|y.keys():
                if x.get(q,'-')!=y.get(q,'-'): f[q]+=1; first=x.get('tS') if first is None else first
        ok=len(a)==len(b) and not f; g=G.setdefault(k[0],[0,0,0,[]]); g[0]+=1; g[1]+=ok; g[2]+=len(a)
        if not ok: g[3].append(f"w{k[1]} rows {len(a)}/{len(b)}, first at {first} s, {dict(f.most_common(4))}")
    for s,(n,ok,rows,bad) in G.items():
        kind='L2' if s.startswith('crouch') or '_crouch_' in s else 'no L2'; total[kind,'rides']+=n; total[kind,'same']+=ok; total[kind,'rows']+=rows
        print(f"   {s:15s} {kind:5s} rides {n}, the same in every number {ok}, rows {rows}"+(' | '+' ; '.join(bad)[:260] if bad else ''))
    w=lambda o:[d for d in o if d['kind'] not in('control','built','done')]; print('   the sea and the other lines:',len(w(oa)),'and',len(w(ob)),'the same' if w(oa)==w(ob) else 'NOT THE SAME'); c=lambda o:next((d for d in o if d['kind']=='control'),{}); x,y=c(oa),c(ob); print('   the control line differs in:',[(q,len(str(x.get(q))),len(str(y.get(q)))) for q in x.keys()|y.keys() if x.get(q)!=y.get(q)])
print('ALL:',{f'{k} {q}':v for (k,q),v in total.items()})
