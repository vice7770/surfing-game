"""foam.py <root/arm> <seas> [back seconds] [step]: the steering surfer's short recordings, the last second before each fall: the water's own speed under the board
(shoreward and along the beach), the board's speed over the ground and through the water, the water's slope, the lean and the roll.
Recorded fields (pulse.ts worldOf): 3..5 the body's velocity, 9..11 the board's, 12..13 the water's flow x z, 14..16 the water's up, 20 heading, 21 pitch. """
import json,sys,math
root=sys.argv[1]; back=float(sys.argv[3]) if len(sys.argv)>3 else 1.2; step=float(sys.argv[4]) if len(sys.argv)>4 else .15
deg=math.degrees
for s in sys.argv[2].split(','):
    D={}
    for l in open(f'rs/runs/{root}/U/big_s{s}.jsonl'):
        d=json.loads(l)
        if d['kind'] in('km','ride','summary'): D.setdefault((d['wave'],d['script']),{}).setdefault(d['kind'],[]).append(d)
    for (w,sc),v in D.items():
        S=v['summary'][0]; K=v.get('km',[])
        f=S.get('fellAfterStand'); 
        if f is None or f>=8 or not K: continue
        sp=[k['v'] for k in K]; t0=f-len(K)/60
        v5=sp[max(0,len(K)-31)]
        tag='FAST' if v5>=6 else '%.1f'%v5
        if f<2: tag+=' early'
        if v5<6: print(s,w,sc[7:],'fell %.2f s'%f,S.get('cause'),'speed half a second before: %s'%tag); continue
        print(s,w,sc[7:],'fell %.2f s'%f,S.get('cause'),tag)
        n=len(K); i0=max(0,n-int(back*60)); 
        for i in list(range(i0,n-1,int(step*60)))+[n-1]:
            k=K[i]; W=k['w']; up=W[14:17]; sl=deg(math.acos(max(-1,min(1,up[1])))); fx,fz=W[12],W[13]
            print('   -%.2f s: water x %5.1f z %5.1f | board ground %4.1f, through water %4.1f | slope %4.1f (up x %5.2f z %5.2f) | heading %4.0f pitch %4.0f | state %s'%((n-1-i)/60,fx,fz,math.hypot(W[9],W[11]),k['v'],sl,up[0],up[2],deg(W[20]),deg(W[21]),' '.join('%5.1f'%deg(q) for q in k['x'][:4])))
