"""check.py <folder>: did every hand do what REGISTRATION.md says? R2 as ordered at every row, L2 alone and the pumps after the turn the same ride until R2 first goes down, one surfer a wave, the game and address as named."""
import glob,json,os,re,sys
from collections import defaultdict,Counter
STICKS=['0.2','1','1.3']; bad=Counter(); deep=defaultdict(list); n=Counter(); same=Counter(); seen=set()
for f in sorted(glob.glob(os.path.join(sys.argv[1],'A*.jsonl')),key=lambda f:int(re.sub(r'\D','',os.path.basename(f)))):
    p=defaultdict(list); tu={}; en={}
    for l in open(f):
        d=json.loads(l); k=(d.get('wave'),d.get('style'))
        if d['kind']=='control': I={c:i for i,c in enumerate(d['cols'])}; seen.add((d.get('build'),d['swell'],len(d.get('address') or d.get('keys') or '')))
        elif d['kind']=='p': p[k].append((d['p'],d.get('r2')))
        elif d['kind']=='turned': tu[k]=d
        elif d['kind']=='end': en[k]=d
    # A ride that ends before the body is upright has no `turned` row; its let-go is then read from the rows (every 0.05 s), so R2 may come a row sooner than reckoned.
    for (w,h),e in en.items():
        if e['stand'] is None: continue
        m=re.match(r'^(l2|r2|p3i)-([\d.]+)(-after|-round)?$',h)
        if not m: continue
        kind,s,how=m[1],float(m[2]),m[3]; t=tu.get((w,h)) or {}; start=t.get('upright') if how=='-after' else t.get('round',next((q[0] for q,_ in p[w,h] if q[0]>=s and q[I['nose']]>=47),None)) if how=='-round' else None
        for q,r2 in p[w,h]:
            a=q[0]; lead=0.026 if t else 0.051  # a row stands for the step it is written at, the hand's moment is a step's too
            if r2 is None:   # the old hands don't write R2: their knees tell it (Crouch 0.195 m, with R2 0.30 m)
                if kind=='l2' and not how: deep[kind,False].append(q[I['depth']])
                elif kind=='p3i':
                    on=(0.3<=a<1.2) or (a>=1.5 and (a-1.5)%1.3<1); far=min(a-x for x in ([0.3,1.2,1.5] if a<1.5 else [1.5+1.3*int((a-1.5)/1.3),1.5+1.3*int((a-1.5)/1.3)+(1 if (a-1.5)%1.3>=1 else 0)]) if a>=x) if a>=0.3 else 0
                    if far>=0.2: deep[kind,on].append(q[I['depth']])
                elif kind=='r2' and a>=0.6: deep[kind,True].append(q[I['depth']])
                continue
            if kind=='l2' and not how: want=0; edge=False
            elif kind=='r2': want=1 if a>=0.2 else 0; edge=abs(a-0.2)<lead
            elif kind=='p3i': want=1 if (0.3<=a<1.2) or (a>=1.5 and (a-1.5)%1.3<1) else 0; edge=min(abs(a-0.3),abs(a-1.2),abs(a-1.5))<lead or (a>=1.5 and min((a-1.5)%1.3,abs((a-1.5)%1.3-1),1.3-(a-1.5)%1.3)<lead)
            else:
                want=0 if start is None or a<start else 1 if (a-start)%1.3<1 else 0; edge=start is not None and (abs(a-start)<lead or (a>start and min((a-start)%1.3,abs((a-start)%1.3-1),1.3-(a-start)%1.3)<lead))
            n[kind+(how or '')]+=1
            if not edge and (r2>0)!=bool(want): bad[kind+(how or '')]+=1
        if how:
            base=dict((q[0],q) for q,_ in p[w,f'l2-{m[2]}']); until=start if start is not None else 99
            same['rides beside L2 alone']+=1; d=[q[0] for q,_ in p[w,h] if q[0]<until-1e-9 and base.get(q[0])!=q]
            if d: same['differ before R2 goes down']+=1
            if start is None and (en[w,f'l2-{m[2]}']['fell'],en[w,f'l2-{m[2]}']['lost'])!=(e['fell'],e['lost']): same['no turn, but another end']+=1
print('rows by hand',dict(n)); print('rows with R2 otherwise than ordered',dict(bad) or 'none'); print(dict(same)); print('build, swell, address:',seen)
from statistics import median
print('knees bent in the middle row, m, 0.2 s and more after R2 changed:',{f"{k[0]} {'with' if k[1] else 'without'} R2":(round(median(v),3),len(v)) for k,v in sorted(deep.items())})
