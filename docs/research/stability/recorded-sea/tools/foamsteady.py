"""foamsteady.py <off root/arm> <on root/arm> [seas]: the same steering rides with the foam layer as it is and held steady (SEARCH.md section 43).
Kept: the surfer stands within 0.1 s of the moment before. The waves that don't carry (lr/badwaves.json) are counted apart."""
import json,sys,os,statistics as st
off,on=sys.argv[1:3]; seas=[int(s) for s in (sys.argv[3].split(',') if len(sys.argv)>3 else range(1,11))]
BAD={tuple(int(a) for a in x) for x in json.load(open('lr/badwaves.json'))}
def load(root):
    o={}
    for s in seas:
        p=f'rs/runs/{root}/U/big_s{s}.jsonl'
        if not os.path.exists(p) or '"done"' not in open(p).read()[-300:]: continue
        km={}
        for l in open(p):
            h=l[:20]
            if '"km"' in h:
                d=json.loads(l); km.setdefault((d['wave'],d['script']),[]).append((d['n']/60,d['ed'][0],d['ed'][5] if len(d['ed'])>5 else 0,d['v']))
            elif '"summary"' in h:
                d=json.loads(l); o[(s,d['wave'],d['script'])]=dict(stand=d.get('stand'),fell=d.get('fellAfterStand'),cause=d.get('cause'))
        for (w,c),K in km.items(): o[(s,w,c)]['km']=K
    return o
A,B=load(off),load(on)
keys=[k for k in A if k in B or any(x[0]==k[0] for x in B)]
keys=[k for k in keys if any(x[0]==k[0] for x in B)]
def cls(r):
    f=r['fell']
    if f is None: return 'up'
    foam=any(t>f-1.6 and e==0 for t,e,_,_ in r.get('km',[]))
    sp=[v for t,e,_,v in r.get('km',[]) if f-1.6<t<f-1.0]
    slow=bool(sp) and st.median(sp)<4.5
    return ('early ' if f<2 else 'later ')+('foam' if foam else 'dry')+(' slow' if slow and f>=2 else '')
def stands(r): return r is not None and r['stand'] is not None
def out(name,ks):
    if not ks: print(name,'none'); return
    ca,cb={},{}
    for k in ks: ca[cls(A[k])]=ca.get(cls(A[k]),0)+1; cb[cls(B[k])]=cb.get(cls(B[k]),0)+1
    m=lambda R:st.mean(min(8,8 if R[k]['fell'] is None else R[k]['fell']) for k in ks)
    print(f'{name}: {len(ks)} rides on {len({k[:2] for k in ks})} waves; mean {m(A):.2f} -> {m(B):.2f} s; falls {sum(v for c,v in ca.items() if c!="up")} -> {sum(v for c,v in cb.items() if c!="up")}; with foam {sum(v for c,v in ca.items() if "foam" in c)} -> {sum(v for c,v in cb.items() if "foam" in c)}')
    for c in ('up','early foam','early dry','later foam','later foam slow','later dry','later dry slow'): print(f'   {c:16s} {ca.get(c,0):4d} -> {cb.get(c,0):4d}')
    print('   newly up',sum(A[k]['fell'] is not None and B[k]['fell'] is None for k in ks),'| newly falling',sum(A[k]['fell'] is None and B[k]['fell'] is not None for k in ks))
st_=[k for k in keys if stands(A[k])]
good=[k for k in st_ if k[:2] not in BAD]; bad=[k for k in st_ if k[:2] in BAD]
for nm,g in(('waves that carry',good),('slow catches',bad)):
    none=[k for k in g if not stands(B.get(k))]; both=[k for k in g if stands(B.get(k))]
    kept=[k for k in both if abs(A[k]['stand']-B[k]['stand'])<=0.1]; moved=[k for k in both if k not in set(kept)]
    print(f'== {nm}: {len(g)} rides; never stand now: {len(none)} on {sorted({k[:2] for k in none})}; stand at another moment: {len(moved)} on {sorted({k[:2] for k in moved})}')
    out('  kept',kept)
    if moved: out('  moved',moved)
same=sum(A[k]['fell']==B[k]['fell'] for k in good if stands(B.get(k))); print('same to the digit among the waves that carry:',same)
