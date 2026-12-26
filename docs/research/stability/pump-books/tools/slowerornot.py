"""slowerornot.py <base> <others,comma> <times,comma> <files>: is a surfer who falls behind the crest slower, or only turned less? At each time, the mean of the waves where all of them still ride: speed over the ground, through the water, along the wave, toward the beach, the crest's pace, how far the travel and the nose are round, metres in front of the crest, height of the board."""
import json,sys
from collections import defaultdict
from statistics import mean
from math import degrees,atan2
base,oth,ts=sys.argv[1],sys.argv[2].split(','),[float(x) for x in sys.argv[3].split(',')]; E=defaultdict(dict);P=defaultdict(dict);T={}
for f in sys.argv[4:]:
    for l in open(f):
        try: d=json.loads(l)
        except ValueError: continue
        k=d['kind']
        if k=='control': I={c:i for i,c in enumerate(d['cols'])}; J={c:i for i,c in enumerate(d['books'])}; s=d['swell'][0].upper()+str(d['seed'])
        elif k in('e','p') and d['style'] in [base]+oth: (E if k=='e' else P)[(s,d['wave']),d['style']][round(d[k][0]*20)]=d[k]
        elif k=='end' and d['stand'] is not None:
            t=[x for x in(None if d['fell'] is None else d['fell']-d['stand'],d['lost']) if x is not None]; T[(s,d['wave']),d['style']]=min(t) if t else 99.
print('at s  hand            waves  ground  through  along  beachward  crest  travel  nose  lean  in front  height  y of the body  past the crest')
for t in ts:
    k=round(t*20); W=[w for w in sorted({w for w,h in T}) if all(k in E[w,h] and k in P[w,h] and T.get((w,h),0)>t for h in [base]+oth)]
    if not W: print(t,'none'); continue
    for h in [base]+oth:
        e=[E[w,h][k] for w in W]; p=[P[w,h][k] for w in W]; g=lambda c:mean(x[J[c]] for x in e)
        along=mean(-x[J['bx']] for x in e); bw=mean(x[J['bz']] for x in e); past=mean((x[J['bx']]**2+(x[J['bz']]-x[J['crest']])**2)**.5 for x in e)
        print(f"{t:4.1f}  {h:15} {len(W):4}  {mean((x[J['bx']]**2+x[J['bz']]**2)**.5 for x in e):6.2f}  {mean(x[I['throughWater']] for x in p):6.2f}  {along:5.2f}  {bw:7.2f}  {g('crest'):6.2f}  {mean(x[I['travel']] for x in p):5.0f}  {mean(x[I['nose']] for x in p):4.0f}  {mean(x[I['lean']] for x in p):4.0f}  {g('ahead'):6.1f}  {g('yBoard'):6.2f}  {g('yBody'):6.2f}  {past:6.2f}")
