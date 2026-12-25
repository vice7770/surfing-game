"""save.py <folder of the rides> <ends.json>: what each ride needs for the three lines, small enough for the repository."""
import glob,json,os,re,sys
from collections import defaultdict
from statistics import mean
STICKS=['0.2','1','1.3']; HANDS=['l2-{}','p3i-{}','l2-{}-after','l2-{}-round','r2-{}']; out={}
for f in sorted(glob.glob(os.path.join(sys.argv[1],'A*.jsonl')),key=lambda f:int(re.sub(r'\D','',os.path.basename(f)))):
    sea=re.sub(r'\D','',os.path.basename(f)); p=defaultdict(list); tu={}; en={}
    for l in open(f):
        d=json.loads(l); k=(d.get('wave'),d.get('style'))
        if d['kind']=='control': I={c:i for i,c in enumerate(d['cols'])}
        elif d['kind']=='p': p[k].append(d['p'])
        elif d['kind']=='turned': tu[k]=d
        elif d['kind']=='end': en[k]=d
    for w in sorted({w for w,_ in en}):
        if (en.get((w,'l2-1')) or {'stand':None})['stand'] is None: continue   # nobody stands on this one
        r=out[f'{sea}.{w}']={}
        for s in STICKS:
            for h in HANDS:
                h=h.format(s); e=en[w,h]; t=[x for x in(None if e['fell'] is None else e['fell']-e['stand'],e['lost']) if x is not None]; T=round(min(t),3) if t else None
                q=[x for x in p[w,h] if x[0]<=(8 if T is None else T)+1e-9]; g=lambda x,k:x[I[k]]
                first=next((x[0] for x in q if g(x,'nose')>=45),None); nose=next((g(x,'nose') for x in q if abs(x[0]-float(s)-1)<.026),None); u=(tu.get((w,h)) or {}).get('upright')
                v=None if u is None or (T is not None and T<u+2) or u+2>8 else round(mean(g(x,'v') for x in q if u<=x[0]<=u+2),3)
                last=None
                if T is not None:
                    x=next((x for x in q if abs(x[0]-round((T-.3)*20)/20)<=.026),q[0] if q else None)
                    last='crest by' if T==e['lost'] else None if x is None else 'white' if (g(x,'white') or 0)>=.15 else 'slow' if g(x,'throughWater')<6 else 'fast'
                r[h]=[T,first,(tu.get((w,h)) or {}).get('round'),u,nose,v,last]
json.dump({'what':'order 22, part A: twelve fresh Big seas (19 to 30), 53 waves, the game e150d832e with the address of its owner. Key: sea.wave, then the hand. Each ride: down or off the wave, s after the stand (null: up at 8 s); the nose first 45 deg round, s; the stick first back in the middle, s, and the body upright again, s (null: down before that); the nose one second after the stick, deg; over the ground in the two seconds after the end of the turn, m/s (null: not up for all of them); a third of a second before the end: under 6 m/s through the water (slow), in the white, faster, or the crest went by','rides':out},open(sys.argv[2],'w'),separators=(',',':'))
print(len(out),'waves,',sum(len(v) for v in out.values()),'rides')
