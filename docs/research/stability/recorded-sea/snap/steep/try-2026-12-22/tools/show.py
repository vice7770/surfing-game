import json,sys,collections
f=sys.argv[1]; L=[json.loads(l) for l in open(f) if l.strip()]
A=[r for r in L if r['kind']=='approach']; S=[r for r in L if r['kind']=='snap']
print(f.split('/')[-1],'approaches',len(A),collections.Counter(r['end'] for r in A),'taps',len(S))
pn=lambda p: '-' if not p else f"{'L' if p['dir']>0 else 'R'}{p['deg']}{'' if p['rest'] else 'held'}"
for r in A:
    if r.get('site'): s=r['site']; print('  turn back: wave',r['wave'],'x',r['x'],r['face'],pn(r['plan']),'stand',r['stand'],'since',s['since'],'tick',s['tick'],'x,z',s['x'],s['z'],'face',s['slope'],'deg, speed',s['speed'],'heading',s['heading'],'ahead',s['ahead'],'lean',s['lean'],'reserve',s['reserve'])
def turn(r):
    R=r['rows']; h0=R[0][0]; best=0; k90=None
    u=[0.0]
    for a,b in zip(R,R[1:]):
        d=(b[0]-a[0]+180)%360-180; u.append(u[-1]+d)
    sgn=-r['plan']['dir']
    u=[x*sgn for x in u]; best=max(u); kb=u.index(best); k90=next((i for i,x in enumerate(u) if x>=90),None)
    v0=R[0][1]; w=[((q[1]-v0+180)%360-180)*sgn for q in R]
    return best,kb,k90,max(w),min(q[2] for q in R),min(q[3] for q in R)
for r in S:
    if not r['rows']: continue
    b,kb,k90,w,vmin,res=turn(r)
    print('  wave',r['wave'],'x',r['x'],r['face'].ljust(5),pn(r['plan']).ljust(8),r['tap']['id'].ljust(8),r['end'].ljust(5),'after',round(len(r['rows'])/60,2),'s; nose',round(b,1),'deg at',round(kb/60,2),'s','PASS90' if k90 else '','way',round(w,1),'slowest',vmin,'reserve',res,r['cause'] or '')
