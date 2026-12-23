# Pieces a second, alive and their size: the wall's visible area divided by what a piece hides.
import json,random,math
random.seed(4); data=json.load(open('hull.json')); G=9.81; DT=1/60
def fly(v,tau):
    x=[0,0.0,0]; v=list(v); t=0; top=0
    while (x[1]>=0 or v[1]>0) and t<4:
        for k in range(3):
            v[k]+=(-v[k]/tau-(G if k==1 else 0))*DT; x[k]+=v[k]*DT
        top=max(top,x[1]); t+=DT
    return top,t,abs(x[0]),x[2]
for c in data:
    if not c['sheets'] or c['V']==3: continue
    flux=sum(q['flux'] for q in c['sheets']); q=c['sheets'][0]; V=c['V']; R=[]
    for n in range(800):
        s=random.random(); f=(.35+.75*random.random())*(1+random.uniform(-.08,.08))
        v=[(q['aft'][k]*(1-s)+q['fore'][k]*s)*f for k in range(3)]
        a,b,x,z=fly(v,random.choice([.35,.5,.8])); R.append((a,b,x,V*b-z))
    p=lambda i,k:sorted(r[i] for r in R)[int(k*len(R))]
    speed=math.sqrt(sum(a*a for a in q['v'])); aloft=sum(r[1] for r in R)/len(R)
    L=max(.35,min(1.0,q['len']+.3)); wall=len(c['sheets'])*L*speed*.72; kgm=flux/wall
    r=min(.04,max(.015,2*q['thick'])); layers=min(2.5,kgm/4); births=wall*layers/(.5*math.pi*r*r)
    print(f"{c['name']:8s} V{V} lean {c['lean']:2d} yaw {c['yaw']:3.0f}: {flux:4.0f} kg/s, clear for {q['tear']*speed:.2f} m | heights low {p(0,.1):.2f} mid {p(0,.5):.2f} top {p(0,.97):.2f} | sideways {p(2,.5):.1f}-{p(2,.97):.1f} m | lands {p(3,.5):.1f}-{p(3,.97):.1f} m behind | piece {100*r:.1f} cm, {layers:.1f} layers, {births:.0f}/s = {births/60:.0f} a step, alive {births*aloft:.0f}, {1000*flux/births:.0f} g each")
