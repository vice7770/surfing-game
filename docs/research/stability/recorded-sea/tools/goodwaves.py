"""goodwaves.py <root> <arms> <seeds> <straight root/arm> [group] [drive text]: rides by kind of wave: the waves where a straight ride in Compress (group S of the straight root) lasts 2 s or more carry the surfer, on the others he falls whatever the stick does. Falls before 1 s, from 1 to 2 s, rides up after 8 s, the middle ride."""
import json,sys,statistics as st
root,arms,seeds,straight=sys.argv[1],sys.argv[2].split(','),[int(x) for x in sys.argv[3].split(',')],sys.argv[4]; g=sys.argv[5] if len(sys.argv)>5 else 'U'; txt=sys.argv[6] if len(sys.argv)>6 else ''
def load(folder,g,txt=''):
    D={}
    for s in seeds:
        try: f=open(f'{folder}/{g}/big_s{s}.jsonl')
        except FileNotFoundError: continue
        for l in f:
            d=json.loads(l)
            if d['kind']=='summary' and d['stand'] is not None and txt in d['script']: D[(s,d['wave'],d['script'])]=d['fellAfterStand']
    return D
S=load(straight,'S'); waves={k[:2] for k in S}; good={k[:2] for k,t in S.items() if t is None or t>=2}
DD={a:load(f'{root}/{a}',g,txt) for a in arms}; ks=sorted(set.intersection(*[set(D) for D in DD.values()]))
for nm,w in (('the wave carries him',[k for k in ks if k[:2] in good]),('it does not',[k for k in ks if k[:2] in waves-good])):
    print(nm,'rides',len(w),'waves',len({k[:2] for k in w}))
    for a in arms:
        T=[DD[a][k] for k in w]
        print(f"   {a:8} <1 s {sum(1 for t in T if t is not None and t<1):3} 1-2 s {sum(1 for t in T if t is not None and 1<=t<2):3} | up {sum(1 for t in T if t is None):3} | middle {st.median([8 if t is None else t for t in T]) if T else 0:.2f} s")
