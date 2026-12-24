"""medium7.py: Medium's lead on seas 7 to 9 and the two more kinds of hands, by the lines at the end of LINE.md (24 December, 09:33 UTC).  python3 -I medium7.py [folder]"""
import json,os,sys,collections,statistics as st
from math import comb
H=os.path.dirname(os.path.abspath(__file__))+'/'+(sys.argv[1] if len(sys.argv)>1 else 'out7')+'/'
class S: pass
def load():
    R={}
    for f in sorted(os.listdir(H)):
        if not f.endswith('.jsonl'): continue
        run=f[:-6]; rows=[json.loads(l) for l in open(H+f)]
        if not any(d['kind']=='done' for d in rows): print('NOT FINISHED:',run)
        E={(d['wave'],d['start'],d['style']):d for d in rows if d['kind']=='end'}
        times=sorted({d['placed'] for d in E.values()}); cl={}; at=None; n=0
        for t in times:
            if at is None or t-at>3: at=t; n+=1
            cl[t]=n
        front={(d['wave'],d['start']):d['w'][1][0] for d in rows if d['kind']=='w' and d['style']=='straight' and abs(d['tS'])<.03}
        far=collections.defaultdict(float)
        rows_of=collections.defaultdict(list)
        for d in rows:
            if d['kind']=='p' and d['style'] in('check','straight'): rows_of[d['wave'],d['start'],d['style']].append(tuple(d['p']))
        for d in rows:
            if d['kind']=='p' and d['p'][0]<=3 and d['p'][3] is not None: k=(d['wave'],d['start'],d['style']); far[k]=max(far[k],abs(d['p'][3]))
        for k,d in E.items():
            if d['stand'] is None: continue
            s=S(); s.run=run; s.map={'o':'old','n':'new'}[run[-1]]; s.wave=(run,cl[d['placed']]); s.start=k[1]; s.style=k[2]; s.key=(run,)+k[:2]
            s.fell=d['fell']-d['stand'] if d['fell'] is not None else 99; s.lost=d['lost'] if d['lost'] is not None else 99; s.life=min(s.fell,s.lost)
            s.front=front.get(k[:2]); s.far=far[k]; s.rows=rows_of.get(k); R[s.key+(k[2],)]=s
    return R
R=load(); of=lambda y,m=None,start=None:[r for r in R.values() if r.style==y and (m is None or r.map==m) and (start is None or r.start==start)]
def tail(a,n,b,m):
    """how often chance gives the second group so many or more, one-sided"""
    k=a+b; return sum(comb(m,x)*comb(n,k-x) for x in range(b,min(k,m)+1) if 0<=k-x<=n)/comb(n+m,k) if k else 1.
print('runs',sorted({r.run for r in R.values()})); print('stood up, by hands:',dict(collections.Counter(r.style for r in R.values())))
# `check` is watched for 6 s and `straight` for 20: compared only while both are watched, and every row of the first 4.5 s
cut=lambda v:v if v<5.9 else 99
bad=[k for k in {r.key for r in of('check')} if (cut(R[k+('check',)].fell),cut(R[k+('check',)].lost),R[k+('check',)].rows)!=(cut(R[k+('straight',)].fell),cut(R[k+('straight',)].lost),R[k+('straight',)].rows)]; print('check (paddled in alone) against straight (copied): differ in',len(bad),'of',len(of('check')),bad)
print('\nTHE LEAD'); T={}
for m in('old','new'):
    a=of('along',m); no=[r for r in a if r.front is None]; low=[r for r in a if r.front is not None and r.front<16]; e=[r for r in a if r.life<3]; el=[r for r in e if r in low]; W=collections.defaultdict(list)
    for r in a: W[r.wave].append(r)
    lw=[w for w,v in W.items() if st.mean([r.front for r in v if r.front is not None])<16]; ew=[w for w,v in W.items() if any(r.life<3 for r in v)]; o=of('along',m,0)
    T[m]=(len(low),len(a),len(e),len(el),len(lw),len(W))
    print(f"{m}: fronts under 16 deg {len(low)} of {len(a)} surfers, {len(lw)} of {len(W)} waves (no front read for {len(no)}); steepest metre, middle {st.median([r.front for r in a if r.front is not None]):.1f}; early falls {len(e)}, on a flat front {len(el)}; waves with one {len(ew)}, flat {len(set(ew)&set(lw))}; the owner's start: early {sum(r.life<3 for r in o)} of {len(o)}")
o,n=T['old'],T['new']; print(f"line 1, twice as frequent: {o[0]/o[1]:.2f} -> {n[0]/n[1]:.2f}: {'HOLDS' if n[0]/n[1]>=2*o[0]/o[1] and n[0] else 'FAILS'} (chance {tail(o[0],o[1],n[0],n[1]):.3f}; by the wave {o[4]} of {o[5]} -> {n[4]} of {n[5]}, chance {tail(o[4],o[5],n[4],n[5]):.3f}) | line 2, two thirds of the early falls on one: {n[3]} of {n[2]}: {'HOLDS' if n[2] and n[3]*3>=2*n[2] else 'FAILS'}")
print('\nTHE HANDS')
for m in(None,'old','new'):
    a={r.key:r for r in of('along',m)}
    for y in('quick','quickfree'):
        b={r.key:r for r in of(y,m)}; K=[k for k in a if k in b]; past=[k for k in K if a[k].far>90]; wv=lambda ks:len({a[k].wave for k in ks})
        still=[k for k in past if b[k].far>90]; more=[k for k in K if b[k].far>90 and a[k].far<=90]; da=[k for k in K if a[k].life<5]; db=[k for k in K if b[k].life<5]
        print(f"{m or 'both':4s} {y:9s}: nose past 90 within 3 s {len(past)} ({wv(past)} waves) of {len(K)}, of these with {y} still {len(still)} ({wv(still)}), new ones {len(more)} | down or off by 5 s {len(da)} -> {len(db)} (saved {len(set(da)-set(db))}, lost {len(set(db)-set(da))}; waves {wv(da)} -> {wv(db)}) | off the board {sum(a[k].fell<5 for k in K)} -> {sum(b[k].fell<5 for k in K)} | down by 3 s {sum(a[k].life<3 for k in K)} -> {sum(b[k].life<3 for k in K)}")
for m in('old','new'):
    print(m,'|',' | '.join(f"{y}: early {sum(r.life<3 for r in of(y,m))}, down or off by 5 s {sum(r.life<5 for r in of(y,m))}, off the board by 5 s {sum(r.fell<5 for r in of(y,m))} of {len(of(y,m))}" for y in('along','straight','pump','pumpstraight')))
