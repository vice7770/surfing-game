"""presstrim.py <run/arm>… (from the runs' folder): a press with the right stick held back or forward (press-trim.json, press-trim-straight.json): for every stance and press, how many of the same starts (a reserve of 0.25 or more at the order) are up 2 s later,
which of the stick alone's are lost and won, how far back the surfer's middle gets (m behind the middle of the feet: median and furthest over the first 1.2 s of those still up then), and the nose's turn after 1 s."""
import json,glob,sys,statistics as st
AT=[0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1,1.2,1.5,2,2.5]; FEET=None
G={}
for root in sys.argv[1:]:
    for f in sorted(glob.glob(root+'/V/big_s*.jsonl')):
        for l in open(f):
            if '"press"' not in l[:20]: continue
            r=json.loads(l)
            if r['rows'] and r['rows'][0] and r['rows'][0][6]>=.25: G.setdefault((root,f[-8:],r['script'],r['wave']),{})[r['id']]=r
ids=[]
for g in G.values():
    for i in g:
        if i not in ids: ids.append(i)
full=[g for g in G.values() if all(i in g for i in ids)]
up=lambda r: r['fell'] is None or r['fell']>2
print(len(G),'starts,',len(full),'with every press')
mid=st.median(r['rows'][0][9] for g in full for r in [g[ids[0]]])
print('the body at the order, m from the tail (median):',round(mid,3))
for n,name in (('C','Compress'),('k','Crouch'),('t','standing tall')):
    b=n+'0'
    if b not in ids: continue
    print(name)
    for i in [x for x in ids if x[0]==n]:
        R=[g[i] for g in full]; B=[g[b] for g in full]
        back=[0.615-min(q[9] for q in r['rows'][:12] if q) for r in R if all(r['rows'][:12]) and len(r['rows'])>=12]
        nose=[r['rows'][0][0]-r['rows'][10][0] for r in R if len(r['rows'])>10 and r['rows'][10]]
        print(f"  {i:7s} up {sum(map(up,R)):3d} of {len(R)} | lost {sum(up(x) and not up(y) for x,y in zip(B,R)):2d}, won {sum(up(y) and not up(x) for x,y in zip(B,R)):2d} | furthest back {st.median(back) if back else 0:.2f} (most {max(back) if back else 0:.2f}) | nose after 1 s {st.median(nose) if nose else 0:5.1f}")
