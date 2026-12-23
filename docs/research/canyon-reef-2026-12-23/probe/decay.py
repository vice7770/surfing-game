# decay.py <run> <x>...: the height of each wave at one place along the beach as it comes in, crest over the trough ahead; every 20 m
import json,sys
import os; D=os.environ['OUTDIR']+'/'
for p in sys.argv[1].split(','):
    rows=[json.loads(l) for l in open(D+p+'.jsonl')]; cfg=rows[0]; L=[r for r in rows if r['kind']=='line']; xs=cfg['xs']
    for X in map(float,sys.argv[2:]):
        i=min(range(len(xs)),key=lambda k:abs(xs[k]-X)); tracks=[]
        for r in L:
            for c in r['cols'][i]:
                if c[1]<0.4: continue
                for t in tracks:
                    dt=r['t']-t[-1][0]
                    if 0<dt<=1.1 and 1.0<=(c[0]-t[-1][1][0])/dt<=9.5: t.append((r['t'],c)); break
                else: tracks.append([(r['t'],c)])
        print(p,'x',xs[i])
        for t in tracks:
            if max(c[1] for _,c in t)<1.0 or len(t)<8: continue
            out=[]; lastk=None
            for tt,c in t:
                k=20*round(-c[0]/20)
                if k!=lastk: out.append(f"{k}:{c[1]:.2f}/{c[3]:.0f}{'w' if c[5]>0.1 else ''}"); lastk=k
            print('   ',' '.join(out))
