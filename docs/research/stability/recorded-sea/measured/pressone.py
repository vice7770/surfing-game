"""pressone.py <run/arm> <size> <id> [most rides]: ride by ride, the rows of one press: nose and ways as degrees turned since the order."""
import json,glob,sys
AT=[0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1,1.2,1.5,2,2.5]
C=['h','way','through','v','b','r','q','fin','back','body','tw','fold','load','own','vb','up','aim','plan','ank','twi','ahead']
root,size,i=sys.argv[1:4]; most=int(sys.argv[4]) if len(sys.argv)>4 else 99; n=0
show=['ahead','h','way','own','aim','plan','b','r','ank','twi','tw','fin','v','vb','load','body','back','up','q']
for f in sorted(glob.glob(f'{root}/V/big_s*.jsonl')):
    for l in open(f):
        if '"press"' not in l[:20]: continue
        r=json.loads(l)
        if r['id']!=i or f'-{size}-' not in r['script'].split('surf')[1][:12] or not r['rows'] or not r['rows'][0] or r['rows'][0][6]<0.25: continue
        n+=1
        if n>most: sys.exit()
        R=[x for x in r['rows'] if x]
        print(f"--- {f.split('big_')[1][:-6]} wave {r['wave']} {'L' if 'L' in r['script'] else 'R'} nose {R[0][0]:.0f} fell {r['fell']} {r['cause'] if r['fell'] else ''}")
        print('     '+''.join(f'{t:6}' for t in AT[:len(R)]))
        for c in show:
            k=C.index(c); print(f'{c:5}'+''.join(f"{(R[0][k]-x[k]) if c in('h','way','own') else (x[k] if x[k] is not None else float('nan')):6.{0 if c in('h','way','own','b','r','fin','tw','up','aim','plan','ank','twi') else 1 if c in('v','vb','ahead') else 2}f}" for x in R))
