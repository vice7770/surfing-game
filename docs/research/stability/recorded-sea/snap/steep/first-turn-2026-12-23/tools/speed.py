"""The first turn by the speed 0.6 s after the stick goes over: who falls within 2 s of it. By stance and by when it starts; and riding straight at the same speeds."""
import json,sys,collections
A=[]
for f in sys.argv[1:]:
    seed=int(''.join(c for c in f.split('/')[-1] if c.isdigit()))
    for l in open(f):
        r=json.loads(l); r['seed']=seed
        if r['kind']=='approach' and r['plan'] and r['end']!='cut off': A.append(r)
E=[0,8,9,10,11,12,14]
def cell(q,w=2.0):
    if not q: return '     -     '
    return f"{sum(r['end']=='fell' and r['up']<r['plan']['t0']+w for r in q):>3}/{len(q):<3}({len({(r['seed'],r['wave'],r['x']) for r in q})})".ljust(11)
print('fell within 2 s of the stick / turns (surfers), by the speed 0.6 s after the stick, m/s')
print(' '*22+''.join(f"{a}..{b}".ljust(11) for a,b in zip(E,E[1:])))
for s in (None,'L2','tall'):
    for t0 in ('straight',.2,.6,1.0,1.5):
        q=[r for r in A if r['plan'].get('stance')==s and ((t0=='straight' and r['plan'].get('push')==0) or (r['plan'].get('push')!=0 and r['plan']['t0']==t0))]
        row=collections.defaultdict(list)
        for r in q:
            t=r['plan']['t0']; i=round((t+.6)*10); c=r['climb']
            if len(c)-3<=round(t*10): continue                 # over before the stick
            v=c[min(i,len(c)-1)][2]
            for a,b in zip(E,E[1:]):
                if a<=v<b: row[a].append(r)
        print(f"{s or 'R2':>5} stick at {t0!s:<9}".ljust(22)+''.join(cell(row[a]) for a in E[:-1]))
