"""green.py <folder with S-*.jsonl>: the search of order 22 part B read again for one thing: how much of the time up is ridden on the green face (white under a half where the board is). Rows are 0.05 s apart; read after the look."""
import glob,json,sys
S=sys.argv[1]+'/'; TODAY=('l2-','r2-','p2i-','p3i-','p6i-','p'); W={}
for p in sorted(glob.glob(S+'S-*.jsonl')):
    C=None
    for l in open(p,encoding='utf-8'):
        r=json.loads(l); k=r['kind']
        if k=='control': size,sea=r['swell'],r['seed']; C={c:i for i,c in enumerate(r.get('cols') or [])}; continue
        if k not in('p','end','best','stand'): continue
        w=W.setdefault((size,sea,r['wave']),{'p':{},'end':{},'best':[]})
        if k=='p': w['p'].setdefault(r['style'],[]).append(r['p'])
        elif k=='end': w['end'][r['style']]=r
        elif k=='best': w['best'].append(r)
wi=C['white'] if C and 'white' in C else 19
def green(rows,up): return sum(0.05 for r in rows if 0<r[0]<=up+1e-9 and (r[wi] or 0)<0.5)
def firstwhite(rows,up): return next((r[0] for r in rows if 0<r[0]<=up and (r[wi] or 0)>=0.5),None)
def ups(e):
    up=10.0
    if e['fell'] is not None: up=min(up,e['fell']-e['stand'])
    if e['lost'] is not None: up=min(up,e['lost'])
    return up
T0=lambda b: 10.0 if b['T'] is None else min(10.0,b['T'])
print('column of the white',wi,'| waves',len(W))
for name,ws in(("Medium's ten lost waves",[('medium',1,5),('medium',2,7),('medium',2,12),('medium',2,13),('medium',3,5),('medium',1,1),('medium',1,6),('medium',3,4),('medium',2,10),('medium',2,9)]),):
    print('\n'+name+': time up (of it green); the first white')
    for w in ws:
        d=W.get(w)
        if not d: print(' ',w,'not here'); continue
        H={h:(ups(e),green(d['p'].get(h,[]),ups(e)),firstwhite(d['p'].get(h,[]),ups(e))) for h,e in d['end'].items() if e.get('stand') is not None}
        now={h:v for h,v in H.items() if not h.startswith(('line','surf','straight','search','plan')) and h!='straight'}; dec={h:v for h,v in H.items() if h.startswith(('line','surf'))}
        a=max(now.items(),key=lambda x:x[1][0],default=None); g=max(now.items(),key=lambda x:x[1][1],default=None); b=max(dec.items(),key=lambda x:x[1][0],default=None); bg=max(dec.items(),key=lambda x:x[1][1],default=None)
        f=[(b_['plan'],T0(b_),green(b_['rows'],T0(b_)),firstwhite(b_['rows'],T0(b_)),b_['far']) for b_ in d['best'] if b_.get('rows')]; s=max(f,key=lambda x:x[1],default=None); sg=max(f,key=lambda x:x[2],default=None); fm=lambda x:'-' if x is None else f"{x[0]} {x[1][0]:.1f} ({x[1][1]:.1f}; white at {x[1][2]})"
        print(f"  {w[1]}/{w[2]:<3} today longest {fm(a)} | today greenest {fm(g)} | December longest {fm(b)}, greenest {fm(bg)} | search longest {'-' if s is None else f'{s[1]:.1f} ({s[2]:.1f}; white at {s[3]}; {s[4]} m)'}, greenest {'-' if sg is None else f'{sg[1]:.1f} ({sg[2]:.1f})'} of {len(f)}")
print('\none hand on all waves of a size: mean time up, of it green')
for size in('medium','big'):
    ws=[w for w in W if w[0]==size]; hands=sorted({h for w in ws for h in W[w]['end']}); R=[]
    for h in hands:
        v=[(ups(W[w]['end'][h]),green(W[w]['p'].get(h,[]),ups(W[w]['end'][h]))) for w in ws if h in W[w]['end'] and W[w]['end'][h].get('stand') is not None]
        if len(v)>=8: R.append((sum(x[0] for x in v)/len(v),sum(x[1] for x in v)/len(v),len(v),h))
    for u,g,n,h in sorted(R,reverse=True)[:7]: print(f'  {size} by time up    {h:20s} {n} waves: {u:.2f} s, green {g:.2f} s')
    for u,g,n,h in sorted(R,key=lambda x:-x[1])[:7]: print(f'  {size} by green time {h:20s} {n} waves: {u:.2f} s, green {g:.2f} s')

print('\ntoday\'s 18 hands alone, the best of them')
for size in('medium','big'):
    ws=[w for w in W if w[0]==size]; R=[]
    for h in sorted({h for w in ws for h in W[w]['end'] if h.startswith(('l2-','r2-','p2','p3','p6'))}):
        v=[(ups(W[w]['end'][h]),green(W[w]['p'].get(h,[]),ups(W[w]['end'][h]))) for w in ws if h in W[w]['end'] and W[w]['end'][h].get('stand') is not None]
        if v: R.append((sum(x[0] for x in v)/len(v),sum(x[1] for x in v)/len(v),len(v),h))
    a=max(R); b=max(R,key=lambda x:x[1]); print(f'  {size}: {len(R)} hands; longest {a[3]} {a[0]:.2f} s (green {a[1]:.2f}); greenest {b[3]} {b[0]:.2f} s (green {b[1]:.2f}); {b[2]} waves')
