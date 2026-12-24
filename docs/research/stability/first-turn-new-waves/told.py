"""told.py: today's surfer beside the one whose balance is told its true height, by LINE.md.
  python3 -I told.py            every finished run in out/, in four blocks: the reef map's seas 4-6 and 1-3, then the straight map's
"""
import json,os,statistics as st
from math import comb
H=os.environ.get('RIDES',os.path.dirname(os.path.abspath(__file__))+'/out')+'/'
OLD={'r2-1':'along','r2-straight':'straight','none-1':'tall','none-straight':'tallstraight'}
ROWS=[(h,t) for h in ('none','r2','l2') for t in ('0.2','0.5','1','straight')]
NAME={'none':'nothing held','r2':'R2 from 0.2 s','l2':'L2 at the stand'}
def read(path):
    ends={};rows={};done=False
    for l in open(path):
        d=json.loads(l);k=d['kind']
        if k=='end' and d['start']==0: ends[(d['wave'],d['style'])]=d
        elif k=='p' and d['start']==0: rows.setdefault((d['wave'],d['style']),[]).append(d['p'])
        elif k=='done': done=True
    return ends,rows,done
def down(d): return d['fell']-d['stand'] if d['fell'] is not None else 99.0
def nose(rows,t):
    near=[p for p in rows if abs(p[0]-t)<0.026]
    return near[0][3] if near else None
def chance(a,b):
    n=a+b
    return 1.0 if n==0 else min(1.0,2*sum(comb(n,k) for k in range(0,min(a,b)+1))/2**n)
def main():
    blocks={};same=[0,0]
    for m,mm in (('n','reef map'),('o','straight map')):
        for name,seas in (('seas 4 to 6',(4,5,6)),('seas 1 to 3',(1,2,3))):
            for z in 'MB':
                for s in seas:
                    p=f'{H}{z}{s}{m}.jsonl'
                    if not os.path.exists(p): continue
                    ends,rows,done=read(p)
                    if not done: print('NOT FINISHED:',os.path.basename(p)); continue
                    b=blocks.setdefault((mm,name),{'runs':[],'pairs':{}});b['runs'].append(f'{z}{s}')
                    for h,t in ROWS:
                        key=f'{h}-{t}';a=OLD.get(key,key)
                        for (w,y),d in ends.items():
                            if y!=a or d['stand'] is None: continue
                            e=ends[(w,key+'+told')]
                            assert e['stand']==d['stand'],(p,w,key)
                            at=None if t=='straight' else float(t);A=down(d);B=down(e)
                            n=[None]*3 if at is None else [(nose(rows[(w,key+'+told')],at+k)-nose(rows[(w,a)],at+k)) if min(A,B)>at+k and nose(rows[(w,key+'+told')],at+k) is not None and nose(rows[(w,a)],at+k) is not None else None for k in (1.0,1.5,2.0)]
                            b['pairs'].setdefault((h,t),[]).append((A,B,n,f'{z}{s}{m}',w))
    print('whether the copies ride like the one who paddled in alone: control.py')
    trap=[0,0,0]
    for (mm,name),b in blocks.items():
        print(f"\n{mm}, {name} (runs {' '.join(b['runs'])}): today -> told")
        print(f"  {'':16s} {'stick':>9s} {'stood':>6s} {'down by 1 s':>12s} {'2.5 s':>9s} {'5 s':>9s} {'lost/saved':>11s}   nose told less today, deg, 1.0 / 1.5 / 2.0 s after the stick (pairs)")
        L=S=0
        for h,t in ROWS:
            P=b['pairs'].get((h,t),[])
            if not P: continue
            c=lambda T,k:sum(x[k]<=T for x in P);lost=sum(x[0]>5 and x[1]<=5 for x in P);saved=sum(x[0]<=5 and x[1]>5 for x in P);L+=lost;S+=saved
            med=[];n=[]
            for k in range(3):
                v=[x[2][k] for x in P if x[2][k] is not None];n.append(len(v));med.append(st.median(v) if v else None)
            bad=[]
            if c(5,1)-c(5,0)>1: bad.append('more than one more down')
            if any(m is not None and m<-1 for m in med): bad.append('the nose more than 1 degree behind')
            print(f"  {NAME[h]:16s} {t:>9s} {len(P):6d} {c(1,0):5d} -> {c(1,1):<3d} {c(2.5,0):3d} -> {c(2.5,1):<3d} {c(5,0):3d} -> {c(5,1):<3d} {lost:5d} / {saved:<3d}   "+('' if t=='straight' else ' / '.join('-' if m is None else f'{m:+.1f}' for m in med)+' ('+', '.join(map(str,n))+')')+('   BREAKS THE LINE: '+'; '.join(bad) if bad else ''))
            if h=='l2' and t=='0.2' and mm=='reef map': trap[0]+=len(P);trap[1]+=c(2.5,0);trap[2]+=c(2.5,1)
        print(f'  all rows: {L} lost, {S} saved by 5 s; chance of a split so uneven {chance(L,S):.3f} (rides of one wave count apart, so this flatters)')
    if trap[0]:
        n,a,b=trap
        print(f"\nL2 at the stand, the stick at 0.2 s, reef map: down by 2.5 s {a} -> {b} of {n}: "+('fewer than ten of today\'s go down, so this row says nothing' if a<10 else 'REFUTED' if b>=0.75*a else 'not refuted'))
if __name__=='__main__': main()
