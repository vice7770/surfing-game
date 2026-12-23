# wait.py <run> ...: the wave where the surfer waits: each wave at one x (105), its crest so far out: height, steepest 2 m of its front (degrees), white (+). A screen's x is the game's with its sign changed. Env: X, AT (m out), BIG (the last line is the middle value of the waves at least so high, m).
import json,sys,os,statistics as st
D=os.environ['OUTDIR']+'/'; X=float(os.environ.get('X','105')); AT=[int(v) for v in os.environ.get('AT','265,255,245,235,225,215,205').split(',')]
def tracks(p):
    T=[];cfg=None
    for l in open(D+p+'.jsonl'):
        d=json.loads(l)
        if d['kind']=='config': cfg=d; i=min(range(len(d['xs'])),key=lambda i:abs(d['xs'][i]+X)); continue
        if d['kind']!='line': continue
        for c in d['cols'][i]:
            if c[0]>-90 or c[0]<-290: continue
            best=None
            for w in T:
                t,q=w[-1]
                if 0<d['t']-t<=1.1 and -2<=c[0]-q[0]<=2+9.5*(d['t']-t) and (best is None or abs(best[-1][1][0]-c[0])>abs(q[0]-c[0])): best=w
            best.append((d['t'],c)) if best else T.append([(d['t'],c)])
    return cfg,[w for w in T if w[0][1][0]<=-AT[0]+3 and w[-1][1][0]>=-AT[-1]-4]
if __name__=='__main__':
    for p in sys.argv[1:]:
        cfg,W=tracks(p); print(f"\n== {p} {cfg['swell']} seed {cfg['seed']} start z {cfg.get('startZ')}; crest at x {X:.0f}, m out:   "+' '.join(f'{z:>12d}' for z in AT)); big=[]
        for w in W:
            row=[]
            for z in AT:
                q=[c for _,c in w if abs(c[0]+z)<=3.5]
                row.append(min(q,key=lambda c:abs(c[0]+z)) if q else None)
            H=max((c[1] for c in row if c),default=0)
            print(f'   t {w[0][0]:6.1f}                                   '+' '.join(f"{c[1]:5.2f} {c[3]:4.0f}{'+' if c[5]>0.05 else ' '} " if c else '      -     ' for c in row)); 
            if H>=float(os.environ.get('BIG','1.6')): big.append(row)
        print('   middle value of the higher waves                  '+' '.join((lambda v:f"{st.median(c[1] for c in v):5.2f} {st.median(c[3] for c in v):4.0f}  " if v else '      -     ')([r[k] for r in big if r[k]]) for k in range(len(AT))),len(big))
