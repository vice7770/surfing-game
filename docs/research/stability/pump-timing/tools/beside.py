"""beside.py: told beside the lines, for the new rise: the hands of one kind together, by the wave. Run in the folder that holds pulse/."""
import json
from statistics import median
R=[]
for n in range(10,19):
    rows={}
    for l in open(f'pulse/B{n}.jsonl'):
        d=json.loads(l)
        if d['kind']=='control': col=d['cols']; I={c:i for i,c in enumerate(col)}
        elif d['kind']=='p': rows.setdefault((d['wave'],d['style']),[]).append(d['p'])
        elif d['kind']=='end' and d['stand'] is not None and d['style'][0] in 'abc' and d['style'].endswith('+path'):
            t=[x for x in (None if d['fell'] is None else d['fell']-d['stand'], d['lost']) if x is not None]; h=d['style'][:-5]; stick,phase=h[1:].split('-')
            R.append(dict(w=(n,d['wave']),beat=h[0],s=float(stick),ph=phase,end=min(t) if t else 99,p=rows.get((d['wave'],d['style']),[])))
W=sorted({r['w'] for r in R})
def one(r):
    s,p=r['s'],[q for q in r['p'] if q[0]<=r['end']]; at=lambda t: next((q for q in p if abs(q[0]-t)<=.026),None); a=at(s); o={}
    o['down']=100.*(r['end']<s+4); n0=a[I['nose']] if a else None
    o['turn']=100.*any(q[I['nose']] is not None and n0 is not None and q[I['nose']]-n0>=45 and r['end']>q[0]+.5 for q in p if q[0]>=s)
    b=at(s+1); o['nose']=b[I['nose']]-n0 if b and a and b[I['nose']] is not None else None
    c=at(s+2); o['v']=c[I['throughWater']] if c else None; o['g']=c[I['v']] if c else None
    L=[(q[I['load']],q[0]-s) for q in p if s<=q[0]<=s+1 and q[I['load']] is not None]; o['light']=min(L)[0] if L else None; o['when']=min(L)[1] if L else None
    M=[(q[I['reserve']]) for q in p if s<=q[0]<=s+2 and q[I['reserve']] is not None]; o['bar']=min(M) if M else None
    return o
for r in R: r.update(one(r))
G=(('R2 left off after the stick',lambda r:r['ph']=='off'),('R2 held to the end',lambda r:r['ph']=='on'),('a and b: let go before the stick',lambda r:r['beat'] in 'ab' and r['ph'][0]=='g'),('a and b: pressed again before it',lambda r:r['beat'] in 'ab' and r['ph'][0]=='d'),('a: let go 0.3, 0.5 s after it',lambda r:r['beat']=='a' and r['ph'] in('u0.3','u0.5')),('a: let go 0.1 s after it',lambda r:r['beat']=='a' and r['ph']=='u0.1'),('c: let go 0.1 s after it',lambda r:r['beat']=='c' and r['ph']=='u0.1'))
print('means of',len(W),'waves; nose and speeds: middle wave of those with a surfer up then')
print(f"{'':34s} down/100  finished/100  nose after 1 s  water m/s at 2 s  ground m/s at 2 s  lightest feet, at s after the stick  lowest bar 2 s")
for name,f in G:
    v={k:[] for k in('down','turn','nose','v','g','light','when','bar')}
    for w in W:
        q=[r for r in R if r['w']==w and f(r)]
        for k in v:
            x=[r[k] for r in q if r[k] is not None]
            if x: v[k].append(sum(x)/len(x))
    m=lambda k: sum(v[k])/len(v[k]); print(f"{name:34s} {m('down'):6.1f}   {m('turn'):6.1f}        {median(v['nose']):5.1f} ({len(v['nose'])})     {median(v['v']):5.2f} ({len(v['v'])})      {median(v['g']):5.2f}            {median(v['light']):.2f}, {median(v['when']):.2f}                 {median(v['bar']):.2f}")
