"""recount.py: the lines of pump-timing read again by separate code (no line of pulse.py in it), then what stands beside them. Run in the folder that holds the rides."""
import json,random
from math import comb
from statistics import median
rides=[]                                                     # one dict a ride
for n in range(10,19):
    rows={}
    for l in open(f'pulse/B{n}.jsonl'):
        d=json.loads(l)
        if d['kind']=='control': col=d['cols']
        elif d['kind']=='p': rows.setdefault((d['wave'],d['style']),[]).append(d['p'])
        elif d['kind']=='end' and d['stand'] is not None and d['style'][0] in 'abc':
            t=[x for x in (None if d['fell'] is None else d['fell']-d['stand'], d['lost']) if x is not None]
            name,_,rise=d['style'].partition('+'); beat=name[0]; stick,phase=name[1:].split('-')
            rides.append(dict(wave=(n,d['wave']),beat=beat,stick=float(stick),phase=phase,new=rise=='path',end=min(t) if t else None,key=(d['wave'],d['style']),rows=rows))
for r in rides:
    r['down']=r['end'] is not None and r['end']-r['stick']<4
    r['p']=[dict(zip(col,q)) for q in r['rows'].get(r['key'],[])]; r['p']=[dict(q,t=v[0]) for q,v in zip(r['p'],r['rows'].get(r['key'],[]))]
waves=sorted({r['wave'] for r in rides}); print(len(rides),'rides on',len(waves),'waves')
sign=lambda a,b: min(1,2*sum(comb(a+b,i) for i in range(min(a,b)+1))/2**(a+b)) if a+b else 1
def share(w,pick): v=[r['down'] for r in rides if r['wave']==w and pick(r)]; return sum(v)/len(v)
def versus(name,A,B):
    d=[share(w,A)-share(w,B) for w in waves]; a=sum(share(w,A) for w in waves)/len(waves); b=sum(share(w,B) for w in waves)/len(waves)
    lo=sum(x<-1e-9 for x in d); hi=sum(x>1e-9 for x in d); random.seed(1); bs=sorted(sum(random.choice(d) for _ in d)/len(d) for _ in range(20000))
    print(f'{name:66s} {100*a:5.1f} against {100*b:5.1f}  {100*(a-b):+6.1f}  (95 %: {100*bs[500]:+.1f} to {100*bs[19499]:+.1f}); lower on {lo}, higher on {hi}, chance {sign(lo,hi):.5f}'); return d
free=lambda r: r['phase'][0]=='g'; held=lambda r: r['phase'][0] in 'du'
new=lambda b,f: (lambda r: r['new'] and r['beat']==b and f(r)); 
da=versus('beat a, R2 let go against held',new('a',free),new('a',held)); db=versus('beat b, R2 let go against held',new('b',free),new('b',held))
d=[(x+y)/2 for x,y in zip(da,db)]; lo=sum(x<-1e-9 for x in d); hi=sum(x>1e-9 for x in d); random.seed(1); bs=sorted(sum(random.choice(d) for _ in d)/len(d) for _ in range(20000))
print(f'LINE 1 again: {100*sum(d)/len(d):+.1f} in 100 (95 %: {100*bs[500]:+.1f} to {100*bs[19499]:+.1f}); lower on {lo}, higher on {hi}, chance {sign(lo,hi):.4f}; share of the 20,000 redraws with 10 or more: {sum(x<=-.10 for x in bs)/200:.0f} %')
print('\nBESIDE THE LINES, seen after them:')
is_=lambda *p: (lambda r: r['phase'] in p)
versus('a, new rise: let go 0.1 s AFTER the stick against the other six',new('a',is_('u0.1')),new('a',is_('g0.1','g0.2','d0.1','d0.3','u0.5','u0.3')))
versus('a, new rise: the let-go moments against held, without that one',new('a',free),new('a',is_('d0.1','d0.3','u0.5','u0.3')))
old=lambda f: (lambda r: not r['new'] and r['beat']=='a' and f(r))
versus('a, the rise before: 0.1 s after the stick against the other four',old(is_('u0.1')),old(is_('g0.1','g0.2','d0.1','u0.3')))
versus('c (over 0.2 s): 0.1 s after the stick against the other four',new('c',is_('u0.1')),new('c',is_('g0.1','g0.2','d0.1','u0.3')))
versus('R2 left off after the stick against pressed again (a, g0.1)',new('a',is_('off')),new('a',is_('g0.1')))
versus('R2 left off against the 13 pulsed hands',new('a',is_('off')),lambda r: r['new'] and r['beat'] in 'ab' and r['phase'] not in('on','off'))
versus('R2 held to the end against the 13 pulsed hands',new('a',is_('on')),lambda r: r['new'] and r['beat'] in 'ab' and r['phase'] not in('on','off'))
for t in (1.3,1.5,1.7): versus(f'   0.1 s after the stick against the other six, stick at {t} s',(lambda t: lambda r: new('a',is_('u0.1'))(r) and r['stick']==t)(t),(lambda t: lambda r: new('a',is_('g0.1','g0.2','d0.1','d0.3','u0.5','u0.3'))(r) and r['stick']==t)(t))
print('\ncolumns:',col)
