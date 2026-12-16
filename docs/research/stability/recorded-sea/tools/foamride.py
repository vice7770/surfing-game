"""foamride.py <sea> <wave> <script ending> <root/arm> [<root/arm> …]: one ride a tick row each 0.1 s in the last 2 s before the fall (or around the hit), side by side. + = toward the wave (line side)."""
import json,sys,math
sea,wave,scr=sys.argv[1],int(sys.argv[2]),sys.argv[3]
F=float(__import__('os').environ.get('A','-1.6')); T=float(__import__('os').environ.get('B','0.1')); AT=__import__('os').environ.get('AT')
for root in sys.argv[4:]:
    K=[];f=None
    for l in open(f'rs/runs/{root}/U/big_s{sea}.jsonl'):
        if scr not in l[:200] and '"summary"' not in l: continue
        d=json.loads(l)
        if d.get('wave')!=wave or not d.get('script','').endswith(scr): continue
        if d['kind']=='km': K.append(d)
        if d['kind']=='summary': f=d.get('fellAfterStand'); cause=d.get('cause')
    s=1 if scr.endswith('L') else -1
    end=float(AT) if AT else (f if f else K[-1]['n']/60)
    print(f"== {root} sea {sea} wave {wave} {scr}: down at {f} {cause}")
    print("    t |  edge  way  thick | v     yaw | lean  aim  asked? believed | roll aim  bel | turn  bel | slide  bel | ankle trunk | push presses | board→beach water→beach")
    for r in K:
        t=r['n']/60
        if t<end+F or t>end+T or r['n']%6: continue
        x=[-s*q*57.3 for q in r['x'][:8]]; h=[-s*q*57.3 for q in r['xh'][:8]]; a=[-s*q*57.3 for q in r['rx'][:8]]
        e=r['ed']; w=r['w']
        print(f"  {t:4.2f} | {e[0]:5.2f} {s*e[1]:5.0f} {e[2]*100:5.1f} | {r['v']:4.1f} {w[20]*57.3:5.0f} | {x[2]:5.1f} {a[2]:5.1f}        {h[2]:6.1f} | {x[0]:5.1f} {a[0]:5.1f} {h[0]:5.1f} | {x[4]:5.0f} {h[4]:5.0f} | {x[5]:5.1f} {h[5]:5.1f} | {-s*r['u'][0]*57.3:5.1f} {-s*r['u'][1]:5.0f} | {r['ct'][0]:4.2f} {s*r['ct'][2]*100:5.1f} | {w[11]:5.2f} {w[13]:5.2f}")
