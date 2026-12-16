"""foam.py <crests tag> <runs root> <arm> <group> <seeds>: each ride beside its own wave: how far along the crest the nearest foam is, and how steep the wave is where he rides."""
import json,sys,statistics as st,collections
tag,root,arm,grp,seeds=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4],sys.argv[5].split(',')
def follow(cr,x0,z0):
    """The crest line through (x0, z0): {x: row}, followed outwards column by column."""
    cols=collections.defaultdict(list)
    for c in cr: cols[c[0]].append(c)
    xs=sorted(cols); 
    if not xs: return {}
    x=min(xs,key=lambda q:abs(q-x0)); c=min(cols[x],key=lambda q:abs(q[1]-z0))
    if abs(c[1]-z0)>8: return {}
    L={x:c}
    for d in(-1,1):
        p=c; i=xs.index(x)+d
        while 0<=i<len(xs):
            if abs(xs[i]-p[0])>8: break
            q=min(cols[xs[i]],key=lambda q:abs(q[1]-p[1]))
            if abs(q[1]-p[1])>5: break
            L[xs[i]]=q; p=q; i+=d
    return L
T=collections.defaultdict(list); first=[]
for s in seeds:
    C=collections.defaultdict(dict)
    for l in open(f'crests/{tag}_s{s}.jsonl'):
        d=json.loads(l); C[d['wave']][round(d['tS']*4)]=d['crests']
    R={};E={}
    for l in open(f'runs/{root}/{arm}/{grp}/big_s{s}.jsonl'):
        d=json.loads(l); k=(d.get('wave'),d.get('script'))
        if d['kind']=='ride': R[k]=d
        elif d['kind']=='summary': E[k]=d
    for k,r in R.items():
        f=E[k].get('fellAfterStand'); n=int((f if f is not None else 99)*60); n=min(n,len(r['pz'])); met=None
        for q in range(0,66):
            i=q*15
            if i>=n or i>=len(r['pz']): break
            px,pz,ah=r['px'][i],r['pz'][i],r['ah'][i]
            cr=C[k[0]].get(q)
            if cr is None or ah is None or px is None: continue
            L=follow(cr,px,pz-ah)
            if not L: continue
            here=min(L,key=lambda x:abs(x-px)); way=-1 if k[1].endswith('R') else 1
            white=[x for x in L if L[x][3]>0.3]
            behind=[ (px-x)*way for x in white if (px-x)*way>=-2]      # foam on the side he comes from
            front=[ (x-px)*way for x in white if (x-px)*way>2]
            T[q].append((min(behind) if behind else None, min(front) if front else None, L[here][4], ah, L[here][3], r['v'][i] or 0, pz, L[here][2]))
            if met is None and behind and min(behind)<=8: met=q/4
        first.append((met,f))
m=lambda v: st.median(v) if v else float('nan')
print(arm,tag,'seas',seeds,len(first),'rides. After the stand: rides up | speed | out from the shore | ahead of the crest | the wave there: height, steepest 2 m of face | foam on this crest where he comes from: share, median distance along it, within 8 m')
for q in range(0,65,4 if grp=='V' else 2):
    g=T.get(q)
    if not g: continue
    b=[x[0] for x in g if x[0] is not None]
    print(f"{q/4:5.1f} s {len(g):3d} | {m([x[5] for x in g]):4.1f} | {-m([x[6] for x in g]):5.0f} m | {m([x[3] for x in g]):5.1f} m | {m([x[7] for x in g]):4.2f} m {m([x[2] for x in g]):4.0f} deg | {len(b)/len(g)*100:3.0f} % {m(b):5.1f} m  {sum(1 for x in b if x<=8)/len(g)*100:3.0f} % | under him white {sum(1 for x in g if x[4]>0.3)/len(g)*100:3.0f} %")
mm=[x for x,_ in first if x is not None]
print('rides that ever have the foam within 8 m along the crest:',len(mm),'of',len(first),'| first time, median',m(mm),'s')
