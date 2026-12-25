"""lost15.py <folder>[,<folder>] <seas>: every ride of the second form's hands (L2 at the stand, the pump) that is down by 5 s with only one of the two, along the wave: run, wave, hands, when each went down, and the bar at its lowest up to 1.2 s after the stand"""
import json,sys,os,collections
DIRS=[d.rstrip('/')+'/' for d in sys.argv[1].split(',')]; lo,hi=[int(x) for x in sys.argv[2].split('-')]
only=sys.argv[3] if len(sys.argv)>3 else ''
def down(d):
    t=[]
    if d['fell'] is not None: t.append(d['fell']-d['stand'])
    if d['lost'] is not None: t.append(d['lost'])
    t=min(t) if t else 99
    return t if t<5 else None
tot=collections.Counter()
for sea in range(lo,hi+1):
    for size in 'MB':
        run=f'{size}{sea}n'
        for D in DIRS:
            f=f'{D}{run}.jsonl'
            if not os.path.exists(f): continue
            E={}
            for l in open(f):
                if '"kind":"end"' not in l: continue
                d=json.loads(l)
                if d.get('start',0)==0 and d['stand'] is not None: E[(d['wave'],d['style'])]=d
            for (w,s),a in sorted(E.items()):
                if s.endswith('+path') or (w,s+'+path') not in E: continue
                if s.startswith('r2') or s.startswith('none') or s[-2:-1].isdigit() and s[-1]=='t': continue
                b=E[(w,s+'+path')]; x,y=down(a),down(b)
                if (x is None)==(y is None): continue
                k='LOST' if x is None else 'saved'; tot[(k,s)]+=1
                if only and only!=k: continue
                print(f"{k:5} {run} wave {w:2} {s:9} stand {a['stand']:.2f} | today {'up' if x is None else f'{x:.2f} s'} | path {'up' if y is None else f'{y:.2f} s'} | cause {a.get('cause')} / {b.get('cause')} | {D.split('/')[-2]}")
rows=sorted({s for k,s in tot}); print('together:',{s:(tot[('saved',s)],tot[('LOST',s)]) for s in rows})
