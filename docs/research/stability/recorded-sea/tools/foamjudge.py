"""foamjudge.py <reference root/arm> <root> <arms,> [seas,]: the brace's arms beside the reference, ride for ride, on the steering rides.
The fatal hits: the reference's rides that end within 1.6 s of a first touch at 4.5 m/s or more from 2 s on; saved = still up 1.6 s after that moment's fall. And everything else: up after 8 s, mean time up, rides lost and won."""
import json,sys,os,statistics as st
ref,root,arms=sys.argv[1],sys.argv[2],sys.argv[3].split(','); seas=sys.argv[4].split(',') if len(sys.argv)>4 else [str(i) for i in range(1,11)]
BAD={tuple(x) for x in json.load(open('lr/badwaves.json'))}
def load(r):
    D={}
    for s in seas:
        p=f'rs/runs/{r}/U/big_s{s}.jsonl'
        if not os.path.exists(p): continue
        for l in open(p):
            if '"summary"' not in l: continue
            try: d=json.loads(l)
            except Exception: continue
            if d['kind']=='summary' and d.get('stand') is not None: D[(s,d['wave'],d['script'])]=(d['fellAfterStand'],d.get('cause'))
    return D
A=load(ref); H=json.load(open(f"lr/hits_{ref.replace('/','_')}.json")); F={}
for h in H:
    if h['v']>=4.5 and h['at']>=2 and h['fell'] is not None and h['fell']-h['at']<1.6: F[tuple(h['k'])]=h
t=lambda v:8.0 if v[0] is None else min(8,v[0])
print(f"{'arm':10} rides | fatal: saved, later by 0.3 s, sooner | on waves that carry: up (ref), mean s (ref), won, lost | falls before 2 s (ref) | all: longer/shorter by 0.3 s")
for a in arms:
    B=load(f'{root}/{a}'); ks=sorted(set(A)&set(B)); g=[k for k in ks if (int(k[0]),k[1]) not in BAD]; f=[k for k in ks if k in F]
    sv=[k for k in f if B[k][0] is None or B[k][0]>A[k][0]+1.6]; la=[k for k in f if k not in sv and t(B[k])>t(A[k])+.3]; so=[k for k in f if t(B[k])<t(A[k])-.3]
    won=[k for k in g if A[k][0] is not None and B[k][0] is None]; lost=[k for k in g if A[k][0] is None and B[k][0] is not None]
    e=lambda D:sum(1 for k in g if D[k][0] is not None and D[k][0]<2)
    print(f"{a:10} {len(ks):4} | of {len(f):2}: {len(sv):2} {len(la):2} {len(so):2} | {len(g):3}: up {sum(B[k][0] is None for k in g):3} ({sum(A[k][0] is None for k in g)}), {st.mean(t(B[k]) for k in g):.2f} ({st.mean(t(A[k]) for k in g):.2f}), +{len(won)} -{len(lost)} | {e(B)} ({e(A)}) | {sum(t(B[k])>t(A[k])+.3 for k in ks)}/{sum(t(B[k])<t(A[k])-.3 for k in ks)}")
    if os.environ.get('LIST'): 
        print('     lost:',[(k[0],k[1],k[2][-5:],round(B[k][0],2)) for k in lost]); print('     fatal:',[(k[0],k[1],k[2][-5:],round(A[k][0],2),B[k][0] and round(B[k][0],2)) for k in f])
