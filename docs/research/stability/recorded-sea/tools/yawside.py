"""yawside.py <root/arm> <sea> <wave> <from> <to>: who twists the board, by source, N·m, in the two mirrored rides; the second with its signs turned. And the difference."""
import json,sys,math
p,s,w,t0,t1=sys.argv[1],sys.argv[2],int(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5]); V={}
for l in open(f'rs/runs/{p}/T1/big_s{s}.jsonl'):
    d=json.loads(l)
    if d.get('wave')==w and d['kind']=='km': V.setdefault(d['script'].split(':')[-1],{})[d['n']]=d
K=['pressure','addedMass','radiation','buoyancy','friction','fins','rails','suction','gyro','rider','total']
print('   t   | turn/s        | '+' | '.join(f'{k[:9]:^13}' for k in K))
for n in range(int(round(t0*60))-60,int(round(t1*60))-59):
    a,b=V.get('rev',{}).get(n),V.get('revR',{}).get(n)
    if a and b:
        print(f"{(n+60)/60:6.3f} | {math.degrees(-a['x'][4]):6.1f} {math.degrees(b['x'][4]):6.1f} | "+' | '.join(f"{a['y'].get(k,0):6.1f} {-b['y'].get(k,0):6.1f}" for k in K))
