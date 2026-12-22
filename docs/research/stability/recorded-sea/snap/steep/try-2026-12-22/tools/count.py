import json,sys,collections,statistics as st
files=sys.argv[1:]; A=[];S=[]
for f in files:
    seed=f.split('many')[-1].split('.')[0]
    for l in open(f):
        r=json.loads(l); r['seed']=seed
        (S if r['kind']=='snap' else A).append(r)
name=lambda p: f"{p['deg']}{'' if p['rest'] else ' R2 held'}"
stood=[r for r in A if r['plan']]
print('surfers put in the water that stood:',len({(r['seed'],r['wave'],r['x']) for r in stood}),'| never stood / fell standing up:',len([r for r in A if not r['plan']]))
print('climbs'); 
for key in sorted({name(r['plan']) for r in stood}):
    q=[r for r in stood if name(r['plan'])==key]; c=collections.Counter(r['end'] for r in q); print(f"  {key:12} {len(q):4}  turned back on the steep face {c['turned back']:3}  fell first {c['fell']:3}  never got a steep face {c['no steep face']:3}")
def turn(r):
    R=r['rows']; u=[0.0]
    for a,b in zip(R,R[1:]): u.append(u[-1]+(b[0]-a[0]+180)%360-180)
    sg=-r['plan']['dir']; u=[x*sg for x in u]; v0=R[0][1]; w=[((q[1]-v0+180)%360-180)*sg for q in R]
    k90=next((i for i,x in enumerate(u) if x>=90),None); n=min(len(u)-1,150)
    return dict(best=max(u[:n+1]),k90=k90,up=r['end']=='up',up2=len(R)>120,way=w[min(len(w)-1,120)],last=len(R)/60,v2=R[min(len(R)-1,120)][2],u1=u[min(len(u)-1,60)])
T=collections.defaultdict(dict)
for r in S:
    if r['end']=='cut off' or not r['rows']: continue
    T[(r['seed'],r['wave'],r['x'],r['plan']['dir'],r['plan']['deg'],r['plan']['rest'])][r['tap']['id']]=turn(r)
full={k:v for k,v in T.items() if len(v)>=max(map(len,T.values()))} if T else {}
print('turns back on a steep face with every ending finished:',len(full),'from',len({k[:3] for k in full}),'surfers on',len({k[:2] for k in full}),'waves')
ids=sorted({i for v in full.values() for i in v})
print(f"{'ending':18} up 2 s  up 5 s  90 deg within 2.5 s  90 and up 5 s  middle nose  middle way  middle nose at 1 s")
for i in ids:
    q=[v[i] for v in full.values()]; n=len(q)
    print(f"{i:18} {sum(x['up2'] for x in q):3}/{n}  {sum(x['up'] for x in q):3}/{n}  {sum(x['k90'] is not None and x['k90']<=150 for x in q):3}  {sum(x['k90'] is not None and x['k90']<=150 and x['up'] for x in q):3}  {st.median(x['best'] for x in q):6.1f}  {st.median(x['way'] for x in q):6.1f}  {st.median(x['u1'] for x in q):6.1f}")
