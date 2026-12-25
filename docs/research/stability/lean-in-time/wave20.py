"""wave20.py: one line a wave, stance and moment of the stick: the middle over that wave's rides. For whoever wants to count again without the rides."""
from base import *
import json
out={'columns':['rides','board m/s at the stick','lean +0.3','lean +0.5','lean +0.8','roll +0.3','roll +0.5','roll +0.8','nose +0.3','nose +0.5','nose +0.8','nose +0.95'],'key':'sea.wave','middle over the rides of a wave; degrees into the turn; the nose since the stick; null = nobody up by then':1}
for size in('medium','big'):
    R,m=load(size); out[size]={}
    for n in('nothing held','R2','L2','pump'):
        for s in('0.2','0.5','1'):
            A=round(float(s)*20); W={}
            for k in R:
                if k[2] in [h%s for h in STANCES[n]] and A in R[k]: W.setdefault('%d.%d'%k[:2],[]).append(R[k])
            if not W: continue
            row={}
            for w,rs in sorted(W.items(),key=lambda x:tuple(int(y) for y in x[0].split('.'))):
                g=lambda d,c:(lambda v: round(med(v),1) if v else None)([r[A+d][c]-(r[A][c] if c==3 else 0) for r in rs if A+d in r])
                row[w]=[len(rs),g(0,2),g(6,7),g(10,7),g(16,7),g(6,5),g(10,5),g(16,5),g(6,3),g(10,3),g(16,3),g(19,3)]
            out[size][n+', stick '+s+' s']=row
json.dump(out,open('by-wave.json','w'),separators=(',',':')); print({s:{k:len(v) for k,v in out[s].items()} for s in('medium','big')})
