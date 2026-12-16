import json,sys
# look.py <file> : the crest of each wave at x = start peak, followed along x by continuity; prints z(x) for chosen times
def load(f):
    rows=[json.loads(l) for l in open(f)]
    return rows[0],[r for r in rows if r['kind']=='line']
def lines(cfg,row,x0=-112,step=6.0):
    """Follow each crest at column x0 outward: next column's crest nearest to the linear guess."""
    xs=cfg['xs']; i0=min(range(len(xs)),key=lambda i:abs(xs[i]-x0)); out=[]
    for c in row['cols'][i0]:
        line={i0:c}
        for d in (1,-1):
            i=i0; z=c[0]; s=0.0
            while 0<=i+d<len(xs):
                cand=row['cols'][i+d]
                if not cand: break
                b=min(cand,key=lambda k:abs(k[0]-(z+s)))
                if abs(b[0]-(z+s))>step: break
                s=0.6*s+0.4*(b[0]-z); z=b[0]; i+=d; line[i]=b
        out.append(line)
    return out
if __name__=='__main__':
    cfg,rows=load(sys.argv[1]); xs=cfg['xs']
    print({k:cfg[k] for k in cfg if k not in('xs','shore','c05','c1','c15','c2','c3','c4','c45')})
    pick=[i for i,x in enumerate(xs) if x%15==0]
    print('x      ',' '.join('%5d'%xs[i] for i in pick)); print('shore  ',' '.join('%5.0f'%cfg['shore'][i] for i in pick))
    for k in ('c1','c15','c2','c3','c45'): print(k.ljust(7),' '.join('%5.0f'%(cfg[k][i] if cfg[k][i] is not None else float('nan')) for i in pick))
    ts=[float(a) for a in sys.argv[2].split(',')] if len(sys.argv)>2 else [r['t'] for r in rows][::4]
    for t in ts:
        r=min(rows,key=lambda q:abs(q['t']-t))
        for L in lines(cfg,r):
            if len(L)<20: continue
            print('%5.1f  '%r['t'],' '.join('%5.0f'%L[i][0] if i in L else '    .' for i in pick))
