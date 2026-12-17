"""standup.py <seas> <deg,deg,...> <t0> <label=root/arm>...: standing up out of the bottom turn (section 31), pairs on the same starts.
For each size of turn (`surf<t0>-<deg>`, the stick let go a little before that) and each arm, 0, 0.3, 0.5, 0.8 and 1.1 s after the stick is let go: how many are still up, and their medians: lean
(+ = into the turn), nose (from straight in), the legs' fold (m, with LEGROW), speed, metres ahead of the crest, load. Starts that were still up when the stick was let go.
Then the test: half a second after it 20 deg or less of lean, the nose 80 deg or more round, 6 m/s or more, and still up at 0.8 s."""
import json,re,statistics as st,sys
seas=[int(x) for x in sys.argv[1].split(',')]; degs=sys.argv[2].split(','); t0=sys.argv[3]; arms=[x.split('=',1) for x in sys.argv[4:]]
T=(0,.3,.5,.8,1.1)
KEY=lambda t: re.sub(r'c[\d.]+n[\d.]+','c',t)
def load(p):
    R={}
    for s in seas:
        try: L=open(f'{p}/V/big_s{s}.jsonl')
        except FileNotFoundError: continue
        for l in L:
            if '"ride"' in l[:20]:
                d=json.loads(l)
                if 'cm' in d and len(d['v'])>=37 and d['v'][36]>=4.5: R[(s,d['wave'],KEY(d['script']))]=d
    return R
m=lambda L,n=0: f'{st.median(L):.{n}f}' if L else '-'
A=[(n,load(p)) for n,p in arms]
K=sorted(set.intersection(*[set(a[1]) for a in A]),key=str); print(len(K),'starts in all')
for g in degs:
    print('let go at',g,'| at',' / '.join(str(t) for t in T),'s after the stick')
    for n,R in A:
        C=[[] for _ in T]; N=0; ok=0
        for k in K:
            if f'surf{t0}-{g}-' not in k[2]: continue
            d=R[k]; s=1 if re.search(r'\dL',k[2]) else -1
            j=next((i for i in range(40,len(d['h'])) if d['cm'][i]>=0 and d['cm'][i]%10 in (2,3) and d['st'][i]==0),None)
            if j is None: continue
            N+=1; a=j+30
            if j+48<len(d['h']) and s*d['b'][a]<=20 and s*d['h'][a]>=80 and d['v'][a]>=6: ok+=1
            for q,t in enumerate(T):
                i=j+round(t*60)
                if i<len(d['h']): C[q].append((s*d['b'][i],s*d['h'][i],d['fo'][i] if d.get('fo') else 0,d['v'][i],d['ah'][i] or 0,d['ld'][i]))
        f=lambda q,n=0: ' / '.join(m([x[q] for x in c],n) for c in C)
        print(f'   {n:22s} of {N:2d} up '+' / '.join(str(len(c)) for c in C)+f' | lean {f(0)} | nose {f(1)} | fold {f(2,2)} | speed {f(3,1)} | ahead {f(4,1)} | load {f(5,2)} | passes {ok}')
