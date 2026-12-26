# face.py <run> [<run> ...]: catch.ts with FACE: each wave at one x, followed in from 280 m out: its height and the steepest metre of its front, degrees, when its crest is so far out (+ white there). Runs beside each other are matched by the time a crest is 250 m out.
import json,sys,os
D=os.environ['OUTDIR']+'/'; AT=range(245,164,-5)
def tracks(p):
    T=[]
    for l in open(D+p+'.jsonl'):
        if '"face"' not in l: continue
        d=json.loads(l)
        for r in d['rows']:
            best=None
            for w in T:
                t,q=w[-1]
                if 0<d['t']-t<=0.6 and -1.5<=q[0]-r[0]<=1.5+9*(d['t']-t) and (best is None or abs(best[-1][1][0]-r[0])>abs(q[0]-r[0])): best=w
            best.append((d['t'],r)) if best else T.append([(d['t'],r)])
    out=[]
    for w in T:
        at={z:next((q for q in w if q[1][0]<=z),None) for z in (250,*AT)}
        if at[250] and w[0][1][0]>=248 and at[200] and max(q[1][1] for q in w)>1: out.append((at[250][0],at))
    return out
if __name__=='__main__':
    runs=[(p,tracks(p)) for p in sys.argv[1:]]
    print('   crest, m out        '+' '.join(f'{z:5d}' for z in AT))
    for t,_ in runs[0][1]:
        print(f'\n wave 250 m out at {t:.1f} s')
        for p,T in runs:
            m=[at for u,at in T if abs(u-t)<=1]
            if not m: continue
            print(f'   {p:8s} height, m    '+' '.join(f'{m[0][z][1][1]:5.2f}' if m[0][z] else '    -' for z in AT)); print('            face, deg    '+' '.join(f"{m[0][z][1][2]:4.0f}{'w' if m[0][z][1][3]>0.15 else ' '}" if m[0][z] else '    -' for z in AT))
