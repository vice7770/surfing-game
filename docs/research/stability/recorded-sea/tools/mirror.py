"""mirror.py <root/arm> <sea> <wave> <from> <to>: the two mirrored rides' commands, aims and the rider's share of the board's turn; the second with its signs turned."""
import json,sys,math
deg=math.degrees
p,s,w,t0,t1=sys.argv[1],sys.argv[2],int(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5]); V={}
for l in open(f'rs/runs/{p}/T1/big_s{s}.jsonl'):
    d=json.loads(l)
    if d.get('wave')==w and d['kind']=='km': V.setdefault(d['script'].split(':')[-1],{})[d['n']]=d
A,B=V['rev'],V['revR']
print('   t   |  roll (deg)   |  lean (deg)   | turn/s (deg) | twist (deg)  | twist/s (deg) | ankle sent deg | trunk sent N.m | trunk raw      | rider on board | aim lean       | load N')
for n in range(int(round(t0*60))-60,int(round(t1*60))-59):
    if n not in A or n not in B: continue
    x,y=A[n],B[n]; f=lambda i,c=deg: f"{c(x['x'][i]):6.1f} {-c(y['x'][i]):6.1f}"
    one=lambda v:v
    print(f"{(n+60)/60:6.3f} | {f(0)} | {f(2)} | {f(4)} | {f(6)} | {f(7)} | {deg(x['u'][0]):6.2f} {-deg(y['u'][0]):6.2f} | {x['u'][1]:6.1f} {-y['u'][1]:6.1f} | {x['raw'][1]:6.1f} {-y['raw'][1]:6.1f} | {x['y']['rider']:6.1f} {-y['y']['rider']:6.1f} | {deg(x['rx'][2]):6.1f} {-deg(y['rx'][2]):6.1f} | {x['w'][18]:5.0f} {y['w'][18]:5.0f}")
