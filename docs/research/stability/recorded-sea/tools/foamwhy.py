"""foamwhy.py <root/arm> [min speed] [from s]: one row a foam hit: the board's angle off straight in, the foam's push sideways (its water's speed across the board), how fast the layer grows, lean and roll at the hit, and how long the surfer lasts after it. Then, for each of them, how well it splits falls from the rest (area under the curve: 0.5 nothing, 1 perfect)."""
import json,sys,math,statistics as st
root=sys.argv[1]; vmin=float(sys.argv[2]) if len(sys.argv)>2 else 4.5; tmin=float(sys.argv[3]) if len(sys.argv)>3 else 2
H=json.load(open(f"lr/hits_{root.replace('/','_')}.json")); R={}
for s in {h['k'][0] for h in H}:
    for l in open(f'rs/runs/{root}/U/big_s{s}.jsonl'):
        d=json.loads(l)
        if d['kind'] in('km','summary'): R.setdefault((s,d['wave'],d['script']),{}).setdefault(d['kind'],[]).append(d)
rows=[]
for h in H:
    if h['v']<vmin or h['at']<tmin: continue
    K=R[tuple(h['k'])]['km']; i=h['i']; r=K[i]; s=1 if h['k'][2].endswith('L') else -1
    yaw=r['w'][20]; m=lambda g,a,b:st.mean(g(q) for q in K[max(0,i+a):i+b+1])
    wx,wz=r['ed'][3],r['ed'][4]; left=(math.cos(yaw),-math.sin(yaw))   # the board's +x side in the world (x, z), + = the surfer's left
    cross=-(wx*left[0]+wz*left[1])   # the foam's water across the board, + = it comes from the left
    last=None if h['fell'] is None else h['fell']-h['at']
    j=min(i+18,len(K)-1)
    rows.append(dict(k=h['k'],off=abs(yaw)*57.3,cross=s*cross,layer03=K[j]['ed'][5]*100,grow=(K[j]['ed'][5]-r['ed'][5])*100,lean=h['lean']*s,roll=h['roll']*s,leanrate=-s*r['x'][3]*57.3,v=h['v'],slip01=-s*m(lambda q:q['x'][5]*57.3,4,8),ground=math.hypot(r['w'][9],r['w'][11]),twist=-s*r['x'][6]*57.3,last=last))
die=lambda r:r['last'] is not None and r['last']<1.6
D=[r for r in rows if die(r)]; L=[r for r in rows if not die(r)]
print(root,len(rows),'hits,',len(D),'end within 1.6 s')
def auc(k):
    w=sum((a[k]>b[k])+.5*(a[k]==b[k]) for a in D for b in L); return w/(len(D)*len(L))
for k in('off','cross','layer03','grow','lean','roll','leanrate','v','slip01','ground','twist'):
    print(f"  {k:9s} falls {st.median(r[k] for r in D):7.2f}  rides on {st.median(r[k] for r in L):7.2f}  splits {auc(k):.2f}")
for r in sorted(rows,key=lambda r:-r['cross']): print('   ',r['k'][0],r['k'][1],r['k'][2][12:],' '.join(f"{k} {r[k]:.1f}" for k in('off','cross','layer03','lean','roll','v','slip01')),'| lasts',None if r['last'] is None else round(r['last'],2))
