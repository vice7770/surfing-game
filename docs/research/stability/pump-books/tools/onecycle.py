"""onecycle.py <file> <wave> <base> <pump> <from> <to>: one cycle by hand. Every 0.05 s: the legs' length, the load, and what the legs put in (J, since the start), seen from the crest; then the cycle's balance."""
import json,sys
f,w,base,h,a,b=sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4],float(sys.argv[5]),float(sys.argv[6]); R={base:{},h:{}}; P={base:{},h:{}}
for l in open(f):
    d=json.loads(l)
    if d['kind']=='control': I={c:i for i,c in enumerate(d['books'])}; J={c:i for i,c in enumerate(d['cols'])}
    elif d['kind']=='e' and d['wave']==w and d['style'] in R: R[d['style']][round(d['e'][0]*20)]=d['e']
    elif d['kind']=='p' and d['wave']==w and d['style'] in P: P[d['style']][round(d['p'][0]*20)]=(d['p'],d.get('r2'))
A=['pressure','buoyancy','friction','fins','rails','froth','radiation','addedMass','suction','bed']; ka,kb=round(a*20),round(b*20)
legs=lambda q,p:sum((q[I[c]] or 0)-(p[I[c]] or 0) for c in('W.board.rider','W.body.contact','W.body.legDrive'))
print(f'{f.split("/")[-1]} wave {w}: {h} beside {base}, {a} to {b} s'); print('   tS  R2 | legs m  load  legs J | legs m  load  legs J | speed  height of the board')
for k in range(ka,kb+1,2):
    p,q=R[h][k],R[base][k]; print(f"{k/20:5.2f} {P[h][k][1]!s:>3} | {p[I['legs']]:.3f} {p[I['load']]:5.2f} {legs(p,R[h][ka]):6.1f}  | {q[I['legs']]:.3f} {q[I['load']]:5.2f} {legs(q,R[base][ka]):6.1f}  | {(p[I['vx']]**2+p[I['vz']]**2)**.5:5.2f} {(q[I['vx']]**2+q[I['vz']]**2)**.5:5.2f}  {p[I['yBoard']]:6.3f} {q[I['yBoard']]:6.3f}")
MB,MR=2.55,73.
def acc(r):
    x={k:0. for k in A}; x['legs']=0.; x['hand']=0.; shorten=stretch=0.
    for k in range(ka,kb):
        p,q=r[k],r[k+1]; c=(p[I['crest']]+q[I['crest']])/2
        for n in A: x[n]+=(q[I['W.'+n]] or 0)-(p[I['W.'+n]] or 0)-c*((q[I['Z.'+n]] or 0)-(p[I['Z.'+n]] or 0))
        g=legs(q,p); x['legs']+=g; x['hand']+=sum((q[I[c2]] or 0)-(p[I[c2]] or 0) for c2 in('W.body.water','W.body.lip'))
        if g<0: shorten+=g
        else: stretch+=g
    def E(q): c=q[I['crest']]; return q[I['kBoard']]+q[I['kBody']]-c*(MB*q[I['vz']]+MR*q[I['bz']])+.5*(MB+MR)*c*c,q[I['height']]
    e0,h0=E(r[ka]); e1,h1=E(r[kb]); x['speed']=e1-e0; x['height']=h1-h0; x['gain']=x['speed']+x['height']; x['crest changes pace']=x['gain']-sum(x[n] for n in A)-x['legs']-x['hand']; x['E1']=e1; x['H1']=h1; x['shorten']=shorten; x['stretch']=stretch; return x
p,q=acc(R[h]),acc(R[base]); print('J, seen from the crest'.ljust(26),h.rjust(9),base.rjust(9),'difference')
for k in ['shorten','stretch','legs','pressure','buoyancy','friction','fins','radiation','addedMass','hand','crest changes pace','gain','speed','height']: print(k.ljust(26),f'{p[k]:9.1f}{q[k]:9.1f}{p[k]-q[k]:+9.1f}')
m=MB+MR; print('head, m/s:',round((2*max(0,p['E1']+p['H1']-q['H1'])/m)**.5-(2*q['E1']/m)**.5,3),'| speed past the crest',round((2*q['E1']/m)**.5,2))
