"""backpool.py [LIKE=<regex>] <group> <label=root/arm:sea,root/arm:sea,...>...: the turn back pooled over recordings, by size: begins, degrees in the first second, back / round again (middle time), up after 8 s; plus the jumps of the aim over 4 deg"""
import json,math,os,re,statistics as st,sys
g=sys.argv[1]; LIKE=os.environ.get('LIKE','')
def load(ps):
    R,E={}, {}
    for q in ps.split(','):
        p,s=q.rsplit(':',1)
        for l in open(f'{p}/{g}/big_s{s}.jsonl'):
            d=json.loads(l) if '"ride"' in l[:20] or 'fellAfterStand' in l else None
            if d is None or not re.search(LIKE or r'c[\d.]+(n[\d.]+)?-\d+-\d+$',d['script']): continue
            k=(q.split('/')[-2].split('_',1)[-1],s,d['wave'],d['script'])
            if d['kind']=='ride':
                if len(d['v'])>=37 and d['v'][36]>=4.5: R[k]=d
            else: E[k]=d.get('fellAfterStand')
    return R,E
m=lambda L,n=1: f'{st.median(L):.{n}f}' if L else '-'
for a in sys.argv[2:]:
    lab,ps=a.split('=',1); R,E=load(ps); T={}; J=0
    for k,d in R.items():
        back,ret=(int(x.split('s')[0]) for x in re.search(r'c[^c]*$',k[3]).group(0).split('-')[1:]); e=T.setdefault(back,dict(n=0,beg=0,one=[],tb=[],tr=[],up=0)); e['n']+=1; e['up']+=E.get(k) is None or E[k]>=8
        if 'aim' in d:
            for i in range(len(d['aim'])-1):
                x,y=d['aim'][i],d['aim'][i+1]
                if x and y and abs(y[0]-x[0])>4 and abs(d['as'][i+1]-d['as'][i])<3: J+=1
        c=[int(x)%10 if x>=0 else -1 for x in d['cm']]; i0=next((i for i,x in enumerate(c) if x>=4),None)
        if i0 is None: continue
        e['beg']+=1; s=1 if sum(d['h'][max(0,i0-30):i0+1])>=0 else -1; h=[s*x for x in d['h']]
        if len(h)>i0+60: e['one'].append(h[i0]-h[i0+60])
        b=next((i for i in range(i0,len(h)) if h[i]<=2-back),None)
        if b is None: continue
        e['tb'].append((b-i0)/60); r=next((i for i in range(b,len(h)) if h[i]>=ret-2),None)
        if r: e['tr'].append((r-i0)/60)
    for z in sorted(T):
        e=T[z]; print(f"{lab:6s} {z:2d} deg: {e['n']} starts, begins {e['beg']}, first second {m(e['one'],0)} deg, back {len(e['tb'])} after {m(e['tb'])} s, round again {len(e['tr'])} after {m(e['tr'])} s, up after 8 s {e['up']}")
    print(lab,'jumps of the aim',J)
