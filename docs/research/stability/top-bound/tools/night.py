"""What the new waves say (README, "New waves"): how each hand arrives and what the movements do there.
usage: night.py <top-night.jsonl.gz, or the folder of night.sh>"""
import collections,glob,gzip,json,os,sys
import numpy as np
L=[]; TURN=[]
F=[sys.argv[1]] if sys.argv[1].endswith('.gz') else sorted(glob.glob(os.path.join(sys.argv[1],'*.jsonl')))
for f in F:
    D=[json.loads(x) for x in (gzip.open(f,'rt') if f.endswith('.gz') else open(f)) if x.strip()]; sea='?'
    for d in D:
        if d['kind']=='sea': sea=f"{d['swell']}{d['seed']}"
        if d['kind'] in('part','waves','end'): print(sea,{k:v for k,v in d.items() if k!='kind'})
        if d['kind'] in('low','never'):
            w,at,b,st,dur,push=d['name'].split('|'); L.append(dict(d,sea=sea,wave=w,at=at,b=float(b[1:]),st=st,dur=float(dur),push=float(push),here=d['kind']=='low'))
        if d['kind']=='turn': TURN.append(dict(d,sea=sea,wave=d['name'].split('|')[0]))
up=lambda r: r['here'] and abs(r['deck'])<=30 and abs(r['body'])<=40 and (r.get('fell') is None or r['fell']>r['t']+.15)
def row(nm,S):
    u=[r for r in S if up(r)]; g=[r for r in S if r.get('good')]
    print(f"{nm:34s} {len(S):5d} | upright {len(u):4d} | pointed 14 to 42 below {sum(-42<=r['above']<-14 for r in u):4d} | 5.3 m/s or more {sum(r['through']>=5.3 for r in u):4d} | both {len(g):4d} = {100*len(g)/max(1,len(S)):3.0f} of 100 | speed {np.median([r['through'] for r in u]) if u else float('nan'):.1f} | on the slope {np.median([r['slope'] for r in u]) if u else float('nan'):.2f} s, with the stick {np.median([r['turn'] for r in u]) if u else float('nan'):.2f}")
row('all',L)
for k,nm in(('wave','wave'),('at','place'),('st','legs'),('push','stick'),('b','stick, s after the stand'),('dur','held, s')):
    print()
    for v in sorted({r[k] for r in L},key=str): row(f'{nm} {v}',[r for r in L if r[k]==v])
print('\nthe best hands over all waves'); by=collections.defaultdict(list)
for r in L: by[(r['b'],r['dur'],r['st'],r['push'])].append(r)
for k,v in sorted(by.items(),key=lambda x:-sum(bool(r.get('good')) for r in x[1]))[:12]: row(f'stick {k[0]} held {k[1]} {k[2]} x{k[3]:g}',v)
print('\nthe movements where the arrival is fast and well pointed')
for m in dict.fromkeys(t['by'] for t in TURN):
    S=[t for t in TURN if t['by']==m]; print(f"{m}: {len(S)} arrivals; real in at least half of the rides on {sum(2*t['real']>=t['of'] for t in S)}, at least once on {sum(t['real']>0 for t in S)}; rides real {sum(t['real'] for t in S)} of {sum(t['of'] for t in S)}, whole {sum(t['whole'] for t in S)}")
one=collections.defaultdict(float)
for t in TURN: one[t['name']]=max(one[t['name']],t['real']/t['of'])
print(f"by the better of them: {sum(v>=.5 for v in one.values())} of {len(one)} arrivals hold")
