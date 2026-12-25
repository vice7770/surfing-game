"""when.py: when the surfers are lost and how light the feet get while the lean is deep. New rise, Big. The nine fresh seas, then the nine older ones (later/). Run in the folder that holds the rides."""
import json,glob
from statistics import median
def rides(files,want):
    out=[]
    for f in files:
        rows={}
        for l in open(f):
            if '"kind":"p"' in l or '"kind": "p"' in l:
                d=json.loads(l)
                if want(d['style']): rows.setdefault((d['wave'],d['style']),[]).append(d['p'])
            elif 'control' in l[:40]: d=json.loads(l); I={c:i for i,c in enumerate(d['cols'])}
            elif '"end"' in l[:20]:
                d=json.loads(l)
                if d['stand'] is None or not want(d['style']): continue
                t=[x for x in (None if d['fell'] is None else d['fell']-d['stand'], d['lost']) if x is not None]; out.append((f,d['wave'],d['style'],min(t) if t else 99,rows.get((d['wave'],d['style']),[]),I))
    return out
def tell(name,R,stick):
    if not R: print(name,'none'); return
    s=[(r[3]-stick(r[2])) for r in R]; low=[]; swing=[]
    for f,w,h,e,p,I in R:
        t0=stick(h); v=[q[I['load']] for q in p if t0+.6<=q[0]<=min(e-.3,t0+2.5) and q[I['load']] is not None and q[I['lean']] is not None and abs(q[I['lean']])>25]
        if len(v)>=5: low.append(min(v)); swing.append(max(v)-min(v))
    print(f"{name:44s} {len(R):4d} rides; down, in 100, by 1, 1.5, 2, 3, 3.4 s after the stick: "+', '.join(f'{100*sum(x<k for x in s)/len(s):3.0f}' for k in(1,1.5,2,3,3.4))+f"; while the lean is over 25 deg: lightest feet {median(low):.2f}, swing {median(swing):.2f} ({len(low)} rides)")
new=sorted(glob.glob('pulse/B1?.jsonl')); R=rides(new,lambda h: h[0] in 'ab' and h.endswith('+path')); st=lambda h: float(h[1:4]); ph=lambda h: h[5:-5]
print('nine fresh seas')
tell('R2 left alone after the stick',[r for r in R if ph(r[2])=='off'],st); tell('R2 held on',[r for r in R if ph(r[2])=='on'],st)
tell('pulses, all but the next',[r for r in R if ph(r[2]) not in('on','off','u0.1')],st); tell('let go 0.1 s after the stick',[r for r in R if ph(r[2])=='u0.1'],st)
R=rides(sorted(glob.glob('later/B*.jsonl')),lambda h: h.endswith('+path') and h.split('-')[1][:-5] in('1.1','1.2','1.3','1.4','1.5','1.6')); st=lambda h: float(h.split('-')[1][:-5])
print('nine older seas, the stick at 1.1 to 1.6 s')
for k,n in(('l2','L2 alone'),('p3i','pump, R2 from 0.3 s'),('p6r','slow pump, R2 from 0.6 s')): tell(n,[r for r in R if r[2].split('-')[0]==k],st)
R=rides(sorted(glob.glob('later/M*.jsonl')),lambda h: h.endswith('+path') and h.split('-')[1][:-5] in('1.1','1.2','1.3','1.4','1.5','1.6'))
print('Medium, the same')
for k,n in(('l2','L2 alone'),('p3i','pump, R2 from 0.3 s'),('p6r','slow pump, R2 from 0.6 s')): tell(n,[r for r in R if r[2].split('-')[0]==k],st)
