"""nosetable.py: section 33's table out of the final rule's runs (ps45*) and section 32's rule on the same starts (ps41*)."""
import json,glob,statistics as st
AT=[0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1,1.2,1.5,2,2.5]
def load(runs):
    G={}
    for r in runs:
        for f in sorted(glob.glob(r+'/Pf/V/*_s*.jsonl')):
            for l in open(f):
                if '"press"' not in l[:20]: continue
                d=json.loads(l)
                if d['rows'] and d['rows'][0] and d['rows'][0][6]>=.25: G.setdefault((r[4:],f.split('/')[-1],d['script'],d['wave']),{})[d['id']]=d
    return G
up=lambda r: r['fell'] is None or r['fell']>2
def nose(g,i):
    v=[x[i]['rows'][0][0]-x[i]['rows'][10][0] for x in g if len(x[i]['rows'])>10 and x[i]['rows'][10]]; return st.median(v) if v else float('nan')
T=[('straight Big 1, 3, 4, 5',''),('curved Big 2, 6, 8, 10','c'),('Medium 1, 3','m'),('Practice 1, 2','p')]
A=0; tot={}
for name,k in T:
    a,b=load(['ps48'+k]),load(['ps41'+k]); K=[x for x in a if x in b]
    same=sum(a[x][s+'0']['rows']==b[x][s+'0']['rows'] for x in K for s in 'Ckt' if s+'0' in a[x] and s+'0' in b[x])
    print(name,len(a),len(b),'common',len(K),'the same unpressed rides',same,'of',3*len(K))
    for s,n in (('C','Compress'),('k','Crouch'),('t','standing tall')):
        need=[s+i for i in ('0','F4','FT','x4','xT')]; g=[{**b[x],**a[x]} for x in K]; g=[x for x in g if all(i in x for i in need)]
        c=lambda i: sum(up(x[s+i]) for x in g); lost=lambda i: sum(up(x[s+'0']) and not up(x[s+i]) for x in g); won=lambda i: sum(up(x[s+i]) and not up(x[s+'0']) for x in g)
        print(f"| {n} | {len(g)} | {c('0')} | {c('x4')} | {c('xT')} | {c('F4')} | {c('FT')} ({lost('FT')}, {won('FT')}) | {nose(g,s+'0'):.0f} / {nose(g,s+'x4'):.0f} / {nose(g,s+'FT'):.0f}° |")
        for i in ('0','F4','FT','x4','xT'): tot[i]=tot.get(i,0)+c(i)
        tot['n']=tot.get('n',0)+len(g); tot['lost']=tot.get('lost',0)+lost('FT'); tot['won']=tot.get('won',0)+won('FT'); tot['lost4']=tot.get('lost4',0)+lost('F4'); tot['won4']=tot.get('won4',0)+won('F4')
print(tot)
