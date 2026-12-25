"""openstab.py <file, e.g. big_s1> <script> <wave> [step]: a ride of the stability report, today beside the path: where the two part, and the way to the fall."""
import json,sys,os
S=__import__('os').environ.get('RIDES','.')+'/stab/'; f,script,wave=sys.argv[1:4]; step=float(sys.argv[4]) if len(sys.argv)>4 else 0
def rows(arm):
    R={}; end=None
    for l in open(f'{S}{arm}/{f}.jsonl'):
        d=json.loads(l)
        if d.get('script')!=script or str(d.get('wave',wave))!=wave: continue
        if d['kind']=='f': R[round(d['tS'],3)]=d
        elif d['kind']=='summary': end=d
    return R,end
(A,ea),(B,eb)=rows('today'),rows(os.environ.get('ARM','path')); T=sorted(set(A)&set(B))
print(f'{f} wave {wave} {script}: today',('falls %.2f s (%s)'%(ea['fellAfterStand'],ea['cause']) if ea['fell'] else 'stays up'),'| path',('falls %.2f s (%s)'%(eb['fellAfterStand'],eb['cause']) if eb['fell'] else 'stays up'))
def first(k,by,since=.9):
    return next((t for i,t in enumerate(T) if t>=since and all(abs(A[u][k]-B[u][k])>by for u in T[i:i+3])),None)
near=lambda t:min(T,key=lambda u:abs(u-t))
for t in(1.2,1.4):
    u=near(t); a,b=A[u],B[u]; print(f"  at {u:.2f} s: speed {a['vW']:.2f} {b['vW']:.2f}, yaw {a['yaw']:.0f} {b['yaw']:.0f} deg/s, bar {a['res']:.2f} {b['res']:.2f}, course {a['crs']:.1f} {b['crs']:.1f}")
print('  they part (three rows in a row): yaw by 10 deg/s at',first('yaw',10),'s, bar by 0.1 at',first('res',.1),'s, course by 3 deg at',first('crs',3),'s, speed by 0.3 m/s at',first('vW',.3),'s')
red=lambda R,a,b:min((R[t]['res'] for t in R if a<=t<=b and R[t].get('res') is not None),default=None)
for a,b in((.2,1.2),(1.2,2),(2,3)): print(f'  lowest bar from {a} to {b} s:',red(A,a,b),red(B,a,b))
if step:
    for t in T:
        if abs(t/step-round(t/step))<1e-3: x,y=A[t],B[t]; print(f"  {t:4.2f} | {x['vW']:5.2f} {y['vW']:5.2f} | crs {x['crs']:5.1f} {y['crs']:5.1f} | yaw {x['yaw']:6.1f} {y['yaw']:6.1f} | bar {x['res']:.2f} {y['res']:.2f} | margin {x['mg']:.2f} {y['mg']:.2f}")
