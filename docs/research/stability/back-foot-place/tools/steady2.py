# How well one number, the press's place along the board, tells the steady turn: every row that still rides, against the row of today's foot at the same speed, stance and board angle
import json,sys,statistics as S
from collections import defaultdict
R=[json.loads(l) for l in open(sys.argv[1])]; ok=lambda r:'at' not in r and not r.get('fell') and r['pitch']<25 and r['drag']<6
K={(r['foot'],r['front'],r['stance'],r['v0'],r['ask']):r for r in R if ok(r)}
F=[.3,.22,.15,.09]
print('| speed | rear foot | weight in front | press from the tail | pull | slip | drag | turning | rows |')
for v in (6,8,10):
  for fr in (.5,.4,.15):
    for f in F:
      g=[K[f,fr,s,v,a] for s in('stand','crouch','compress') for a in(45,48) if (f,fr,s,v,a) in K]
      n=sum((f,fr,s,v,a) in K for s in('stand','crouch','compress') for a in(45,48))
      if n<2: print('|',v,'|',f,'|',fr,'| - | - | - | - | - |',n,'of 6'); continue
      m=lambda k:S.mean(abs(x[k]) for x in g)
      print('| %d | %.2f | %.0f %% | %.2f | %.2f | %.1f | %.2f | %.0f | %d of 6'%(v,f,fr*100,m('place'),m('pull'),m('slip'),m('drag'),m('yaw'),n))
# pairs of different settings with the push within 1.2 cm of each other
D=defaultdict(list)
L=list(K.items())
for i,(k,a) in enumerate(L):
  for q,b in L[i+1:]:
    if k[2:]==q[2:] and k[4]>=30 and k[0]!=q[0] and abs(a['place']-b['place'])<.012:
      for x in('pull','slip','drag'): D[x].append(abs(abs(a[x])-abs(b[x]))/max(.01,abs(a[x])))
for x in D: print(x,'pairs',len(D[x]),'middle difference %.1f %%, 90 of 100 under %.1f %%'%(100*S.median(D[x]),100*sorted(D[x])[int(.9*len(D[x]))]))
