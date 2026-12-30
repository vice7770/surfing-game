# speedsplit.py : do the throws that come round go with the speed or with the slope? the Canyon's four waves (j3) and the pool's take-offs (pl, pm) in cells of speed through the water and slope at the highest nose from above
import os
s=open('pooltop.py').read(); s=s.replace('SETS=sys.argv[1:]','SETS=["canyon=j3~lt=b1:5,b2:6,m1:4,m2:6","pool 1.8, both sets=pl=pb:1,pb:2,pb:3","pool 1.8 second=pm=pb:1,pb:2,pb:3"]')
s=s.replace("D.append(d)","d['face']=float(r.c('face')[kr]); d['w']=f'{r.sea}:{r.wave}'; d['vk']=float(r.c('through')[kr]); d['sk']=float(sl[kr]); D.append(d)"); s=s[:s.index('    S=[d[')]+'    ALL[name]=D\n'; s=s.replace('for g in SETS:','ALL={}\nfor g in SETS:',1); exec(s)
ok=lambda d:d.get('c45') is not None; C=ALL['canyon']; Q=ALL['pool 1.8, both sets']+ALL['pool 1.8 second']
for n,D in(('Canyon',C),('pool 1.8 m',Q)):
    print(n,len(D),'throws, 45 below',sum(map(ok,D)))
    for lo,hi in((0,12),(12,25),(25,40),(40,90)): print(f'   water {lo}..{hi} deg:',' | '.join(f"{a} to {b} m/s: {sum(map(ok,q))} of {len(q)}" for a,b in((0,4),(4,5),(5,20)) for q in [[d for d in D if lo<=d['sk']<hi and a<=d['vk']<b]]))
print('Canyon by wave, under 4 m/s / 4 and more at the highest nose:',{w:tuple(f"{sum(map(ok,q))} of {len(q)}" for q in([d for d in C if d['w']==w and d['vk']<4],[d for d in C if d['w']==w and d['vk']>=4])) for w in sorted({d['w'] for d in C})})
u=[d for d in C if d['face']>=.5]; print('upper half:',[f"{sum(map(ok,q))} of {len(q)}" for q in([d for d in u if d['vk']<4],[d for d in u if d['vk']>=4])],'by wave',{w:tuple(f"{sum(map(ok,q))} of {len(q)}" for q in([d for d in u if d['w']==w and d['vk']<4],[d for d in u if d['w']==w and d['vk']>=4])) for w in sorted({d['w'] for d in C})})
