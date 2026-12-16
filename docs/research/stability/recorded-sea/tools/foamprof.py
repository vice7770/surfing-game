"""foamprof.py <root/arm> [min speed] [from s]: the middle ride from 0.6 s before a foam hit on, for hits that end in a fall within 1.6 s and for those that don't. Signed to the side the rider is going (L/R of the line): + is toward the line's side, which is toward the wave's open face."""
import json,sys,statistics as st
root=sys.argv[1]; vmin=float(sys.argv[2]) if len(sys.argv)>2 else 4.5; tmin=float(sys.argv[3]) if len(sys.argv)>3 else 2
H=json.load(open(f"lr/hits_{root.replace('/','_')}.json")); R={}
for s in {h['k'][0] for h in H}:
    for l in open(f'rs/runs/{root}/U/big_s{s}.jsonl'):
        d=json.loads(l)
        if d['kind'] in('km','summary'): R.setdefault((s,d['wave'],d['script']),{}).setdefault(d['kind'],[]).append(d)
H=[h for h in H if h['v']>=vmin and h['at']>=tmin]
dead=[h for h in H if h['fell'] is not None and h['fell']-h['at']<1.6]; live=[h for h in H if not(h['fell'] is not None and h['fell']-h['at']<1.6)]
CH=['lean','roll','leanrate','rollrate','turnrate','slip','twist','v','push','presses','layer','up N','side N','ankle','trunk']
def val(r,s):
    x=r['x']; f=r.get('f',{})
    up=sum(f[k][1] for k in f); side=0
    return dict(lean=-s*x[2]*57.3,roll=-s*x[0]*57.3,leanrate=-s*x[3]*57.3,rollrate=-s*x[1]*57.3,turnrate=-s*x[4]*57.3,slip=-s*x[5]*57.3,twist=-s*x[6]*57.3,v=r['v'],push=r['ct'][0],presses=s*r['ct'][2]*100,layer=r['ed'][5]*100,**{'up N':up,'side N':side},ankle=-s*r['u'][0]*57.3,trunk=-s*r['u'][1])
for nm,Q in(('falls within 1.6 s of the hit',dead),('rides on',live)):
    print(f"{nm}: {len(Q)} hits, {len({(h['k'][0],h['k'][1]) for h in Q})} waves; line left {sum(h['k'][2].endswith('L') for h in Q)}")
    print('   t     n  '+' '.join(f'{c[:8]:>8s}' for c in CH))
    for t in(-60,-36,-24,-12,-6,0,6,12,18,24,30,36,42,48,54,60,72):
        c=[]
        for h in Q:
            K=R[tuple(h['k'])]['km']; i=h['i']+t
            if 0<=i<len(K): c.append(val(K[i],1 if h['k'][2].endswith('L') else -1))
        if len(c)<max(4,len(Q)//4): continue
        print(f"  {t/60:5.2f} {len(c):3d}  "+' '.join(f"{st.median(x[k] for x in c):8.2f}" for k in CH))
