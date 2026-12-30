# poolreach.py TAG SEA [TAG SEA ...] : does any hand get a surfer high on the pool's wall? per take-off: which hands of the 42 were ridden, seconds from the stand to the wall (slope 30 or more under the board), place and speed there, and the highest share of the height reached while the wall stands
import json,sys,os,numpy as np
T=os.environ['TT']+'/runs/'; A=sys.argv[1:]; med=lambda L:'-' if not len(L) else f'{np.nanmedian(L):.2f}'
for tag,sea in zip(A[::2],A[1::2]):
    L=[json.loads(l) for l in open(f'{T}{tag}-{sea}.jsonl')]; C=[l for l in L if 'columns' in l][0]['columns']; W=len(C); M=np.memmap(f'{T}{tag}-{sea}.f32',dtype=np.float32,mode='r'); c=C.index; R=[l for l in L if l.get('kind')=='ride']
    for w in sorted({l['wave'] for l in R}):
        q=[l for l in R if l['wave']==w and l['count']>30]; hands=[l['name'] for l in q if l['name'].split()[0] in('time','nose')]
        rows=[]
        for l in q:
            a=np.array(M[l['at']*W:(l['at']+l['count'])*W]).reshape(-1,W).astype(float); g=lambda k:a[:,c(k)]; sl=np.degrees(np.arctan(np.hypot(g('slopeX'),g('slopeZ')))); t=g('t'); ok=(t>1.)&(g('faceHeight')>1.2)&(g('ahead')>0); st=ok&(sl>=30); i=np.nonzero(st)[0]
            f=np.where(st,g('face'),-1); k=int(np.argmax(f)); rows.append((l['name'],len(i)>0,t[i[0]] if len(i) else np.nan,g('ahead')[i[0]] if len(i) else np.nan,g('through')[i[0]] if len(i) else np.nan,-g('x')[i[0]]+g('x')[0] if len(i) else np.nan,g('z')[i[0]]-g('z')[0] if len(i) else np.nan,f[k] if len(i) else np.nan,g('through')[k] if len(i) else np.nan,l['fell'] if l['fell'] else 99,sl[k] if len(i) else np.nan))
        z=[r for r in rows if r[1]]; print(f"{tag} {sea} take-off {w}: {len(q)} rides, hands of the count {len(hands)}, nose angles {sorted({h.split()[2].split('/')[0] for h in hands})}; meet 30 degrees or more {len(z)}: {med([r[2] for r in z])} s after the stand, {med([r[3] for r in z])} m in front of the crest, {med([r[4] for r in z])} m/s through the water, {med([r[5] for r in z])} m along and {med([r[6] for r in z])} m toward the beach from the stand; highest share there middle {med([r[7] for r in z])}, best {max([r[7] for r in z],default=0):.2f} at {med([r[8] for r in z])} m/s; falls {med([r[9] for r in rows])}")
        for r in sorted(z,key=lambda r:-r[7])[:3]: print(f"     {r[0]}: {r[7]:.2f} of the height, slope {r[10]:.0f}, {r[8]:.1f} m/s, falls {r[9]:.2f}")
