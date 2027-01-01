# turns.py <folder of the runs> <run,run,…> <parts of the name to group by: 0 the Snap's form, 1 the press, 2 the sea> [-v]: a turn over the top as the BEACH sees it AND from above, each different ride once (the project's count, `both-views`), for the runs of `throws.ts`.
# 'Real' below: whole in both views from a nose 20 up or more at half the wave's height or more. 'Down by 2 s': fallen 2 s after the button or sooner.
# the highest nose the beach sees (>= .35 of its length showing) while the board still points along or up the wave from above; from there: level again on loaded feet (>= .35 body weights, >= 2 m/s), then the beach sees it 20 / 45 below while from above it is >= 10 below the line, the crest behind, body <= 80 from plumb, all before the fall
import json,sys,numpy as np,collections,warnings
warnings.simplefilter('ignore')
B=sys.argv[1].rstrip('/')+'/'; parts=[int(v) for v in sys.argv[3].split(',')] if len(sys.argv)>3 and sys.argv[3] else []; V='-v' in sys.argv
G=collections.OrderedDict(); seen=set(); same=none=0
for run in sys.argv[2].split(','):
    L=[json.loads(l) for l in open(B+run+'.jsonl') if l.strip()]; cols=next(d['columns'] for d in L if d.get('columns')); c={k:i for i,k in enumerate(cols)}; m=np.memmap(B+run+'.f32',dtype=np.float32,mode='r').reshape(-1,len(cols))
    for d in L:
        if d.get('kind')!='ride' or not d.get('count'): continue
        q=d['name'].split('|'); x=np.array(m[d['at']:d['at']+d['count']],float); g=lambda k:x[:,c[k]]; t=g('t'); s=g('stick'); sn=g('snap'); f=d.get('fell'); e=len(t) if f is None else min(len(t),int(np.searchsorted(t,f)))
        b=np.where(sn[:e]>.5)[0]
        if not len(b): none+=1; continue
        b=int(b[0]); a=[g(p) for p in ('qx','qy','qz','qw')]; nx=2*(a[0]*a[2]+a[3]*a[1]); ny=2*(a[1]*a[2]-a[3]*a[0]); nz=1-2*(a[0]**2+a[1]**2); se=np.degrees(np.arctan2(ny,-nx)); ab=np.unwrap(np.arctan2(-nz,-nx))*180/np.pi
        th=np.where(s[b:e]<-.1)[0]; th=b+int(th[0]) if len(th) else None; key=(run,b,round(float(x[b,c['x']]),3),th,round(float(ab[min(b+18,e-1)]),2))
        if key in seen: same+=1; continue
        seen.add(key); body=np.degrees(np.arctan2(g('hz')-g('z'),g('hy')-g('y'))); ld=g('load'); fa=g('face'); cr=g('ahead'); sp=np.sqrt(sum((g(p)-g(q2))**2 for p,q2 in (('vx','flowx'),('vy','flowy'),('vz','flowz')))); vis=np.hypot(nx,ny)
        lo=max(0,b-6); al=[i for i in range(lo,e) if vis[i]>=.35 and ab[i]>-30]; r=dict(name=d['name'],run=run,nose=None,k20=False,k45=False,lev=False,down=f is not None and f-d['pressed']<=2,told=d['told'])
        if al:
            top=al[int(np.argmax(se[al]))]; at=lambda v,i0:next((i for i in range(i0,e) if v(i)),None); r['nose']=float(se[top]); r['above']=float(ab[lo:e].max()); r['h']=float(fa[top]); r['sp']=float(sp[top])
            k0=at(lambda i:se[i]<=0,top); feet=k0 is not None and np.nanmin(ld[top:k0+1])>=.35 and np.nanmin(sp[top:k0+1])>=2; r['lev']=feet
            for w in (20,45):
                k=at(lambda i:se[i]<=-w and ab[i]<=-10,k0) if feet else None; ok=k is not None and np.nanmax(np.abs(body[top:k+1]))<=80 and np.nanmin(cr[top:k+1])>0 and np.nanmax(ld[max(k0,k-6):k+1])>=.05; r[f'k{w}']=ok
                if ok: r[f't{w}']=float(t[k]-t[top]); r[f'h{w}']=float(fa[k]); r['after']=float(t[e-1]-t[k]); r['load']=float(np.nanmin(ld[top:k+1])); r['ab']=float(ab[k])
        G.setdefault(tuple(q[i] if i<len(q) else '-' for i in parts),[]).append(r)
A=[r for v in G.values() for r in v]; md=lambda v:float(np.median(v)) if len(v) else float('nan'); up=lambda v,n,w:sum(1 for r in v if r['nose'] is not None and r['nose']>=n and r[f'k{w}'])
print(f"different rides with the button {len(A)} (twice the same {same}, no button before the fall {none}) | from a nose 20 up: level again on the feet {sum(1 for r in A if r['nose'] and r['nose']>=20 and r['lev'])}, 20 below {up(A,20,20)}, 45 below {up(A,20,45)} | from 30 up: 45 below {up(A,30,45)} | from any height 45 below {up(A,-99,45)}")
for k,v in sorted(G.items()): print('  ',' '.join(k).ljust(34),'|',len(v),'| down by 2 s',sum(r['down'] for r in v),'| a wall at the button',sum(1 for r in v if r['told']['wall']>=45),'| REAL',sum(1 for r in v if r['k45'] and r['nose']>=20 and r['h']>=.5),'| nose 20 up or more',sum(1 for r in v if r['nose'] and r['nose']>=20),'| level on the feet',sum(1 for r in v if r['nose'] and r['nose']>=20 and r['lev']),'| 20 below',up(v,20,20),'| 45 below',up(v,20,45),'| from 30 up',up(v,30,45))
W=[r for r in A if r['nose'] is not None and r['nose']>=20 and r['k45']]
if W: print(f"   whole in both views {len(W)}: nose {md([r['nose'] for r in W]):.0f}, at {md([r['h'] for r in W]):.2f} of the height, {md([r['sp'] for r in W]):.1f} m/s through the water; 45 below after {md([r['t45'] for r in W]):.2f} s at {md([r['h45'] for r in W]):.2f}; up after it {md([r['after'] for r in W]):.2f} s | by run",collections.Counter(r['run'] for r in W),'| low turns',len({(r['run'],'|'.join(r['name'].split('|')[:4])) for r in W}))
if V:
    for r in sorted(W,key=lambda r:-r['nose'])[:16]: print('   ',r['run'],r['name'],f"nose {r['nose']:.0f} at {r['h']:.2f}, {r['sp']:.1f} m/s | 45 below {r['t45']:.2f} s later at {r['h45']:.2f} (above {r['ab']:.0f}) | least load {r['load']:.2f} | up {r['after']:.2f} s after it")
