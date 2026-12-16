# held.py <rows>... : on the arms of the start and far peaks: the face ahead of the white (5, 10, 20, 40 m), unbroken crests by depth, and health
import json,sys,statistics as st
ARMS=[('start -x',-112,-1,86),('start +x',-112,1,54),('far -x',121,-1,44),('far +x',121,1,78)]
OFFS=(5,10,20,40)
def med(v): return st.median(v) if v else float('nan')
def pct(v,p):
    s=sorted(v); return s[min(len(s)-1,int(p*len(s)))] if s else float('nan')
def read(f,arms=None):
    faces=[]; cfg=None
    for l in open(f):
        if l.startswith('{"kind":"config"'): cfg=json.loads(l)
        elif l.startswith('{"kind":"faces"'): faces.append(json.loads(l))
    ahead={o:[] for o in OFFS}; unb=[]; late=[]; edges=[]
    for r in faces:
        xs=r['xs']; ix={x:i for i,x in enumerate(xs)}
        for name,tip,d,length in ARMS:
            if arms and name not in arms: continue
            us=[u for u in range(1,length+1,2) if (tip+d*u) in ix or (tip+d*u+1) in ix or (tip+d*u-1) in ix]
            def col(u):
                x=tip+d*u
                for dx in (0,1,-1):
                    if x+dx in ix: return r['cols'][ix[x+dx]]
                return []
            first=col(us[0]) if us else []
            for c0 in first:
                if c0[1]<0.6: continue
                line={us[0]:c0}; z=c0[0]
                for u in us[1:]:
                    cand=col(u)
                    if not cand: break
                    b=min(cand,key=lambda k:abs(k[0]-z))
                    if abs(b[0]-z)>4: break
                    line[u]=b; z=b[0]
                wh=[u for u in line if line[u][4]==1]
                edge=max(wh) if wh else None
                if edge is not None and edge<length-5:
                    edges.append((r['t'],name,edge,line[edge][0]))
                    for o in OFFS:
                        u=min(line,key=lambda q:abs(q-(edge+o)))
                        if abs(u-(edge+o))<=1 and line[u][4]==0: ahead[o].append((line[u][2],line[u][1]/max(0.2,line[u][3]),line[u][1],line[u][3]))
                for u,c in line.items():
                    if c[4]==0 and u>=8 and (edge is None or u>edge): unb.append((c[3],c[2],c[1]/max(0.2,c[3]),c[1],c[5],u))
    return cfg,faces,ahead,unb,edges
if __name__=='__main__':
    for f in sys.argv[1:]:
        cfg,faces,ahead,unb,edges=read(f)
        print(f.split('/')[-1],cfg.get('design'),'frames',len(faces))
        vol=[r['vol'] for r in faces]; fast=[r['fast'] for r in faces]; bad=sum(r['bad'] for r in faces)
        if vol: print('   health: volume first %d last %d min %d max %d (range %.2f %% of mean); fastest water %.2f m/s (median %.2f); non-finite cells %d'%(vol[0],vol[-1],min(vol),max(vol),100*(max(vol)-min(vol))/st.mean(vol),max(fast),med(fast),bad))
        for o in OFFS:
            v=ahead[o]
            if v: print('   %2d m ahead of the white: n %4d | face typical %4.1f, one in ten over %4.1f, steepest %4.1f deg | height over depth typical %.2f, one in ten over %.2f, most %.2f | height %.2f m in %.2f m'%(o,len(v),med([a[0] for a in v]),pct([a[0] for a in v],0.9),max(a[0] for a in v),med([a[1] for a in v]),pct([a[1] for a in v],0.9),max(a[1] for a in v),med([a[2] for a in v]),med([a[3] for a in v])))
        print('   unbroken crests on the arms, by still depth:')
        for lo in (2.6,2.3,2.0,1.8,1.6,1.4,1.2,1.0,0.8,0.6):
            v=[a for a in unb if lo<=a[0]<lo+ (0.3 if lo>=2.0 else 0.2)]
            if len(v)>=5: print('     %.1f m: n %4d | face typical %4.1f, one in ten over %4.1f, steepest %4.1f | height over depth %.2f (most %.2f) | height %.2f m | breaking weakly (strength > 0, not white) %2.0f %%'%(lo,len(v),med([a[1] for a in v]),pct([a[1] for a in v],0.9),max(a[1] for a in v),med([a[2] for a in v]),max(a[2] for a in v),med([a[3] for a in v]),100*sum(a[4] for a in v)/len(v)))
