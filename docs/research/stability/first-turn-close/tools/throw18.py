#!/usr/bin/env python3
"""throw18.py: order 18's lines (../REGISTRATION.md, fixed before the first ride): the held turn thrown back, and the weight forward out of the turn, each beside letting go on the same waves.
  python3 -I throw18.py <M1.jsonl ... B9.jsonl>     the seas' files, named by size and sea
Up at x s: neither fallen nor lost the wave (crest 2 m past the surfer) by then. The moment the wave is back is the one the hand itself went by (`back` in the files)."""
import sys,json,re,statistics as st
from math import comb
STANCES=[('r2-0.2','','R2 alone, the game of today'),('l2-0.2','+path','L2 from the stand, new rise'),('p3i-0.2','+path','the pump, new rise')]
ARMS=[('throw','thrown back'),('fore','weight forward')]
END=8.0
def sign(a,b):
    n=a+b
    return 1.0 if n==0 else min(1.0,2*sum(comb(n,i) for i in range(min(a,b)+1))/2**n)
med=lambda v: st.median(v) if v else float('nan')
def read(files):
    """{(size, sea, wave, style): ride}"""
    R={}; C=None
    for f in files:
        m=re.search(r'([MB])(\d+)[a-z]*\.jsonl$',f); size,sea=m[1],int(m[2]); done=False
        for l in open(f):
            o=json.loads(l); k=o['kind']
            if k=='control':
                C={n:i for i,n in enumerate(o['cols'])}; assert o['swell']=={'M':'medium','B':'big'}[size] and o['seed']==sea,f
            elif k=='done': done=True
            elif 'style' in o:
                g=R.setdefault((size,sea,o['wave'],o['style']),dict(rows=[],back=None,trim=[]))
                if k=='p': g['rows'].append(o['p']); g['trim'].append(o.get('trim'))
                elif k=='back': g['back']=o
                elif k=='end': g['end']=o
                elif k=='last': g['test']=o.get('test')
        assert done,f'{f} is not whole'
    for key in [k for k,g in R.items() if g.get('end') is None or g['end']['stand'] is None]: del R[key]
    for g in R.values():
        e=g['end']; x=[v for v in((e['fell']-e['stand']) if e['fell'] is not None else None,e['lost']) if v is not None]
        g['down']=min(x) if x else None; g['how']='up' if not x else 'lost the wave' if e['lost'] is not None and e['lost']<=min(x)+1e-9 else (e['cause'] or 'fell')
    return R,C
def up(g,t): return g['down'] is None or g['down']>=t
def table(R,C):
    waves={s:sorted({k[1:3] for k in R if k[0]==s}) for s in 'MB'}
    G=lambda s,w,stance,arm: R.get((s,)+w+(stance[0]+('-'+arm if arm else '')+stance[1],))
    has=lambda s,w,a: [bool(G(s,w,S,a)) for S in STANCES]
    for s in 'MB':
        for w in waves[s]: assert all(has(s,w,'')),(s,w,'letting go is missing')
    # An arm that has missed line 1 beyond chance stops there (REGISTRATION.md): the later seas ride without it. A sea has an arm whole or not at all.
    W={}
    for a,_ in ARMS:
        for s in 'MB':
            for sea in {w[0] for w in waves[s]}:
                h=[x for w in waves[s] if w[0]==sea for x in has(s,w,a)]; assert all(h) or not any(h),(s,sea,a,'is ridden in part')
            W[a,s]=[w for w in waves[s] if all(has(s,w,a))]
    print('waves with a surfer up on the board: Medium',len(waves['M']),', Big',len(waves['B']))
    for arm,name in ARMS:
        print(f'\n===== {name} ===== Medium seas',*sorted({w[0] for w in W[arm,'M']}),f'({len(W[arm,"M"])} waves), Big seas',*sorted({w[0] for w in W[arm,'B']}),f'({len(W[arm,"B"])} waves)')
        miss=[]
        print('LINE 1. Up at 5 s, letting go -> '+name+' (no more than 2 fewer, everywhere)')
        for S in STANCES:
            for s in 'MB':
                x=[(up(G(s,w,S,''),5),up(G(s,w,S,arm),5)) for w in W[arm,s]]; a=sum(v for v,_ in x); b=sum(v for _,v in x); ok=b>=a-2; miss+=[] if ok else [(S[0],s)]
                p=sign(sum(v and not u for u,v in x),sum(u and not v for u,v in x))
                print(f"   {S[2]:28s} {'Medium' if s=='M' else 'Big':6s} {a:3d} -> {b:3d} of {len(W[arm,s])}, chance {p:.3f}{'' if ok else '   MISS'+(', and beyond chance: the arm stops here' if p<.05 else '')}")
        print('   line 1:','HOLDS' if not miss else 'MISSED in '+str(len(miss)))
        def two(s,stances):
            more=less=a=b=0
            for w in W[arm,s]:
                x=sum(up(G(s,w,S,''),END) for S in stances); y=sum(up(G(s,w,S,arm),END) for S in stances); a+=x; b+=y; more+=y>x; less+=y<x
            return a,b,more,less,sign(more,less)
        a,b,more,less,p=two('M',STANCES); ok=more>less and p<.05
        print(f'LINE 2. Up at 8 s on Medium, the three stances together: rides {a} -> {b} of {3*len(W[arm,"M"])}; more on {more} waves, fewer on {less}, chance {p:.3f}: '+('HOLDS' if ok else 'MISSED'))
        print('   the arm','PASSES' if ok and not miss else 'IS CLOSED')
        print('TOLD.')
        for S in STANCES:
            for s in 'MB':
                a,b,more,less,p=two(s,[S]); print(f"   up at 8 s, {S[2]:28s} {'Medium' if s=='M' else 'Big':6s} {a:3d} -> {b:3d}; more on {more}, fewer on {less}, chance {p:.3f}")
        for S in STANCES:
            for s in 'MB':
                print(f"   up at 2 to 8 s, {S[2]:28s} {'Medium' if s=='M' else 'Big':6s} "+'  '.join(f"{t}: {sum(up(G(s,w,S,''),t) for w in W[arm,s])}->{sum(up(G(s,w,S,arm),t) for w in W[arm,s])}" for t in range(2,9)))
    c=C
    def row(g,t):
        i=round(t/.05); return g['rows'][i] if up(g,t) and i<len(g['rows']) else None
    print('\n===== on the way =====')
    for S in STANCES:
        for s in 'MB':
            for a,name in(('','letting go'),)+tuple(ARMS):
                Q=[G(s,w,S,a) for w in (W[a,s] if a else waves[s])]; B=[g for g in Q if g['back']]
                near=sum(1 for g in Q for r in [row(g,4)] if r and r[c['ahead']] is not None and 2<=r[c['ahead']]<=6 and r[c['throughWater']]>=.8*(r[c['crestSpeed']] or 1e9))
                top=[max(r[c['nose']] for r in g['rows'] if r[c['tS']]<=(g['down'] or 9)) for g in Q if g['rows']]
                home=[]
                for g in B:
                    t0=g['back']['tS']; past=[r for r in g['rows'] if r[c['tS']]>=t0 and r[c['nose']]>67]
                    if g['back']['out']>67:
                        t1=next((r[c['tS']] for r in g['rows'] if r[c['tS']]>=t0 and r[c['nose']]<=67),None); home.append(None if t1 is None or (g['down'] and t1>g['down']) else t1-t0)
                got=[h for h in home if h is not None]
                how={}
                for g in Q: how[g['how']]=how.get(g['how'],0)+1
                print(f"   {S[0]:8s} {s} {name:14s} wave back on {len(B):2d} at {med([g['back']['tS'] for g in B]):.2f} s, {med([g['back']['through'] for g in B]):.1f} m/s, nose {med([g['back']['out'] for g in B]):.0f} | furthest round {med(top):.0f} | past 67 then: {len(home)}, home again {len(got)} after {med(got):.2f} s | near and fast at 4 s {near} | ends {how}")
if __name__=='__main__':
    R,C=read(sys.argv[1:]); table(R,C)
