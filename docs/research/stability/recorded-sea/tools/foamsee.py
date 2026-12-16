"""foamsee.py <root/arm> [seas]: how well the surfer could foresee the whitewater from its nearest edge (`ed`), on the steering rides.
At every step with the edge d m off and coming nearer (over the last 0.1 s by c m/s): the time it would take, d / c, against the time it took; how often none came. Then what the water under the board does after the first touch."""
import json,sys,math,statistics as st
root=sys.argv[1]; seas=sys.argv[2].split(',') if len(sys.argv)>2 else [str(i) for i in range(1,11)]
R={}
for s in seas:
    for l in open(f'rs/runs/{root}/U/big_s{s}.jsonl'):
        if '"km"' not in l[:40]: continue
        d=json.loads(l); R.setdefault((s,d['wave'],d['script']),[]).append(d)
E=[];T=0;A=[]
for k,K in R.items():
    n=len(K); hit=[None]*n; nxt=None
    for i in range(n-1,-1,-1):
        if K[i]['ed'][0]==0: nxt=i
        hit[i]=nxt
    for i in range(12,n):
        e=K[i]['ed'][0]; T+=1
        if e==0 or e>5: continue
        b=K[i-6]['ed'][0]
        if b>5 or b==0: continue
        c=(b-e)/0.1
        tt=(hit[i]-i)/60 if hit[i] is not None else 9
        A.append((k,i,e,c,tt,K[i]['ed'],K[i]['v']))
print(root,len(R),'rides',T,'steps; with the edge within 5 m:',len(A))
for lo,hi in((0,.1),(.1,.2),(.2,.3),(.3,.4),(.4,.5),(.5,.6),(.6,.8),(.8,1.0)):
    q=[a for a in A if a[3]>0.5 and lo<a[2]/a[3]<=hi]
    if not q: continue
    came=[a for a in q if a[4]<=hi+.35]
    print(f"  foreseen in {lo:.1f}-{hi:.1f} s: {len(q):5d} steps; it came within 0.35 s of that in {100*len(came)/len(q):3.0f} %; the middle time it took {st.median(min(a[4],9) for a in q):.2f} s; never or later than 1.5 s: {100*sum(a[4]>1.5 for a in q)/len(q):3.0f} %")
# the water after the first touch
def left(r): y=r['w'][20]; return math.cos(y),-math.sin(y)
W={}
for k,K in R.items():
    dry=12;n=len(K)
    for i in range(n):
        if K[i]['ed'][0]>0: dry+=1; continue
        if dry>=12 and i>=30 and K[i]['v']>=4.5:
            l=left(K[i]); u0=[st.mean(K[j]['w'][a] for j in range(i-9,i-4)) for a in(12,13)]
            for t in(-3,-2,-1,0,1,2,3,4,6,9,12,18,24,30):
                if i+t<n and i+t>=0:
                    r=K[i+t]; w=r['w']; own=(r['ed'][3],r['ed'][4])
                    du=(w[12]-u0[0])*l[0]+(w[13]-u0[1])*l[1]; full=(own[0]-u0[0])*l[0]+(own[1]-u0[1])*l[1]
                    W.setdefault(t,[]).append((du/full if abs(full)>1 else None,r['ed'][2]*100,r['ed'][6],math.hypot(*own),abs(full)))
        dry=0
print('after the first touch (speed 4.5 m/s or more): the share of the foam water\'s own side run that the water under the board takes on')
for t in sorted(W):
    q=[a for a in W[t] if a[0] is not None]
    if q: print(f"  {t/60:5.2f} s {len(q):3d}: share {st.median(a[0] for a in q):.2f} ({sorted(a[0] for a in q)[len(q)//5]:.2f} to {sorted(a[0] for a in q)[4*len(q)//5]:.2f}); layer {st.median(a[1] for a in q):.1f} cm, scale {st.median(a[2] for a in q):.2f}, its water {st.median(a[3] for a in q):.1f} m/s, across the board {st.median(a[4] for a in q):.1f}")
