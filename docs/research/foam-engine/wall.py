"""The tables of WALL.md from what `wall.ts` wrote: `python wall.py big4.bin,big7.bin 1.9 3.2 1.7`: the files, the least and most height of the wave at the end, m, and how long the steep face is, in heights.
Each line: the tenth, the middle and the tenth; the shares marked `limit`, `air` and `over` are of the moments. `aloft`: the front fed by what the wave loses beyond its lip while the lip falls;
`landed`: fed by all of it; `nogrow`: the foam it would settle at, at once; `adv`: the advisor's smaller limit near the end. `m`, `H`: metres and heights behind the end; `land`: metres behind the first landed place."""
import sys,numpy as np
np.set_printoptions(suppress=True,linewidth=220,precision=2)
LEN=3.3;W=.45;CAP=.35;BETA=.3;G=9.81
def load(f):
    r=np.fromfile(f,dtype=np.float32).reshape(-1,60).astype(float)
    new=np.r_[True,(np.diff(r[:,0])!=0)|(np.diff(r[:,1])!=0)|(np.diff(r[:,3])!=0)|(np.diff(r[:,4])!=0)]
    st=np.flatnonzero(new); en=np.r_[st[1:],len(r)]
    ends=[dict(a=a,b=b,t=r[a,0],way=r[a,1],long=r[a,2],x=r[a,3],z=r[a,4],gap=r[a,5],past=r[a,6:9]) for a,b in zip(st,en)]
    # follow each end
    live=[];tracks=[];cur=None
    for e in ends:
        if cur!=e['t']:
            live=[T for T in tracks[-4000:] if e['t']-T[-1]['t']<.25] if tracks else []; cur=e['t']; used=set()
        best=None;off=2.
        for T in live:
            p=T[-1]
            if id(T) in used or p['way']!=e['way'] or p['t']==e['t']: continue
            d=abs(e['x']-p['x'])*.7+abs(e['z']-p['z']-.6*0)
            if d<off: off=d;best=T
        if best is None: tracks.append([e])
        else: best.append(e); used.add(id(best))
    out=[]
    for n,T in enumerate(tracks):
        if len(T)<10: continue
        t=np.array([e['t'] for e in T]);x=np.array([e['x'] for e in T]);z=np.array([e['z'] for e in T])
        for i,e in enumerate(T):
            m=abs(t-t[i])<=.75
            if m.sum()<8: continue
            e['v']=np.polyfit(t[m],x[m],1)[0]*e['way']; e['vz']=np.polyfit(t[m],z[m],1)[0]; e['track']=n; out.append(e)
    return r,out
s=np.arange(-2,12.6,.5)
def face(p):
    # crest within 2 m of the row's own, trough: lowest before the water rises 5 cm again
    i=np.argmax(p[:9]); low=i
    for j in range(i+1,len(p)):
        if p[j]<p[low]: low=j
        elif p[j]>p[low]+.05: break
    H=p[i]-p[low]
    if H<.3: return None
    q=(p[i]-p[i:low+1])/H; q=np.maximum.accumulate(q); d=s[i:low+1]-s[i]
    at=lambda u: np.interp(u,q,d)
    return s[i],H,at,lambda L: float(np.interp(L+0.-0*s[i],d,q)),at(.95),np.degrees(np.arctan(.5*H/max(.05,at(.75)-at(.25)))),np.degrees(np.arctan(.33*H/max(.05,at(1)-at(.67))))
lo,hi=float(sys.argv[2]),float(sys.argv[3]); FACE=float(sys.argv[4]) if len(sys.argv)>4 else 1.7
def steep(L,H): # thirds of the height: 90, 62 degrees, the rest makes up FACE heights of length
    a=[.33,.374,FACE-.704]; return float(np.interp(L/H,np.r_[0,np.cumsum(a)],[0,.33,.67,1]))
ramp=lambda d,H: np.interp(d/H,[0,1.4,max(1.5,12/H)],[.05,.2,.35])
N=['F','L','share','thick','limit','air','sec','landed s','aloft F','aloft share','full now share','limit share','steep now','steep aloft','steep landed-at-once','steep limit','A/H2 now','A/H2 aloft','A/H2 landed','over adv limit now','over adv aloft','steep advisor','ours advisor','thick aloft','P kW','steep advcap aloft','all F','steep nogrow','ours nogrow','H']
def run(files,mode):
    rows=[];ids=set();v=[];hs=[];fl=[];sl=[]
    for f in files:
        r,E=load(f)
        for e in E:
            F0=face(r[e['a'],30:60])
            if e['long']<8 or e['gap']<8 or not(.5<e['v']<15) or F0 is None or not(lo<=F0[1]<hi) or e['past'][0]<.6*F0[1]: continue
            R=r[e['a']:e['b']]; ids.add((f,e['track'])); v.append(e['v']); hs.append(F0[1]); H0=F0[1]; sl.append(F0[5]); fl.append(F0[4]/H0)
            per=[]
            for q in R:
                g=face(q[30:60])
                if g is None: per.append(None); continue
                H=g[1];h=q[14];F=q[12];L=lambda F: LEN*np.sqrt(max(F,0)); sh=lambda F: g[3](L(F)) if F>1e-3 else 0
                lim=CAP*h*h/W; c=np.sqrt(max(1,q[21]**2,G*q[15])); Pf=min(lim,q[17]/(1025*G*c*BETA)/W); adv=ramp(q[9],H)*H*H/W; aH=W/H/H
                per.append([F,L(F),sh(F),F/L(F)*np.cos(np.radians(g[5])) if F>1e-3 else 0,F>.98*lim,q[19]<0,q[20],q[19],q[27],sh(q[27]),sh(q[13]),sh(lim),steep(L(F),H),steep(L(q[27]),H),steep(L(q[13]),H),steep(L(lim),H),F*aH,q[27]*aH,q[13]*aH,F>adv,q[27]>adv,steep(L(adv),H),sh(adv),q[27]/L(q[27])*np.cos(np.radians(g[5])) if q[27]>1e-3 else 0,q[17]/1e3,steep(L(min(q[27],adv)),H),q[13],steep(L(Pf),H),sh(Pf),H])
            d=R[:,9]; off=0
            if mode=='land':
                ok=np.flatnonzero(R[:,19]>=0)
                if len(ok)==0: continue
                off=d[ok[0]]
            for b in (np.arange(0,8.1,1) if mode!='H' else np.array([0,.35,.7,1.05,1.4,2,3,4])):
                w=b*(H0 if mode=='H' else 1)+off; k=np.searchsorted(d,w-1e-6)
                if k>=len(d): continue
                j=max(k-1,0); t=0 if k==j or d[k]==d[j] else min(1,max(0,(w-d[j])/(d[k]-d[j])))
                if per[k] is None or per[j] is None: continue
                rows.append([b,*(np.array(per[j],float)*(1-t)+np.array(per[k],float)*t)])
    A=np.array(rows); print(f'\n## {mode} {lo}-{hi} m face {FACE}: ends {len(ids)}, moments {len(v)}; speed',np.percentile(v,[10,50,90]).round(1),'H',np.percentile(hs,[10,50,90]).round(2),'slope',np.percentile(sl,[10,50,90]).round(0),'face long / H',np.percentile(fl,[10,50,90]).round(1))
    ks=np.unique(A[:,0]); print('%22s'%'behind',*['%15.2f'%b for b in ks]); print('%22s'%'n',*['%15d'%(A[:,0]==b).sum() for b in ks])
    for i,nm in enumerate(N):
        mean=nm in('limit','air') or nm.startswith('over')
        print('%22s'%nm,*[('%15.2f'%A[A[:,0]==b,i+1].mean()) if mean else '%4.2f/%4.2f/%4.2f '%tuple(np.percentile(A[A[:,0]==b,i+1],[10,50,90])) for b in ks])
for m in ['m','H','land']: run(sys.argv[1].split(','),m)
