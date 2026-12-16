"""lost.py <groups> <seas> <label=root/arm>...: rides that last 8 s with the first arm and not with the others (by the ride's own fall time), and the newly lasting; each lost ride with when, the cause, the turn and the speed"""
import json,sys,os
gs=sys.argv[1].split(','); seas=sys.argv[2].split(','); arms=[a.split('=') for a in sys.argv[3:]]
def read(p):
    S={};R={}
    for g in gs:
        for s in seas:
            f=f'{p}/{g}/big_s{s}.jsonl'
            if not os.path.exists(f): continue
            for l in open(f):
                if 'fellAfterStand' in l:
                    d=json.loads(l); S[(int(s),d['wave'],g,d['script'].split(':',1)[1])]=d
                elif '"ride"' in l[:20]:
                    d=json.loads(l); R[(int(s),d['wave'],g,d['script'].split(':',1)[1])]=d
    return S,R
D={n:read(p) for n,p in arms}; base=arms[0][0]
ok=lambda n,x: D[n][0][x].get('fellAfterStand') is None or D[n][0][x]['fellAfterStand']>=8
keys=[x for x in D[base][1] if all(x in D[n][1] and x in D[n][0] for n,_ in arms) and len(D[base][1][x]['v'])>36 and D[base][1][x]['v'][36]>=4.5]
last=[x for x in keys if ok(base,x)]
print(f'{len(keys)} rides, {len(last)} last with {base}')
for n,_ in arms[1:]:
    lo=[x for x in last if not ok(n,x)]
    print(f'{n}: lasting {sum(ok(n,x) for x in keys)}, lost {len(lo)}, newly {sum(not ok(base,x) and ok(n,x) for x in keys)}')
    for x in lo:
        d=D[n][1][x]; b=D[base][1][x]; i=min(len(d['v']),len(b['v']))-1
        print('   ',x,f"down {D[n][0][x]['fellAfterStand']:.2f} s ({D[n][0][x].get('cause')}), {d['v'][i]:.1f} against {b['v'][i]:.1f} m/s, turned {abs(d['h'][i]-d['h'][60]):.0f} against {abs(b['h'][i]-b['h'][60]):.0f} deg")
