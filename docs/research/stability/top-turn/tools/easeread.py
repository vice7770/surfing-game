# easeread.py FILES : hands of the eased stick: per ease the hardest push between the first give of the stick and the wall's foot (20 deg of water), the body and its rate, the nose from above and the push at the foot, the highest nose, what becomes of it. ONE=1: every ride
import json,sys,os,numpy as np,collections
G=collections.OrderedDict(); 
def med(v): v=[x for x in v if x is not None and np.isfinite(x)]; return np.median(v) if v else float('nan')
for f in sys.argv[1:]:
    L=[json.loads(l) for l in open(f)]; C=L[0]['columns']; W=len(C); M=np.memmap(f[:-6]+'.f32',dtype=np.float32,mode='r')
    for d in L[1:]:
        if 'at' not in d or not d.get('count') or len(d['name'].split())<4: continue
        x=np.array(M[d['at']*W:(d['at']+d['count'])*W],float).reshape(-1,W); c=lambda k:x[:,C.index(k)]; t=c('t'); s=c('stick'); w=np.where((s>.95)&(t>9))[0]
        if not len(w): continue
        o=w[-1]; e=len(t) if d.get('fell') is None else min(len(t),int(np.searchsorted(t,d['fell']))); n=d['name'].split()
        ab=-(np.degrees(np.arctan2(2*(c('qx')*c('qz')+c('qw')*c('qy')),1-2*(c('qx')**2+c('qy')**2)))+90); up=-np.degrees(np.arcsin(np.clip(2*(c('qy')*c('qz')-c('qx')*c('qw')),-1,1))); se=np.degrees(np.arctan2(np.sin(np.radians(up)),np.cos(np.radians(up))*np.cos(np.radians(ab)))) if False else None
        # the nose as the beach sees it, the trunk's way: rows' own reader (noseNext) told by the board's long axis
        q=[c(k) for k in ('qx','qy','qz','qw')]; nx=2*(q[0]*q[2]+q[3]*q[1]); ny=2*(q[1]*q[2]-q[3]*q[0]); se=np.degrees(np.arctan2(ny,-nx))
        ld=c('load'); body=c('bank'); rate=np.gradient(body,t); hit=np.where(c('tilt')[o:e]>=20)[0]; k=o+int(hit[0]) if len(hit) else None
        r=dict(name=d['name'],fell=d.get('fell'),test=d.get('test'))
        if k is not None and k<e-3:
            top=k+int(np.argmax(np.where(np.abs(ab[k:e])<100,se[k:e],-99))); l0=next((i for i in range(top,e) if se[i]<=0),None); l20=next((i for i in range(top,e) if se[i]<=-20),None); l45=next((i for i in range(top,e) if se[i]<=-45),None)
            feet=lambda i: i is not None and np.nanmin(ld[k:i+1])>=.35 and np.nanmin(c('through')[k:i+1])>=2
            r.update(dt=t[k]-t[o],lean=body[o],nose0=ab[o],push=np.nanmax(ld[o:k+1]),low=np.nanmax(ld[max(0,o-18):o+1]),body=body[k],rate=rate[k],nose=ab[k],v=c('through')[k],high=se[top],at=t[top]-t[k],after=np.nanmax(ld[k:min(e,k+27)]),over=np.nanmax(np.abs(c('roll')[k:e])),out='45' if l45 is not None and feet(l0) else '20' if l20 is not None and feet(l0) else 'level' if feet(l0) else 'no',crest=np.nanmax(c('face')[k:e]))
        else: r.update(out='no wall')
        key=' '.join(n[2:-1]) if n[2] in 'EH' else 'parts '+n[-1]
        key=(n[2]+' '+n[4]) if n[2]=='E' else ('half stick' if n[2]=='H' else 'part '+n[-1]); G.setdefault(key,[]).append(r)
def line(k,R):
    H=[r for r in R if 'push' in r]; cnt=collections.Counter(r['out'] for r in R)
    print(f"{k:16s} {len(R):3d} | push {med([r['push'] for r in H]):4.2f} (low turn {med([r['low'] for r in H]):4.2f}) | at the foot: {med([r['dt'] for r in H]):4.2f} s, body {med([r['body'] for r in H]):4.0f} at {med([r['rate'] for r in H]):4.0f}/s, nose above {med([r['nose'] for r in H]):4.0f} ({min([r['nose'] for r in H],default=np.nan):.0f} to {max([r['nose'] for r in H],default=np.nan):.0f}), {med([r['v'] for r in H]):4.1f} m/s | push after {med([r['after'] for r in H]):4.2f}, highest {med([r['high'] for r in H]):3.0f} (most {max([r['high'] for r in H],default=np.nan):.0f}) at +{med([r['at'] for r in H]):4.2f} | 45 {cnt['45']} 20 {cnt['20']} level {cnt['level']} no {cnt['no']} no wall {cnt['no wall']}")
for k,R in sorted(G.items()): line(k,R)
if os.environ.get('ONE'):
    for k,R in sorted(G.items()):
        for r in R:
            if 'push' in r: print(f"{r['name'][4:]:34s} push {r['push']:4.2f} foot +{r['dt']:4.2f} body {r['body']:4.0f} {r['rate']:4.0f}/s nose {r['nose']:4.0f} v {r['v']:4.1f} | after {r['after']:4.2f} highest {r['high']:3.0f} at +{r['at']:4.2f} place {r['crest']:4.2f} body most {r['over']:3.0f} | {r['out']:5s} {r['test']}")
            else: print(r['name'][4:],'no wall',r['test'])
if os.environ.get('BY'):
    A=[r for R in G.values() for r in R if 'push' in r and ' E ' in r['name']]; T=lambda r:r['name'].split()[5]
    for k in ('T-0.20','T-0.05'):
        for d in ('0.20','0.30','0.45'):
            R=[r for r in A if T(r)==k and r['name'].split()[4]==d]; line(f'{d} {k}',R)
    print('nose from above at the foot, all:',sorted(round(r['nose']) for r in A)); print('push under 1.9:',[(r['name'][4:],round(r['push'],2),round(r['nose']),round(r['high']),r['out']) for r in A if r['push']<1.9]); print('coming to 20 or 45:',[(r['name'][4:],round(r['push'],2),round(r['nose']),round(r['high']),r['out']) for r in A if r['out'] in('20','45')])
