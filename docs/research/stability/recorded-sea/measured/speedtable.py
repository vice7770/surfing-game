"""speedtable.py <new run> <old run>: section 34's table, the press with the plan's ordinary prices and the speed limit (<new>, <new>c, <new>m, <new>p) beside section 33's rule (<old>, ...) on the same starts.
Up two seconds after the order, lost and won against nothing pressed, and the nose's turn after 0.6 and 1 s over the starts still up then in every column."""
import json,glob,statistics as st,sys
def load(run):
    G={}
    for f in sorted(glob.glob(run+'/Pf/V/*_s*.jsonl')):
        for l in open(f):
            if '"press"' not in l[:20]: continue
            d=json.loads(l)
            if d['rows'] and d['rows'][0] and d['rows'][0][6]>=.25: G.setdefault((f.split('/')[-1],d['script'],d['wave']),{})[d['id']]=d
    return G
up=lambda r,t=2: r['fell'] is None or r['fell']>t
def turned(r,k): return r['rows'][0][0]-r['rows'][k][0] if len(r['rows'])>k and r['rows'][k] else None
tot={}
for name,k in (('straight Big 1, 3, 4, 5',''),('curved Big 2, 6, 8, 10','c'),('Medium 1, 3','m'),('Practice 1, 2','p')):
    a,b=load(sys.argv[1]+k),load(sys.argv[2]+k); K=[x for x in a if x in b]
    same=sum(a[x][s+'0']['rows']==b[x][s+'0']['rows'] for x in K for s in 'Ckt' if s+'0' in a[x] and s+'0' in b[x])
    print(name,len(a),len(b),'common',len(K),'the same unpressed rides',same)
    for s,n in (('C','Compress'),('k','Crouch'),('t','standing tall')):
        g=[(a[x],b[x]) for x in K if all(s+i in a[x] and s+i in b[x] for i in ('0','F4','FT'))]
        c=lambda j,i: sum(up(x[j][s+i]) for x in g); lw=lambda j,i: f"({sum(up(x[0][s+'0']) and not up(x[j][s+i]) for x in g)}, {sum(up(x[j][s+i]) and not up(x[0][s+'0']) for x in g)})"
        w=[x for x in g if all(up(x[j][s+i],1) for j,i in ((0,'0'),(0,'F4'),(1,'F4')))]
        m=lambda j,i,k: st.median([v for v in (turned(x[j][s+i],k) for x in w) if v is not None])
        print(f"| {n} | {len(g)} | {c(0,'0')} | {c(1,'F4')} | {c(1,'FT')} | {c(0,'F4')} {lw(0,'F4')} | {c(0,'FT')} {lw(0,'FT')} | {m(0,'0',6):.0f} / {m(1,'F4',6):.0f} / {m(0,'F4',6):.0f}° | {m(0,'0',10):.0f} / {m(1,'F4',10):.0f} / {m(0,'F4',10):.0f}° |")
        for q,j,i in (('n0',0,'0'),('old4',1,'F4'),('oldT',1,'FT'),('new4',0,'F4'),('newT',0,'FT')): tot[q]=tot.get(q,0)+c(j,i)
        tot['n']=tot.get('n',0)+len(g)
        for q,i in (('4','F4'),('T','FT')):
            tot['lost'+q]=tot.get('lost'+q,0)+sum(up(x[0][s+'0']) and not up(x[0][s+i]) for x in g); tot['won'+q]=tot.get('won'+q,0)+sum(up(x[0][s+i]) and not up(x[0][s+'0']) for x in g)
print(tot)
a,b=load(sys.argv[1]),load(sys.argv[2])
for s,n in (('C','Compress'),('k','Crouch'),('t','standing tall')):
    out=[]
    for i in ('F3','F6','r','Fr','b2','G2','b4','G4'):
        g=[(a[x],b[x]) for x in a if x in b and s+'0' in a[x] and s+i in a[x]]
        out.append(f"{i}: {sum(up(x[0][s+i]) for x in g)}"+(f" (old {sum(up(x[1][s+i]) for x in g if s+i in x[1])})" if sum(s+i in x[1] for x in g) else '')+f" of {len(g)}")
    print(n,'nothing',sum(up(a[x][s+'0']) for x in a if s+'0' in a[x]),'|',' | '.join(out))
