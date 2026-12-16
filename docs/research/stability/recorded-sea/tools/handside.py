"""handside.py <root/arm> <group> <sea> <wave> <scriptA> <scriptB> <from> <to>: the hand in the water in two mirrored rides: its side, its twist on the body (N·m, + = into the first turn's side), its load, the rider's twist on the board, the turn rate."""
import json,sys,math
deg=math.degrees
p,g,s,w,a,b=sys.argv[1:7]; t0,t1=float(sys.argv[7]),float(sys.argv[8]); V={}
for l in open(f'rs/runs/{p}/{g}/big_s{s}.jsonl'):
    d=json.loads(l)
    if d.get('wave')==int(w) and d['kind']=='km': V.setdefault(d['script'].split(':')[-1],{})[d['n']]=d
A,B=V[a],V[b]
print('   t   | hand side | hand twist N.m  | hand load N     | rider on board | without the hand | turn/s')
for n in range(int(round(t0*60))-60,int(round(t1*60))-59,2):
    if n not in A or n not in B: continue
    x,y=A[n],B[n]; ha,hb=x['hand'],y['hand']
    print(f"{(n+60)/60:6.3f} |  {ha[0]:+d}   {hb[0]:+d}  | {ha[1]:7.1f} {-hb[1]:7.1f} | {ha[2]+ha[3]:7.1f} {hb[2]+hb[3]:7.1f} | {x['y']['rider']:6.1f} {-y['y']['rider']:6.1f} | {x['y']['rider']-ha[1]:7.1f} {-(y['y']['rider']-hb[1]):7.1f} | {-deg(x['x'][4]):6.1f} {deg(y['x'][4]):6.1f}")
