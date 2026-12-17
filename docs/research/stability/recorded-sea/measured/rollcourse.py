"""rollcourse.py <run/arm> <id lost> <id kept>: the starts a straight press loses and the plain ride keeps: how it goes, medians, every 0.1 s from the press. Signs: + toward the wave (the side of the old turn)."""
import json,glob,sys,statistics as st
run,a,b=sys.argv[1:4]; R={}; F={}
for f in sorted(glob.glob(run+'/V/big_s*.jsonl')):
    for l in open(f):
        d=json.loads(l)
        if d['kind']=='press': F[(f,d['script'],d['wave'],d['id'])]=d
        if d['kind']=='ride' and 'press' in d: R[(f,d['script'],d['wave'],d['press'])]=d
up=lambda r: r['fell'] is None or r['fell']>2
K=[k for k in F if k[3]==a and F[k]['rows'] and F[k]['rows'][0] and F[k]['rows'][0][6]>=.25 and k[:3]+(b,) in F]
L=[k for k in K if not up(F[k]) and up(F[k[:3]+(b,)])]; W=[k for k in K if up(F[k])]
print(len(K),'starts;',len(L),'lost by the press,',len(W),'kept; ride rows',len(R))
med=lambda v: st.median(v) if v else float('nan')
def show(name,keys):
    print(name,len(keys)); print('   t  | lean  roll  nose-up yaw/s slip back% | press at (cm) margin | ankle  twist aim | load | standing')
    for n in range(0,17):
        t=n*6; rows=[]
        for k in keys:
            d=R.get(k)
            if not d: continue
            i=t
            s=-F[k]['side']
            if 0<=i<len(d['b']): rows.append((s,d,i))
        if not rows: break
        g=lambda f: med([x for x in (f(s,d,i) for s,d,i in rows) if x is not None])
        print(f"  {t/60:3.1f} | {g(lambda s,d,i:s*d['b'][i]):5.1f} {g(lambda s,d,i:s*d['r'][i]):5.1f} {g(lambda s,d,i:d['bk'][i][5]):6.1f} {g(lambda s,d,i:s*d['bk'][i][4]):6.0f} {g(lambda s,d,i:s*d['bk'][i][2]):5.1f} {100*g(lambda s,d,i:d['bk'][i][0]):4.0f} | {100*g(lambda s,d,i:s*d['cp'][i][0]*(1 if d['b'][i]>=0 else -1)):5.1f} {g(lambda s,d,i:d['cp'][i][1]):5.2f} | {g(lambda s,d,i:s*d['an'][i]):5.1f} {g(lambda s,d,i:s*d['tw'][i]):5.0f} {g(lambda s,d,i:s*d['aim'][i][1] if d['aim'][i] else None):5.1f} | {g(lambda s,d,i:d['ld'][i]):4.2f} | {len(rows)}")
show('lost, with the press',L); show('the same starts, plain',[k[:3]+(b,) for k in L]); show('kept, with the press',W)
