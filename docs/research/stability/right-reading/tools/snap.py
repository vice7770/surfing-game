# snap.py <run,run,...> [-v]: the Snap's hands per arm, by the rule of q/both-views.py (a turn as the beach sees it AND from above), high (nose 45 up or more at 0.6 of the height or more) apart from low; beside it the turn from above alone (nose 10 up or more after the throw, then 45 below the line, the feet carrying .35 on average)
import os,json,sys,numpy as np,collections,warnings
warnings.simplefilter('ignore'); seen=set(); same=collections.Counter(); B=os.environ['RUNS']+'/'; V='-v' in sys.argv; A=collections.OrderedDict()
for run in sys.argv[1].split(','):
    L=[json.loads(l) for l in open(B+run+'.jsonl') if l.strip()]; assert any(d.get('kind')=='done' for d in L),run; cols=next(d['columns'] for d in L if d.get('columns')); c={k:i for i,k in enumerate(cols)}; m=np.memmap(B+run+'.f32',dtype=np.float32,mode='r').reshape(-1,len(cols))
    for d in L:
        if d.get('kind')!='ride' or not d.get('count') or d['name'].startswith('trunk'): continue
        x=np.array(m[d['at']:d['at']+d['count']],float); g=lambda k:x[:,c[k]]; t=g('t'); s=g('stick'); sn=g('snap'); f=d.get('fell'); e=len(t) if f is None else min(len(t),int(np.searchsorted(t,f)))
        r=dict(run=run,wave=d['wave'],name=d['name'],arm=d['arm'],fell=f,press=False,throw=False,nose=None,k20=False,k45=False,lev=False,a20=False,a45=False); A.setdefault(d['arm'],[]).append(r)
        b=np.where(sn[:e]>.5)[0]
        if not len(b): continue
        b=int(b[0]); r['press']=True; key=(run,d['arm'],x[:e,:18].tobytes())
        if key in seen: same[d['arm']]+=1; A[d['arm']].pop(); continue
        seen.add(key); a=[g(p) for p in('qx','qy','qz','qw')]; nx=2*(a[0]*a[2]+a[3]*a[1]); ny=2*(a[1]*a[2]-a[3]*a[0]); nz=1-2*(a[0]**2+a[1]**2); se=np.degrees(np.arctan2(ny,-nx)); ab=np.unwrap(np.arctan2(-nz,-nx))*180/np.pi
        th=np.where(s[b:e]<-.1)[0]
        body=np.degrees(np.arctan2(g('hz')-g('z'),g('hy')-g('y'))); ld=g('load'); fa=g('face'); cr=g('ahead'); sp=np.sqrt(sum((g(p)-g(q2))**2 for p,q2 in(('vx','flowx'),('vy','flowy'),('vz','flowz')))); vis=np.hypot(nx,ny); at=lambda v,i0:next((i for i in range(i0,e) if v(i)),None)
        if len(th):
            h=b+int(th[0]); r['throw']=True; r['down1']=f is not None and f-t[h]<=1; r['down2']=f is not None and f-t[h]<=2; j=h+int(np.argmax(ab[h:e]))
            if ab[j]>=10:
                for w in(20,45):
                    k=at(lambda i:ab[i]<=-w,j); r[f'a{w}']=k is not None and np.nanmean(ld[j:k+1])>=.35
                    if r[f'a{w}']: r[f'ta{w}']=float(t[k]-t[j])
        al=[i for i in range(max(0,b-6),e) if vis[i]>=.35 and ab[i]>-30]
        if al:
            top=al[int(np.argmax(se[al]))]; r['nose']=float(se[top]); r['h']=float(fa[top]); r['sp']=float(sp[top]); k0=at(lambda i:se[i]<=0,top); feet=k0 is not None and np.nanmin(ld[top:k0+1])>=.35 and np.nanmin(sp[top:k0+1])>=2; r['lev']=bool(feet)
            for w in(20,45):
                k=at(lambda i:se[i]<=-w and ab[i]<=-10,k0) if feet else None; r[f'k{w}']=bool(k is not None and np.nanmax(np.abs(body[top:k+1]))<=80 and np.nanmin(cr[top:k+1])>0 and np.nanmax(ld[max(k0,k-6):k+1])>=.05)
md=lambda v:float(np.median(v)) if len(v) else float('nan')
def row(label,v):
    T=[r for r in v if r['throw']]; P=[r for r in v if r['nose'] is not None]; up=[r for r in P if r['nose']>=20]; hi=[r for r in up if r['nose']>=45 and r['h']>=.6]; lo=[r for r in up if r not in hi]; q=lambda s,k:sum(bool(r[k]) for r in s)
    print(f"  {label:22s} hands {len(v):3d} pressed {sum(r['press'] for r in v):3d} thrown {len(T):3d} | from above to 20/45 below {q(T,'a20'):2d}/{q(T,'a45'):2d} in {md([r['ta45'] for r in T if r['a45']]):.2f} s | both views, nose 20 up or more {len(up):3d}: LOW {len(lo):3d}, level on the feet {q(lo,'lev'):2d}, 20/45 below {q(lo,'k20')}/{q(lo,'k45')}; HIGH {len(hi):2d}, level {q(hi,'lev')}, 20/45 below {q(hi,'k20')}/{q(hi,'k45')} | down within 1/2 s of the throw {sum(r.get('down1',False) for r in T)}/{sum(r.get('down2',False) for r in T)}")
for a,v in A.items():
    row(a,v)
    for w in sorted({(r['run'],r['wave']) for r in v}): row(f"   {w[0].split('-')[1].split('_')[0]} wave {w[1]}",[r for r in v if (r['run'],r['wave'])==w])
K=lambda r:(r['run'],r['wave'],r['name']); base={K(r):r for r in A['today']}
print('  the same ride written twice, left out:',dict(same))
for a,v in A.items():
    if a=='today': continue
    for k,l in(('a45','from above to 45 below'),('k20','both views to 20 below'),('k45','both views to 45 below')):
        w=[K(r) for r in v if K(r) in base and r[k] and not base[K(r)][k]]; o=[K(r) for r in v if K(r) in base and not r[k] and base[K(r)][k]]; print(f'  {a} against today, {l}: won {len(w)}, lost {len(o)}'); 
        if V: print('     won',w,'lost',o)
    f=lambda r:8.0 if r['fell'] is None else min(8,r['fell']); D=[f(r)-f(base[K(r)]) for r in v if K(r) in base]; print(f'  {a} against today, falls over .25 s later {sum(x>.25 for x in D)}, sooner {sum(x<-.25 for x in D)} of {len(D)}; mean {np.mean(D):+.2f} s')
