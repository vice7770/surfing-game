# twosided.py <rows>... : L5 as scripts/crest-angle-report.ts counts it, on a sw1 run's crest lines: a crest whose fitted angles over the
# window's outer thirds lean opposite ways, each by more than 5 degrees. Per band of distance from the waterline (the crest's mean z).
import json,sys,math,statistics as st
def load(f):
    rows=[json.loads(l) for l in open(f)]
    return rows[0],[r for r in rows if r['kind']=='line']
def fit(p):
    n=len(p); mx=sum(a for a,_ in p)/n; mz=sum(b for _,b in p)/n
    sxx=sum((a-mx)**2 for a,_ in p); return sum((a-mx)*(b-mz) for a,b in p)/sxx
for f in sys.argv[1:]:
    cfg,rows=load(f); xs=cfg['xs']; n=len(xs)
    left=[i for i,x in enumerate(xs) if x<=-67]; right=[i for i,x in enumerate(xs) if x>=67]
    tot={}; two={}; lean={}
    for r in rows:
        used=set()
        for i0 in (n//2, n//4, 3*n//4):
            for c in r['cols'][i0]:
                if c[1]<0.5: continue
                line={i0:c}
                for d in (1,-1):
                    i=i0; z=c[0]; s=0.0
                    while 0<=i+d<n:
                        cand=r['cols'][i+d]
                        if not cand: break
                        b=min(cand,key=lambda k:abs(k[0]-(z+s)))
                        if abs(b[0]-(z+s))>6: break
                        s=0.6*s+0.4*(b[0]-z); z=b[0]; i+=d; line[i]=b
                L=[(xs[i],line[i][0]) for i in left if i in line]; R=[(xs[i],line[i][0]) for i in right if i in line]
                if len(L)<0.6*len(left) or len(R)<0.6*len(right): continue
                # one count a crest: the same crest reached from another starting column has the same places in both outer thirds
                key=(round(st.median(z for _,z in L)/3),round(st.median(z for _,z in R)/3))
                if key in used: continue
                used.add(key)
                a=math.degrees(math.atan(fit(L))); b=math.degrees(math.atan(fit(R)))
                zc=st.mean(v[0] for v in line.values()); band='seaward of 150 m' if zc<-150 else '150 to 100 m' if zc<-100 else '100 to 50 m' if zc<-50 else 'inside 50 m'
                tot[band]=tot.get(band,0)+1; lean.setdefault(band,[]).append((a,b))
                if a*b<0 and abs(a)>5 and abs(b)>5: two[band]=two.get(band,0)+1
    print(f.split('/')[-1], cfg['swell'],'seed',cfg['seed'])
    for band in ('seaward of 150 m','150 to 100 m','100 to 50 m','inside 50 m'):
        if band in tot: print('   %-18s two-sided %3d of %3d crest-frames; outer thirds lean (median) %+5.1f / %+5.1f deg'%(band,two.get(band,0),tot[band],st.median(a for a,_ in lean[band]),st.median(b for _,b in lean[band])))
