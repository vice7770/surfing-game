# read.py <rows.jsonl> [...] : the lines L1-L5 on each peak of a sw1 probe run. --json appends one summary row per peak to summary.jsonl
import json,sys,math,statistics as st
PEAKS={'start':dict(tip=-112,lo=-167,hi=-72,brief=(-195,-75)),'startbowl':dict(tip=-112,lo=-167,hi=-57,brief=(-195,-75)),'middle':dict(tip=41,lo=18,hi=76,brief=(18,76)),'far':dict(tip=121,lo=76,hi=166,brief=(76,178))}
ZIN=-50          # the crest's distance from the waterline where L1 stops
def med(v): return st.median(v) if v else float('nan')
def pct(v,p):
    s=sorted(v); return s[min(len(s)-1,int(p*len(s)))] if s else float('nan')
def load(f):
    cfg=None; lines=[]; ons=[]; step=None
    for l in open(f):
        r=json.loads(l)
        k=r['kind']
        if k=='config': cfg=r
        elif k=='line': lines.append(r)
        elif k=='onset': ons.append(r)
        elif k=='step': step=r
    return cfg,lines,ons,step
def follow(xs,row,i0,c,step=6.0):
    line={i0:c}
    for d in (1,-1):
        i=i0; z=c[0]; s=0.0
        while 0<=i+d<len(xs):
            cand=row['cols'][i+d]
            if not cand: break
            b=min(cand,key=lambda k:abs(k[0]-(z+s)))
            if abs(b[0]-(z+s))>step: break
            s=0.6*s+0.4*(b[0]-z); z=b[0]; i+=d; line[i]=b
    return line
def fit(p):
    n=len(p); mx=sum(a for a,_ in p)/n; mz=sum(b for _,b in p)/n
    sxx=sum((a-mx)**2 for a,_ in p); s=sum((a-mx)*(b-mz) for a,b in p)/sxx
    return s,mz-s*mx
def theil(p):
    sl=[(b2-b1)/(a2-a1) for i,(a1,b1) in enumerate(p) for (a2,b2) in p[i+1:] if a2!=a1]
    return med(sl)
def analyse(f,peakname,P,verbose=True):
    cfg,rows,ons,step=load(f); xs=cfg['xs']; nx=cfg['nx']; x0g=cfg['x0']
    col=lambda x:int(round(x-x0g))
    i0=min(range(len(xs)),key=lambda i:abs(xs[i]-P['tip']))
    span=[i for i,x in enumerate(xs) if P['lo']<=x<=P['hi']]
    bspan=[i for i,x in enumerate(xs) if P['brief'][0]<=x<=P['brief'][1]]
    # 1. crest tracks through the peak's column
    waves=[]   # each: list of (t,line)
    for r in rows:
        for c in r['cols'][i0]:
            L=follow(xs,r,i0,c)
            best=None
            for w in waves:
                t1,L1=w[-1]; dt=r['t']-t1
                if not 0<dt<=1.6: continue
                v=(c[0]-L1[i0][0])/dt
                if 1.0<v<10 and (best is None or abs(v-5.5)<best[0]): best=(abs(v-5.5),w)
            if best: best[1].append((r['t'],L))
            else: waves.append([(r['t'],L)])
    # whole waves only: tracks first seen seaward of 150 m (a wave already inshore when the reading starts has lost its first breaks)
    waves=[w for w in waves if len(w)>=6 and w[0][1][i0][0]<=-150]
    white=lambda r,i:r['white'][col(xs[i])]
    out=[]
    for w in waves:
        # frames where the crest is at the peak between -200 and ZIN
        hmax=max(L[i0][1] for t,L in w)
        if hmax<0.6: continue
        # first foam: first frame with a white column on this crest within the span
        rec=dict(t0=w[0][0],hmax=hmax,frames=[])
        foam=None
        rowat={r['t']:r for r in rows}
        for t,L in w:
            r=rowat[t]
            wh=[i for i in span if i in L and r['white'][col(xs[i])] is not None and -3<=r['white'][col(xs[i])]-L[i][0]<=9]
            dr=[i for i in span if i in L and r.get('drawn') and r['drawn'][col(xs[i])] is not None and -3<=r['drawn'][col(xs[i])]-L[i][0]<=9]
            if foam is None and wh: foam=t
            zc=L[i0][0]
            pts=[(xs[i],L[i][0]) for i in span if i in L]
            cover=len(pts)/len(span)
            fr=dict(t=t,z=zc,cover=cover,white=len(wh)*5,drawn=len(dr)*5,foamed=foam is not None)
            if cover>=0.8 and len(pts)>=5:
                s,b=fit(pts); fr['tilt']=math.degrees(math.atan(s)); fr['off']=max(abs(z-(s*x+b)) for x,z in pts)
                fr['range']=max(z for _,z in pts)-min(z for _,z in pts)
                loc=[abs(math.degrees(math.atan2(L[i+3][0]-L[i][0],15.0))) for i in span if i in L and i+3 in L and i+3 in span]
                fr['loc']=max(loc) if loc else 0
                n3=len(pts)//3
                if n3>=3:
                    a,_=fit(pts[:n3]); c_,_=fit(pts[-n3:]); fr['thirds']=(math.degrees(math.atan(a)),math.degrees(math.atan(c_)))
            bp=[(xs[i],L[i][0]) for i in bspan if i in L]
            if len(bp)>=0.8*len(bspan):
                zb=[z for _,z in bp]; lo=min(bp,key=lambda q:q[0])
                fr['lead']=lo[1]-min(zb) if peakname!='far' else max(bp,key=lambda q:q[0])[1]-min(zb)
            fr['h0']=L[i0][1]
            for name,off in (('hm40',-40),('hp40',40)):
                j=min(range(len(xs)),key=lambda i:abs(xs[i]-(P['tip']+off)))
                if j in L: fr[name]=L[j][1]
            rec['frames'].append(fr)
        rec['foam']=foam
        out.append((w,rec))
    # 2. onsets on this peak: fresh breaks seaward of the shore break
    region=[o for o in ons if P['lo']-12<=o['x']<=max(P['hi'],P['tip']+55)+12 and o['d']>=0.9 and o['z']<-28]
    # match to waves by the crest's place at the onset's column
    byw={}
    for o in region:
        best=None
        for k,(w,rec) in enumerate(out):
            fr=min(w,key=lambda q:abs(q[0]-o['t']))
            if abs(fr[0]-o['t'])>0.6: continue
            L=fr[1]; i=min(L,key=lambda i:abs(xs[i]-o['x']))
            if abs(xs[i]-o['x'])>12: continue
            d=abs(L[i][0]-o['zTop'])
            if d<=9 and (best is None or d<best[0]): best=(d,k)
        if best: byw.setdefault(best[1],[]).append(o)
    res=[]
    for k,(w,rec) in enumerate(out):
        ev=sorted(byw.get(k,[]),key=lambda o:o['t'])
        fr_in=[f for f in rec['frames'] if rec['foam'] is not None and f['t']>=rec['foam'] and f['z']<=ZIN and 'off' in f]
        d=dict(t0=rec['t0'],hmax=rec['hmax'],foamZ=None,n=len(ev))
        d['ev']=[(o['t'],o['x']) for o in ev]   # this wave's breaking columns, for joined.py
        if rec['foam'] is not None:
            f0=[f for f in rec['frames'] if f['t']==rec['foam']][0]; d['foamZ']=f0['z']
        if fr_in:
            d['off']=max(f['off'] for f in fr_in); d['tilt']=max((abs(f['tilt']) for f in fr_in)); d['tiltMed']=med([f['tilt'] for f in fr_in]); d['loc']=max(f['loc'] for f in fr_in)
            d['offMed']=med([f['off'] for f in fr_in]); d['locMed']=med([f['loc'] for f in fr_in])
            th=[f['thirds'] for f in fr_in if 'thirds' in f]
            d['two']=any(a*b<0 and abs(a)>5 and abs(b)>5 for a,b in th)
        for zlo,zhi,name in ((-135,-105,'120'),(-105,-80,'90'),(-80,-60,'70'),(-60,-40,'50')):
            v=[f for f in rec['frames'] if zlo<=f['z']<zhi and 'lead' in f]
            if v: d['lead'+name]=med([f['lead'] for f in v])
            v=[f for f in rec['frames'] if zlo<=f['z']<zhi and 'off' in f]
            if v: d['off'+name]=med([f['off'] for f in v]); d['tilt'+name]=med([f['tilt'] for f in v]); d['loc'+name]=med([f['loc'] for f in v])
        if ev:
            first=ev[0]; d['x0']=first['x']; d['z0']=first['z']; d['d0']=first['d']; d['tb']=first['t']
            pk=[o for o in ev if abs(o['x']-P['tip'])<=6]
            if pk: d['Hpeak']=med([o['H'] for o in pk]); d['xiPeak']=med([o['xi'] for o in pk]); d['facePeak']=med([o['face'] for o in pk]); d['dPeak']=med([o['d'] for o in pk]); d['zPeak']=med([o['z'] for o in pk])
            for side,name in ((-1,'m'),(1,'p')):
                a=[o for o in ev if 34<=side*(o['x']-P['tip'])<=46]
                if a: d['H40'+name]=med([o['H'] for o in a]); d['xi40'+name]=med([o['xi'] for o in a]); d['face40'+name]=med([o['face'] for o in a]); d['z40'+name]=med([o['z'] for o in a])
                arm=[(o['t']-first['t'],side*(o['x']-first['x'])) for o in ev if side*(o['x']-first['x'])>=6 and side*(o['x']-P['tip'])<= (P['tip']-P['lo'] if side<0 else max(P['hi']-P['tip'],55))]
                # one onset per column: the first
                seen={}
                for t,u in arm:
                    if u not in seen or t<seen[u]: seen[u]=t
                pts=sorted((t,u) for u,t in seen.items())
                if len(pts)>=12:
                    reach=max(u for _,u in pts); d['reach'+name]=reach
                    sp=theil(pts)
                    if sp==sp and sp>0: d['speed'+name]=sp
                    # time to run from 10 m to 40 m
                    t10=min((t for t,u in pts if u>=10),default=None); t40=min((t for t,u in pts if u>=40),default=None)
                    if t10 is not None and t40 is not None and t40>t10: d['run'+name]=30/(t40-t10)
            # the widest white within one second
            ts=sorted(set((o['t'],o['x']) for o in ev)); best=0
            for i,(t,_) in enumerate(ts):
                xsn=set(x for tt,x in ts if t<=tt<t+1.0); best=max(best,len(xsn))
            d['wide1s']=best
            d['xi']=med([o['xi'] for o in ev]); d['face']=med([o['face'] for o in ev]); d['faceMax']=max(o['face'] for o in ev)
            d['fresh']=sum(1 for o in ev if o['age']<0.3)/len(ev)
        # white and drawn length while the crest is between foam and ZIN
        v=[f for f in rec['frames'] if f['foamed'] and f['z']<=ZIN]
        if v: d['whiteMax']=max(f['white'] for f in v); d['drawnMax']=max(f['drawn'] for f in v); d['drawnShare']=med([f['drawn']/f['white'] for f in v if f['white']>0]) if any(f['white']>0 for f in v) else float('nan')
        res.append(d)
    return cfg,res,step
def summary(f,peakname,P,verbose=True):
    cfg,res,step=analyse(f,peakname,P)
    broke=[d for d in res if d['n']>=8 and 'x0' in d]
    g=lambda k,src=None:[d[k] for d in (src if src is not None else res) if k in d and d[k] is not None and d[k]==d[k]]
    S=dict(file=f.split('/')[-1].replace('.jsonl',''),design=cfg.get('design'),swell=cfg['swell'],seed=cfg['seed'],spread=cfg['spreading'],peak=peakname,waves=len(res),broke=len(broke))
    S['L1_off']=med(g('off')); S['L1_tilt']=med(g('tilt')); S['L1_loc']=med(g('loc')); S['L1_offMed']=med(g('offMed')); S['L1_tiltSigned']=med(g('tiltMed'))
    S['L1_pass']=sum(1 for d in res if 'off' in d and d['off']<=4 and d['tilt']<=4 and d['loc']<=10); S['L1_n']=len(g('off'))
    for n in ('120','90','70','50'):
        S['lead'+n]=med(g('lead'+n)); S['off'+n]=med(g('off'+n)); S['tilt'+n]=med(g('tilt'+n)); S['loc'+n]=med(g('loc'+n))
    S['start15']=sum(1 for d in broke if abs(d['x0']-P['tip'])<=15); S['x0']=med(g('x0',broke)); S['z0']=med(g('z0',broke)); S['d0']=med(g('d0',broke))
    sp=g('speedm',broke)+g('speedp',broke); S['speed']=med(sp); S['speed_m']=med(g('speedm',broke)); S['speed_p']=med(g('speedp',broke)); S['speed_n']=len(sp)
    S['run']=med(g('runm',broke)+g('runp',broke)); S['reach_m']=med(g('reachm',broke)); S['reach_p']=med(g('reachp',broke))
    S['wide60']=sum(1 for d in broke if d.get('wide1s',0)>60); S['wide1s']=med(g('wide1s',broke))
    S['Hpeak']=med(g('Hpeak',broke)); S['H40']=med(g('H40m',broke)+g('H40p',broke)); S['H40m']=med(g('H40m',broke)); S['H40p']=med(g('H40p',broke))
    S['zPeak']=med(g('zPeak',broke)); S['dPeak']=med(g('dPeak',broke)); S['z40']=med(g('z40m',broke)+g('z40p',broke))
    S['xi']=med(g('xi',broke)); S['xiPeak']=med(g('xiPeak',broke)); S['face']=med(g('face',broke)); S['faceMax']=med(g('faceMax',broke)); S['facePeak']=med(g('facePeak',broke))
    S['two']=sum(1 for d in res if d.get('two')); S['fresh']=med(g('fresh',broke))
    S['whiteMax']=med(g('whiteMax',broke)); S['drawnMax']=med(g('drawnMax',broke)); S['drawnShare']=med(g('drawnShare',broke))
    S['stepMs']=step['ms'] if step else None
    return S,res
def show(S):
    f=lambda v,n=1:('%.*f'%(n,v)) if isinstance(v,(int,float)) and v==v else '  -'
    print('%-22s %-8s s%d %-6s waves %2d broke %2d | L1 off %s m tilt %s loc %s (pass %d/%d) | lead 120/90/70/50: %s %s %s %s | starts@tip %d/%d x0 %s z0 %s d0 %s | speed %s (-x %s, +x %s; n %d) run10-40 %s reach %s/%s | wide>60: %d (med %s m) | H peak %s @40 %s | zPeak %s z40 %s | xi %s face %s max %s | two %d | white %s drawn %s'%(
        S['file'],S['swell'],S['seed'],S['peak'],S['waves'],S['broke'],f(S['L1_off']),f(S['L1_tilt']),f(S['L1_loc']),S['L1_pass'],S['L1_n'],f(S['lead120']),f(S['lead90']),f(S['lead70']),f(S['lead50']),S['start15'],S['broke'],f(S['x0'],0),f(S['z0'],0),f(S['d0'],2),f(S['speed']),f(S['speed_m']),f(S['speed_p']),S['speed_n'],f(S['run']),f(S['reach_m'],0),f(S['reach_p'],0),S['wide60'],f(S['wide1s'],0),f(S['Hpeak'],2),f(S['H40'],2),f(S['zPeak'],0),f(S['z40'],0),f(S['xi'],2),f(S['face']),f(S['faceMax']),S['two'],f(S['whiteMax'],0),f(S['drawnMax'],0)))
if __name__=='__main__':
    args=[a for a in sys.argv[1:] if not a.startswith('--')]
    peaks=[p for p in PEAKS if ('--'+p) in sys.argv] or ['start','middle','far']
    for f in args:
        for p in peaks:
            S,res=summary(f,p,PEAKS[p]); show(S)
            if '--json' in sys.argv: open('summary.jsonl','a').write(json.dumps(S)+'\n')
            if '--waves' in sys.argv:
                for d in res: print('    ',{k:(round(v,2) if isinstance(v,float) else v) for k,v in d.items()})
