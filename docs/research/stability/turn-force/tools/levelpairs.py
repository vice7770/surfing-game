# levelpairs.py TAG[:label] …: the level low turns side by side: degrees round after 1, 1.5, 2.5 s, pull, the body behind what is asked, the feet, the speed left, falls; pairs against the first
import sys,os,json,numpy as np
B=os.environ['B']+'/runs/'; T=[x.partition(':')[0] for x in sys.argv[1:]]; D={}
for t in T:
    L=[json.loads(l) for l in open(B+t+'.jsonl')]; C=L[0]['columns']; M=np.fromfile(B+t+'.f32',dtype=np.float32).reshape(-1,len(C)); I={c:i for i,c in enumerate(C)}
    for l in [l for l in L[1:] if l['count']>70]:
        a=M[l['at']:l['at']+l['count']]; c=lambda n:a[:,I[n]]; n=len(a); nose=np.unwrap(np.radians(c('nose')))*57.2958; s=np.sign(nose[min(n-1,60)]) or 1; r=s*nose; v=np.hypot(c('vx'),c('vz')); at=lambda s_:float(r[min(n-1,int(s_*60)-1)]); q=slice(48,150)
        D.setdefault(l['name'],{})[t]=dict(r1=at(1),r15=at(1.5),r25=at(2.5),fell=l['fell'] is not None and l['fell']<=2.55,late=l['fell'],hang=float(np.median((abs(c('ask'))-abs(c('bank')))[q])) if n>90 else np.nan,cop=float(np.percentile(abs(c('copx')[q])*1000,90)) if n>60 else np.nan,v=float(v[min(n-1,149)]),bank=float(np.median(abs(c('bank')[q]))) if n>90 else np.nan,pull=float(np.max(np.convolve(np.radians(abs(c('turn')))*v/9.81,np.ones(18)/18,'valid'))) if n>18 else np.nan,rail=float(np.median(abs(c('rail')[q]))) if n>90 else np.nan)
def line(nm,K):
    o=f'{nm:26s} {len(K):2d}'
    for t in T:
        Q=[D[k][t] for k in K]; up=[k for k in K if not any(D[k][x]['fell'] for x in T)]; m=lambda f:np.nanmean([D[k][t][f] for k in up]) if up else float('nan')
        o+=f" || {t} fell {sum(q['fell'] for q in Q):2d} | up in all ({len(up)}): {m('r1'):4.0f} {m('r15'):4.0f} {m('r25'):4.0f} deg, pull {m('pull'):.2f}, lean {m('bank'):4.1f} hangs {m('hang'):4.1f}, rail {m('rail'):4.1f}, feet {m('cop'):4.0f}, {3.6*m('v'):4.1f} km/h"
    print(o)
K=[k for k in D if all(t in D[k] for t in T)]
for st in('tall','crouch','compress'):
    for am in sorted({k.split()[3] for k in K}): line(f'{st} {am}',[k for k in K if k.split()[1]==st and k.split()[3]==am])
    line(st+' all',[k for k in K if k.split()[1]==st])
for lo,hi in((6,8.4),(8.5,10.4),(10.5,13)): line(f'{lo} to {hi} m/s, Crouch, Low',[k for k in K if k.split()[1]!='tall' and lo<=float(k.split()[2])<=hi])
line('Crouch and Low, all',[k for k in K if k.split()[1]!='tall'])
for t in T[1:]:
    P=[(D[k][T[0]]['r25'],D[k][t]['r25']) for k in K if not D[k][T[0]]['fell'] and not D[k][t]['fell'] and k.split()[1]!='tall']; print(t,'against',T[0],'Crouch and Low: less far in',sum(b<a-.5 for a,b in P),'of',len(P),'mean',round(float(np.mean([b-a for a,b in P])),1))
