"""standcount.py <seas> <degs> <t0> <label=root/arm>...: the climb out of the bottom turn on the same starts: how far round, when he is upright (lean 10 deg or less) after the stick is let go and where, what then"""
import json,glob,re,math,statistics as st,sys
seas=[int(x) for x in sys.argv[1].split(',')]; degs=sys.argv[2].split(','); t0=sys.argv[3]; arms=[x.split('=',1) for x in sys.argv[4:]]
KEY=lambda t: re.sub(r'c[\d.]+n[\d.]+','c',t)   # the same start whatever the order to turn back
def load(p):
    R={};E={}
    for s in seas:
        try: L=open(f'{p}/V/big_s{s}.jsonl')
        except FileNotFoundError: continue
        for l in L:
            if '"ride"' in l[:20]:
                d=json.loads(l)
                if 'cm' in d and len(d['v'])>=37 and d['v'][36]>=4.5: R[(s,d['wave'],KEY(d['script']))]=d
            elif 'fellAfterStand' in l: d=json.loads(l); E[(s,d['wave'],KEY(d['script']))]=d['fellAfterStand']
    return R,E
m=lambda L,n=0: f'{st.median(L):.{n}f}' if L else '-'
A=[(n,)+load(p) for n,p in arms]
K=sorted(set.intersection(*[set(a[1]) for a in A]),key=str); print(len(K),'starts in all,',len({(k[0],k[1]) for k in K}),'waves')
for g in degs:
    print('let go at',g)
    for n,R,E in A:
        P=[];U=[];T=[];c={100:0,120:0,140:0};X=[];V=[]; up8=0; rails=0; N=0
        for k in K:
            if f'surf{t0}-{g}-' not in k[2]: continue
            N+=1; d=R[k]; s=1 if re.search(r'\dL',k[2]) else -1; h=[s*x for x in d['h']]; b=[s*x for x in d['b']]; nn=len(h); up8+=E.get(k) is None or E[k]>=8
            pk=max([x for x in h if x<200],default=0); P.append(pk)
            for q in c: c[q]+=pk>=q
            j=next((i for i in range(40,nn) if d['cm'][i]>=0 and d['cm'][i]%10 in (2,3) and d['st'][i]==0),None)
            if j is None: continue
            rail=max(s*d['r'][i]+math.degrees(math.atan(math.tan(math.radians(d['sl'][i] or 0))*math.sin(math.radians(h[i])))) for i in range(j,min(nn,j+42))); rails+=rail>52; X.append(b[j])
            i=next((i for i in range(j,nn) if b[i]<=10),None)
            if i is not None and h[i]>30: U.append((h[i],d['ah'][i],d['v'][i],(nn-1-i)/60,(i-j)/60,d['sl'][i]))
        hi=[u for u in U if u[0]>=100]
        print(f'   {n:22s} {N:2d} | round to {m(P)}, past 100/120/140 {c[100]:2d} {c[120]:2d} {c[140]:2d} | rail past 52: {rails:2d} | upright {len(U):2d}, {m([u[4] for u in U],2)} s after the stick: nose {m([u[0] for u in U])}, {m([u[1] for u in U],1)} m ahead, {m([u[2] for u in U],1)} m/s; up 1 / 2 s later {sum(u[3]>=1 for u in U):2d} / {sum(u[3]>=2 for u in U):2d} | upright with the nose past 100: {len(hi):2d} ({sum(u[3]>=1 for u in hi)} / {sum(u[3]>=2 for u in hi)}) | up at 8 s {up8}')
