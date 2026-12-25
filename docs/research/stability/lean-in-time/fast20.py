from base import *
import sys
for size in('medium','big'):
    R,m=load(size); print('=====',size,len({k[:2] for k in R}),'waves')
    for at in('0.2','0.5','1'):
        A=round(float(at)*20)
        print(f'-- stick {at} s after the stand:  lean | board roll | nose since the stick, at +0.3 / +0.5 / +0.8 s (middle wave; in brackets what the stick adds to the same surfer without it); 10th to 90th wave of the lean; up / rides')
        for stance,hands in STANCES.items():
            W={}
            for h in hands:
                for k in R:
                    if k[2]!=h%at: continue
                    a=R[k]; b,upto=twin(stance,k[2],float(at),k,R)
                    if A not in a: continue
                    w=W.setdefault(k[:2],{})
                    for d in(6,10,16):
                        p=a.get(A+d); w.setdefault(('n',d),[]).append(p is not None)
                        if p is None: continue
                        for c,n in(('lean',7),('roll',5),('nose',3)):
                            w.setdefault((c,d),[]).append(p[n]-(a[A][3] if c=='nose' else 0))
                            t=b.get(A+d) if b and A+d<=upto else None
                            if t is not None: w.setdefault((c+'+',d),[]).append(p[n]-t[n]-((a[A][3]-b[A][3]) if c=='nose' and A in b else 0))
            def cell(c,f='%.0f'):
                o=[]
                for d in(6,10,16):
                    x=[med(w[(c,d)]) for w in W.values() if (c,d) in w]; y=[med(w[(c+'+',d)]) for w in W.values() if (c+'+',d) in w]
                    o.append((f%med(x) if x else '-')+(' (%+.0f)'%med(y) if len(y)>4 else ' (.)'))
                return ' / '.join(o)
            sp=' '.join('%.0f-%.0f'%(q([med(w[('lean',d)]) for w in W.values() if ('lean',d) in w],.1),q([med(w[('lean',d)]) for w in W.values() if ('lean',d) in w],.9)) for d in(6,10,16))
            n=' '.join(str(sum(sum(w[('n',d)]) for w in W.values())) for d in(6,10,16)); tot=sum(len(w[('n',6)]) for w in W.values())
            print(f"{stance:18s} {cell('lean'):32s}| {cell('roll'):32s}| {cell('nose'):32s}| {sp:22s}| {n} of {tot}, {len(W)} waves")
