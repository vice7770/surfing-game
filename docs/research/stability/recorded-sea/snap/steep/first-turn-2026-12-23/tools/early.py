"""How the first turn's early falls happen (stick at 0.2 s): the feet at the sole's edge, the load under them, the board's roll against the body's lean."""
import json,sys,collections,statistics as st
A=[]
for f in sys.argv[1:]:
    seed=int(''.join(c for c in f.split('/')[-1] if c.isdigit())); name=f.split('/')[-1]
    for l in open(f):
        r=json.loads(l); r['seed']=seed; r['file']=name
        if r['kind']=='approach' and r['plan'] and r['end']!='cut off' and r['plan'].get('push')!=0 and r['plan']['t0']==.2: A.append(r)
kinds=collections.defaultdict(collections.Counter); ex=collections.defaultdict(list)
for r in A:
    s=r['plan'].get('stance') or 'R2'; d=r['plan']['dir']; c=r['climb']
    if r['end']!='fell' or r['up']>=2.5: kinds[s]['up past 2.5 s']+=1; continue
    e=c[-1]; into=e[4]*d>0; last=c[max(0,len(c)-9):]                      # the last 0.6 s or so
    edge=sum(abs(x[14])>=.125 for x in last)>=2; light=min(x[15] for x in last)<.6; slow=e[2]<5
    before=r['up']<.6
    k='before the turn' if before else ('slow board' if slow else ('into the wave' if into else 'away')+(', sole edge' if edge else '')+(', light feet' if light else ''))
    kinds[s][k]+=1; ex[k].append((s,r['file'],r['wave'],r['x'],d,r['up'],e[2],e[4]*d,e[16]*d,e[13]))
for s in kinds: print(s,sum(kinds[s].values()),dict(kinds[s].most_common()))
for k in ex: print(k,len(ex[k]),'e.g.',ex[k][:4])
