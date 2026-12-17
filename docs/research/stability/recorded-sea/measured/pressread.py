"""pressread.py <run>/<arm> [<size,size>] [<id,id>]: the presses of `press.ts` side by side, from their `press` rows (section 32).
For each press: how many starts, how many are still up 0.5, 1 and 2 s after the order to turn back; then medians over the starts still up at each time:
the nose's turn so far, deg (0.2 0.4 0.6 0.8 1.0 1.5 s); his own way's turn (0.6 1.0 1.5); the biggest angle of the centre fin to the water until 1 s (a slide is 18 or more);
his middle's place along the board, m from the tail (0.2 0.4 0.6; the fins are at 0.2, the back foot at 0.3); the back foot's share, %; his lean, deg (0.4 0.6 1.0); the speed, m/s (0 0.6 1.0 2.0)."""
import glob,json,statistics as st,sys
AT=[0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1,1.2,1.5,2,2.5]
C={n:i for i,n in enumerate(['h','way','through','v','b','r','q','fin','back','body','tw','fold','load'])}
root=sys.argv[1]; sizes=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2]!='-' else None; only=sys.argv[3].split(',') if len(sys.argv)>3 else None
rows={}
for f in sorted(glob.glob(f'{root}/V/big_s*.jsonl')):
    for l in open(f):
        if '"press"' not in l[:20]: continue
        r=json.loads(l); size=r['script'].split('surf')[1].split('-')[1]
        if sizes and size not in sizes: continue
        rows.setdefault((size,r['id']),[]).append((f,r))
def med(v): return st.median(v) if v else float('nan')
def g(rs,c,t):
    k=AT.index(t); return [r['rows'][k][C[c]] for _,r in rs if len(r['rows'])>k and r['rows'][k]]
def turn(rs,c,t):
    k=AT.index(t); return [r['rows'][0][C[c]]-r['rows'][k][C[c]] for _,r in rs if len(r['rows'])>k and r['rows'][k]]
print(f"{'size press':18s}  n  up .5/1/2 | nose .2  .4  .6  .8  1.0 1.5 | way .6 1.0 1.5 | fin | body .2  .4  .6 | back .2 .4 .6 | lean .4  .6 1.0 | v 0   .6  1.0  2.0")
for (size,i),rs in rows.items():
    if only and i not in only: continue
    up=[sum(1 for _,r in rs if r['fell'] is None or r['fell']>t) for t in (0.5,1,2)]
    fin=[max((abs(x[C['fin']]) for x in r['rows'][:11] if x),default=0) for _,r in rs]
    f=lambda v:f'{med(v):4.0f}'
    print(f"{size} {i:15s} {len(rs):2d}  {up[0]:2d}/{up[1]:2d}/{up[2]:2d} | {' '.join(f(turn(rs,'h',t)) for t in (0.2,0.4,0.6,0.8,1,1.5))} | {' '.join(f(turn(rs,'way',t)) for t in (0.6,1,1.5))} | {med(fin):3.0f} | {' '.join(f'{med(g(rs,chr(98)+chr(111)+chr(100)+chr(121),t)):.2f}' for t in (0.2,0.4,0.6))} | {' '.join(f'{100*med(g(rs,chr(98)+chr(97)+chr(99)+chr(107),t)):3.0f}' for t in (0.2,0.4,0.6))} | {' '.join(f(g(rs,'b',t)) for t in (0.4,0.6,1))} | {' '.join(f'{med(g(rs,chr(118),t)):4.1f}' for t in (0,0.6,1,2))}")
