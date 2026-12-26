"""recount.py <folder> [--try]: the registered lines of REGISTRATION.md counted a second time, by other code than rule.py: every number comes out of a small database (SQL), written from the text of the registration, not from the first reader. --try: known seas, for a test."""
import glob,json,sqlite3,sys
from fractions import Fraction
from math import factorial
folder=sys.argv[1]; TRY='--try' in sys.argv; db=sqlite3.connect(':memory:'); c=db.cursor()
c.execute('create table ride(sea,size,wave,hand,up real,far real,nose real,primary key(sea,wave,hand))'); names={'p70-6-l2':'pace-l2','p70-6-r2':'pace-r2','p70-6-pump':'pace-pump'} if TRY else {}
seas=set()
for path in sorted(glob.glob(folder+'/*.jsonl')):
    stood=set(); nose={}; col=None; sea=None
    with open(path) as fh:
        for text in fh:
            row=json.loads(text); kind=row['kind']
            if kind=='control': sea=(row['swell'],row['seed']); col=row['cols'].index('nose'); seas.add(f"{row['swell'][0].upper()}{row['seed']}")
            elif kind=='stand': stood.add((row['wave'],row['style']))
            elif kind=='p':
                key=(row['wave'],row['style']); value=row['p'][col]
                if value is not None: nose[key]=max(nose.get(key,-999),value)
            elif kind=='end' and (row['wave'],row['style']) in stood:
                up=10.0
                if row['fell'] is not None: up=min(up,row['fell']-row['stand'])
                if row['lost'] is not None: up=min(up,row['lost'])
                c.execute('insert or replace into ride values(?,?,?,?,?,?,?)',(f'{sea[0]}{sea[1]}',sea[0],row['wave'],names.get(row['style'],row['style']),up,row['along'],nose.get((row['wave'],row['style']))))
need={f'M{n}' for n in range(29,41)}|{f'B{n}' for n in range(31,39)}
if not TRY and not need<=seas: sys.exit(f'{len(need-seas)} seas are missing')
def chance(plus,minus):
    n=plus+minus
    if n==0: return 1.0
    few=min(plus,minus); s=sum(Fraction(factorial(n),factorial(k)*factorial(n-k)) for k in range(few+1))/2**n; return float(min(1,2*s))
def three(rule,size):
    q='''select t.sea,t.wave,avg(r.up-t.up),avg((r.up<5)-(t.up<5)),avg(r.far-t.far),count(*) from ride r join ride t on r.sea=t.sea and r.wave=t.wave
         join (select 'l2' s,'l2-0.2' h union select 'r2','r2-0.2' union select 'pump','p3i-0.2') k on t.hand=k.h and r.hand=?||'-'||k.s where t.size=? group by t.sea,t.wave having count(*)=3'''
    return c.execute(q,(rule,size)).fetchall()
for rule,label in(('one','RULE 1'),('pace','RULE 2')):
    w=three(rule,'medium'); n=len(w); down=[x[3] for x in w]; longer=[x[2] for x in w]; far=[x[4] for x in w]; f,m=sum(x<0 for x in down),sum(x>0 for x in down); a,b=sum(x>1e-9 for x in longer),sum(x<-1e-9 for x in longer)
    st={s:c.execute("select 100.0*avg((r.up<5)-(t.up<5)),100.0*avg(t.up<5),100.0*avg(r.up<5) from ride r join ride t on r.sea=t.sea and r.wave=t.wave where r.size='medium' and r.hand=? and t.hand=?",(f'{rule}-{s}',h)).fetchone() for s,h in(('l2','l2-0.2'),('r2','r2-0.2'),('pump','p3i-0.2'))}
    t=c.execute("select count(*),sum(nose>=45) from ride where size='medium' and up>=2 and hand in(?,?,?)",tuple(f'{rule}-{s}' for s in('l2','r2','pump'))).fetchone()
    d=100*sum(down)/n; l=sum(longer)/n; g=sum(far)/n
    ok=[d<=-20 and chance(f,m)<.025 and all(x[0]<=0 for x in st.values()),l>=1 and chance(a,b)<.025,g>=-2,t[1]>=.8*t[0]]
    print(f"{label}, {n} waves of Medium"); print(f"  1 down by 5 s {d:+.1f} in 100, fewer on {f}, more on {m}, chance {chance(f,m):.4f}; by stance "+', '.join(f'{s} {x[1]:.0f} -> {x[2]:.0f}' for s,x in st.items()),'HOLDS' if ok[0] else 'MISSED')
    print(f"  2 up {l:+.2f} s, longer on {a}, shorter on {b}, chance {chance(a,b):.4f}",'HOLDS' if ok[1] else 'MISSED'); print(f"  3 along {g:+.1f} m",'HOLDS' if ok[2] else 'MISSED'); print(f"  4 the nose 45 deg round in {t[1]} of {t[0]} rides up for two seconds",'HOLDS' if ok[3] else 'MISSED')
w=c.execute("select (r.up<5)-(t.up<5),r.up-t.up,r.far-t.far from ride r join ride t on r.sea=t.sea and r.wave=t.wave where r.size='big' and r.hand='pace-l2' and t.hand='l2-0.2'").fetchall()
if w:
    n=len(w); d=100*sum(x[0] for x in w)/n; l=sum(x[1] for x in w)/n; g=sum(x[2] for x in w)/n; cl=chance(sum(x[1]>1e-9 for x in w),sum(x[1]<-1e-9 for x in w)); cg=chance(sum(x[2]>1e-9 for x in w),sum(x[2]<-1e-9 for x in w))
    print(f"BIG, rule 2 with L2, {n} waves: down by 5 s {d:+.1f} in 100; up {l:+.2f} s (chance {cl:.4f}); along {g:+.1f} m (chance {cg:.4f})",'HOLDS' if d<=5 and((l>=.5 and cl<.05) or(g>=5 and cg<.05)) else 'MISSED')
print('the pump later, on the waves where both are up when it begins: down three seconds later, without -> with')
for size in('medium','big'):
    for pump,base,t0 in(('one-p2','one-l2',2),('one-p3','one-l2',3),('l2-p3','l2-0.2',3),('l2-p4','l2-0.2',4)):
        x=c.execute('select count(*),sum(b.up<?),sum(p.up<?),sum(p.up<? and b.up>=?),sum(p.up>=? and b.up<?) from ride p join ride b on p.sea=b.sea and p.wave=b.wave where p.hand=? and b.hand=? and p.size=? and p.up>? and b.up>?',(t0+3,)*6+(pump,base,size,t0,t0)).fetchone()
        if x[0]: more=100*(x[2]-x[1])/x[0]; print(f"  {size:6} {pump}: {x[0]} waves, {x[1]} -> {x[2]} ({more:+.1f} in 100), new falls {x[3]}, falls saved {x[4]}, chance {chance(x[3],x[4]):.3f}",'HARMLESS' if more<=5 and not(x[3]>x[4] and chance(x[3],x[4])<.05) else 'NOT harmless')
