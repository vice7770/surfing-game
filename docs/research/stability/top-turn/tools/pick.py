# pick.py TAG PLANS: from the rides with the newest form: at which throws an arm could act where the newest form doesn't; writes the hands to ride, a wave at a time
import sys,json; sys.path.insert(0,sys.path[0]); from loaded import *
tag,plans=sys.argv[1:3]; ALL={p['name']:p for p in json.load(open(B+'plans/'+plans+'.json'))}; out=defaultdict(lambda:defaultdict(list)); tot=0
for r in runs(tag,None):
    if r.arm!='across': continue
    tot+=1; st=r.c('stick'); side=0; away=9; arms=set(); note=''
    for i in range(len(r.t)):
        s=np.sign(st[i]) if abs(st[i])>=.5 else 0
        if s:
            if s==-side and away<=.32 and r.fell is not None and r.t[i]<r.fell or (s==-side and away<=.32 and r.fell is None):
                old=side*-1*0+abs(r.c('bank')[i]); a=np.radians(r.round[i]); sx,sz=r.c('slopeX')[i],r.c('slopeZ')[i]; tilt=np.hypot(sx,sz); drop=-(sx*-np.cos(a)+sz*-np.sin(a))
                new=tilt>=.03 and drop<=.5*tilt; near=abs(drop-.5*tilt)<.06*tilt or abs(tilt-.03)<.004
                if old>19 and (not new or near):
                    if r.c('face')[i]>=.55 and tilt>=.028: arms|={'up','low'}
                    if abs(-r.c('rest')[i]-.195)<=.068: arms.add('low')
            side=s; away=0
        else: away+=1/60
    for a in arms: out[r.sea,r.wave][a].append(r.name)
n=0
for (sea,w),d in sorted(out.items()):
    for a,L in d.items():
        if '-w' in sys.argv: json.dump([ALL[x] for x in L],open(f"{B}plans/{tag}{a}-{sea}-{w}.json",'w'))
    n+=len(d['up'])+len(d['low']); print(sea,w,{a:len(L) for a,L in d.items()})
print(tot,'rides with the newest form;',n,'to ride')
