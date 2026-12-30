# TF=<folder of the runs' folders> python ankle.py [folder tag]: what the balance orders of the ankles on the way into the lean, what that would be on firm ground, and what reaches the deck (middle of the hands, + outside, mm by 716 N)
import sys,json,numpy as np,statistics as S,os
N=os.environ['TF']+'/'; WHO=sys.argv[1:3] if len(sys.argv)>2 else ['wetrail','a']
def run(folder,tag,seas):
    R=[]
    for s in seas:
        p=f'{N}{folder}/runs/{tag}-{s}'; ls=[json.loads(l) for l in open(p+'.jsonl') if l.strip()]; cols=next(d['columns'] for d in ls if d.get('kind')=='sea'); C={k:i for i,k in enumerate(cols)}; m=np.memmap(p+'.f32',dtype=np.float32,mode='r').reshape(-1,len(cols))
        for d in ls:
            if d.get('kind')!='ride' or not d['name'].startswith('count') or ' fin' not in d['name']: continue
            q=np.array(m[d['at']:d['at']+d['count']],float); on=np.abs(q[:,C['stick']])>.001; a=int(np.argmax(on))
            if not on.any() or a+40>len(q) or abs(q[a,C['bank']])>10: continue
            w=np.sign(q[a+36,C['bank']]); b,r,o,k,c,L=(q[a:a+36,C[x]] for x in ('bank','roll','sentAnkle','ankleRest','copx','load')); rel=np.radians(b-r); dr=np.gradient(rel,1/60)
            stiff=800*(rel-np.radians(k)); damp=(80+800/240)*dr
            R.append(dict(order=w*o,rest=w*k,firm=w*800*np.radians(o)/716*1000,spring=-w*stiff/(716*L)*1000,damp=-w*damp/(716*L)*1000,deck=-w*np.sign(1)*c*1000*SG,roll=w*r,body=w*b,rate=w*np.gradient(r,1/60)))
    return R
SG=1
R=run(*WHO,['m1','m2','m3'])
# the column's own sign: at half a second the feet press inside
SG=-1 if S.median(r['deck'][30] for r in R)>0 else 1
for nm,seas in (('Medium',['m1','m2','m3']),('Big',['b1','b2','b3'])):
    R=run(*WHO,seas); print(nm,len(R),'hands, test version; + outside for the feet, + into the turn for roll and body')
    print('   s     order deg  if on firm ground mm | spring mm  damping mm  sum | on the deck mm | board roll  its rate  body')
    for i in (0,1,2,3,4,5,6,7,8,9,10,12,15,18):
        g=lambda k:S.median(r[k][i] for r in R); print(f"   {i/60:.2f} {g('order'):9.1f} {g('firm'):12.0f} {'':10s} | {g('spring'):7.0f} {g('damp'):9.0f} {S.median(r['spring'][i]+r['damp'][i] for r in R):7.0f} | {g('deck'):9.0f} {'':5s} | {g('roll'):7.1f} {g('rate'):8.0f} {g('body'):7.1f}")
