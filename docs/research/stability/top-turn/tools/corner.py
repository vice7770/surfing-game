# corner.py TAG [each] [start]: surfers set down at the reef's corner (planscorner.py), in the clips' own columns (docs/research/every-video, "The turn at the top").
# The nose as the beach sees it, from the throw to 1.5 s after it or the fall; `strict`: the nose from above 10 up or more after the throw, then 20 / 45 below on loaded feet (round.py). `start`: what the set-down does to the surfer in its first 0.3 s.
import sys; a=list(sys.argv); sys.path.insert(0,sys.path[0]); from round import *
CLIPS=dict(level='0.18/0.27/0.40',thirty='0.08/0.20/0.44',below='0.27/0.40/0.65',rise='1.9/3.0/3.7',legs='0/0.14/0.25')
def frame(r):
    x,y,z,w=(r.c(k) for k in('qx','qy','qz','qw')); nose=np.stack([2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y)],1); up=np.stack([2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x)],1); hor=np.maximum(np.hypot(nose[:,0],nose[:,2]),1e-6)
    r.pitch=np.degrees(np.arctan2(nose[:,1],hor)); r.along=np.degrees(np.arctan((r.c('slopeX')*nose[:,0]+r.c('slopeZ')*nose[:,2])/hor)); r.wall=np.degrees(np.arctan(np.hypot(r.c('slopeX'),r.c('slopeZ'))))
    v=np.stack([r.c('v'+k) for k in 'xyz'],1); rel=v-np.stack([r.c('flow'+k) for k in 'xyz'],1); r.flow=np.degrees(np.arctan2(-(rel*up).sum(1),(rel*nose).sum(1))); r.v3=np.linalg.norm(v,axis=1)
def down(t,y,k,e,lim):
    for i in range(k,e):
        if y[i]<=lim: return float(t[i]-t[k])
    return None
def corner(r):
    frame(r); n=len(r.t) if r.fell is None else int(np.searchsorted(r.t,r.fell-1e-3)); j=np.nonzero(r.c('stick')[:n]<-.3)[0]; t=r.t-r.t[0]; d=dict(fell=r.fell,cause=r.cause,n=n)
    if not len(j) or n<8: return d
    o=int(j[0]); e=min(n,o+90); s=np.where(np.isfinite(r.seen),r.seen,-999)[:n]; k=o+int(np.argmax(s[o:e])) if e>o else o; d.update(over=float(t[o]),alive=float((r.fell if r.fell is not None else 99)-r.t[o]))
    top=float(s[k]); came=k<e-2 and s[k:e].min()<=top-3 and top>=20
    hy=np.convolve(r.c('hy')[:n],np.ones(5)/5,'same'); vy=np.gradient(hy,1/60); ext=r.c('ext')[:n]; b=min(n,k+12); L=int(np.argmax(ext[:b])); c=comes(r,10,99) or {}
    d.update(top=top,came=came,topt=float(t[k]-t[o]),share=float(r.c('face')[k]),above=float(r.round[k]),rise=float(vy[2:max(3,min(n-2,k+18))].max()),longest=float(t[k]-t[L]),wallAt=float(r.wall[:e].max()),wallTop=float(r.wall[k]),flow=float(r.flow[:e].max()),tail=float(r.c('tailUnder')[:e].max()*100),pitch=float(r.pitch[:e].max()),load=float(r.c('load')[2:e].max()),
        v0=float(r.v3[0]),vo=float(r.v3[o]),vk=float(r.v3[k]),light=float((r.c('load')[k:min(n,k+24)]<.1).mean()),gain=float(hy[k]-hy[:k+1].min()) if k>2 else None,c20=c.get('c20'),c45=c.get('c45'),stay=c.get('stay20'))
    if came:
        d['level']=down(r.t,s,k,n,0); d['below']=down(r.t,s,k,n,-45)
        a30=next((i for i in range(k,n) if s[i]<=30),None) if top>=30 else None; b30=next((i for i in range(k,n) if s[i]<=-30),None); d['thirty']=float(t[b30]-t[a30]) if a30 is not None and b30 is not None else None
    return d
def three(L,k,n=2):
    v=sorted(d[k] for d in L if d.get(k) is not None and np.isfinite(d[k]))
    return f"{v[len(v)//10]:.{n}f}/{S.median(v):.{n}f}/{v[-1-len(v)//10]:.{n}f} ({len(v)})" if v else '-'
def line(name,A):
    L=[d for d in A if d.get('over') is not None and d.get('top') is not None]; C=[d for d in L if d['came']]
    print(f"{name}: {len(A)} rides, thrown {len(L)}, nose came to a highest 20 or more {len(C)}, level again {sum(d.get('level') is not None for d in C)}, 45 below {sum(d.get('below') is not None for d in C)} | strict 20/45 {sum(d.get('c20') is not None for d in L)}/{sum(d.get('c45') is not None for d in L)} | down within 1 s of the throw {sum(d['alive']<1 for d in L)}, 2 s {sum(d['alive']<2 for d in L)}")
    print(f"   low / middle / high (rides): nose highest, seen {three(L,'top',0)}, above {three(L,'above',0)}, at share of the wall {three(L,'share')}, after the throw {three(L,'topt')} s, wall under the board then {three(L,'wallTop',0)}, steepest met {three(L,'wallAt',0)} deg")
    print(f"   highest to level {three(C,'level')} [clips {CLIPS['level']}], 30 up to 30 below {three(C,'thirty')} [{CLIPS['thirty']}], highest to 45 below {three(C,'below')} [{CLIPS['below']}]")
    print(f"   hips' quickest rise {three(L,'rise',1)} m/s [{CLIPS['rise']}], longest legs before the highest nose {three(L,'longest')} s [{CLIPS['legs']}], hips' gain to it {three(L,'gain')} m")
    print(f"   flow against the board at most {three(L,'flow',0)} deg, tail under {three(L,'tail',0)} cm, load at most {three(L,'load')}, feet empty in the 0.4 s after the highest {three(L,'light')} | m/s start {three(L,'v0',1)}, throw {three(L,'vo',1)}, highest {three(L,'vk',1)}")
if __name__=='__main__':
    R=list(runs(a[1],None)); G=defaultdict(list)
    for r in R:
        w=r.name.split(' '); d=corner(r); G[r.sea,r.wave,r.arm,w[-1]].append((r,d)); G['all','',r.arm,w[-1]].append((r,d))
    if 'start' in a:
        for r in R:
            frame(r); o=[]
            for x in (0,2,4,6,9,12,18,24,30):
                if x<len(r.t): o.append(f"{x/60:.2f}: load {r.c('load')[x]:.2f} legs {r.c('ext')[x]:.2f} lean {r.c('bank')[x]:.0f} nose {r.pitch[x]:.0f}/{r.along[x]:.0f} flow {r.flow[x]:.0f} v {r.c('through')[x]:.1f} crest {r.c('ahead')[x]:.1f} seen {r.seen[x]:.0f} above {r.round[x]:.0f}")
            print(r.sea,r.wave,r.name,'fell',r.fell,r.cause,r.test); [print('    ',q) for q in o]
    else:
        for g in sorted(G,key=str): line(' '.join(map(str,g)),[d for _,d in G[g]])
        if 'each' in a:
            for r in R:
                d=corner(r); print(r.sea,r.wave,r.arm,r.name,{k:(round(v,2) if isinstance(v,float) else v) for k,v in d.items()})
