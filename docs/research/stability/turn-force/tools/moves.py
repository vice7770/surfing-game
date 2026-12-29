# moves.py TAG[+TAG2] arms seas: a change of side at the foot of the wave, stretch by stretch: the low turn until the nose is 65 degrees round from where it began (that is still toward the beach), then the stick thrown over ("back"), Snap with the stick over ("snap"), and the stick to the first side again ("again"). No turn at the top of the wave is in here: where every arm got to that stretch: the speed through the
# water as it starts, the deepest lean to its side, the most the nose comes round its way within 1 and 2 s (a ride that ends sooner counts to its end), pull (best 0.3 s), falls within 2 s; the middle of a wave's rides, then of the waves (and within 2 s also the plain middle of all rides)
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
tags,arms,seas=sys.argv[1].split('+'),sys.argv[2].split(','),sys.argv[3].split(','); D={}
for t in tags:
    for r in runs(t,seas):
        n=r.name.split()
        if n[0] not in('film','moves') or n[5]=='g0' or n[4] not in arms or not derive(r): continue
        s=c(r,'stick'); w=np.where(np.abs(s)<.5,0,np.sign(s)); k=[i for i in range(1,len(w)) if w[i]!=0 and w[i]!=w[i-1]]   # where a turn begins
        if not k or w[k[0]]<0: continue
        for m,what in ((1,'snap' if n[2]=='snap' else 'back'),(2,'again')):
            if len(k)<=m: continue
            i=k[m]; sg=-w[i]; z=sg*r.nose[i:]; way=lambda s:(z[:int(s*60)+1]-np.minimum.accumulate(z[:int(s*60)+1])).max(); j=min(len(r.t),i+90); p=sg*r.pull[i:j]
            D[(r.sea,r.wave,n[1],n[2],n[3],n[5]),what,n[4]]=dict(sea=r.sea,wave=r.wave,thr=c(r,'through')[i],up=np.degrees(np.arcsin(np.clip(-np.cos(np.radians(r.nose[i])),-1,1))),ahead=c(r,'ahead')[i],lean=(sg*r.bank[i:j]).max(),w1=way(1),w2=way(2),pull=np.nanmax(p) if np.isfinite(p).any() else None,early=r.fell is not None and r.fell-r.t[i]<2,after=None if r.fell is None else r.fell-r.t[i],old=r.fell is not None and r.fell-r.t[i]<2 and (sg*r.bank[i:].max() if sg>0 else (-r.bank[i:]).max())<5)
print('| Seas | the move | | pairs / waves | m/s through the water as it starts | the nose, degrees up the wave | m in front of the crest | lean | round within 1 s | within 2 s | pull, g | falls within 2 s |\n|'+'---|'*12)
for what in ('back','snap','again'):
    K=sorted({k[0] for k in D if k[1]==what and all((k[0],what,a) in D for a in arms)})
    for a in arms:
        Q=[D[k,what,a] for k in K]; m=lambda key:bywave(Q,key)[0]
        if Q: print(f'| {" ".join(seas)} | {what} | {a} | {len(K)} / {len({k[:2] for k in K})} | {m("thr"):.1f} | {m("up"):.0f} | {m("ahead"):.0f} | {m("lean"):.0f} | {m("w1"):.0f} | {m("w2"):.0f}, all rides {np.median([q["w2"] for q in Q]):.0f} | {m("pull"):.2f} | {sum(q["early"] for q in Q)} |')
# what each fall belongs to: `before` = the surfer never got over (still leans the old way as they fall, or fell within 0.3 s of the stick)
print('\n| the move | | pairs | fell while still on the old side | on the new side within 2 s | up 2 s after | up 3 s after |\n|'+'---|'*7)
for what in ('back','snap','again'):
    K=[k for k in {k[0] for k in D if k[1]==what} if all((k,what,a) in D for a in arms)]
    for a in arms:
        Q=[D[k,what,a] for k in K]
        if Q: print(f'| {what} | {a} | {len(K)} | {sum(q["old"] for q in Q)} | {sum(q["early"] and not q["old"] for q in Q)} | {sum(not q["early"] for q in Q)} | {sum(q["after"] is None or q["after"]>=3 for q in Q)} |')
