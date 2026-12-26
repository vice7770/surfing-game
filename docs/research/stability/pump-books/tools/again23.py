"""again23.py: the page's main numbers of the first turn once more, by other code (a small database, plain rows only, no books): how fast the board is over the ground and how high, when its course has first come 50 deg round, for the same wave with L2 alone and with another hand. Height: the vertical speed summed. Speed and height as one: v' = sqrt(v^2 + 2 g dh)."""
import glob,json,math,sqlite3
T='<scratch>/turn6/'; db=sqlite3.connect(':memory:'); c=db.cursor(); c.execute('create table at(sett,sea,wave,hand,v,h,t)')
def load(name,files,hands):
    for path in files:
        rows={}
        for text in open(path):
            d=json.loads(text)
            if d['kind']=='control': col=d['cols']; sea=f"{d['swell']}{d['seed']}"; it,iv,iu,ic=(col.index(x) for x in('tS','v','up','travel'))
            elif d['kind']=='p' and d['style'] in hands and d.get('start',0)==0: rows.setdefault((d['wave'],d['style']),[]).append((d['p'][it],d['p'][iv],d['p'][iu] or 0.,d['p'][ic]))
        for (w,h),r in rows.items():
            y=0.; r.sort()
            for i in range(1,len(r)):
                dt=r[i][0]-r[i-1][0]; step=dt*(r[i][2]+r[i-1][2])/2
                if r[i-1][3] is not None and r[i][3] is not None and r[i-1][3]<50<=r[i][3]:
                    u=(50-r[i-1][3])/(r[i][3]-r[i-1][3]); c.execute('insert into at values(?,?,?,?,?,?,?)',(name,sea,w,h,r[i-1][1]+u*(r[i][1]-r[i-1][1]),y+u*step,r[i-1][0]+u*dt)); break
                y+=step
S=lambda p:sorted(glob.glob(T+p))
load('Medium 1 to 3',S('hand/S-M*.jsonl'),{'l2-0.2','r2-0.2','p3i-0.2'}); load('Big 19 to 30',S('after/A*.jsonl'),{'l2-0.2','r2-0.2','p3i-0.2'}); load('Medium 5',S('books/M5then.jsonl'),{'l2-0.2','r2-0.2','p3i-0.2'}); load('Medium 5 dry',S('books/M5dry.jsonl'),{'r2-0.2','r2-0.2-dry','p3i-0.2','p3i-0.2-dry'}); load('Big 4 dry',S('books/B4dry.jsonl'),{'r2-0.2','r2-0.2-dry','p3i-0.2','p3i-0.2-dry'})
for name,base,other in(('Medium 1 to 3','l2-0.2','r2-0.2'),('Medium 1 to 3','l2-0.2','p3i-0.2'),('Big 19 to 30','l2-0.2','r2-0.2'),('Big 19 to 30','l2-0.2','p3i-0.2'),('Medium 5','l2-0.2','r2-0.2'),('Medium 5','l2-0.2','p3i-0.2'),('Medium 5 dry','r2-0.2','r2-0.2-dry'),('Medium 5 dry','p3i-0.2','p3i-0.2-dry'),('Big 4 dry','r2-0.2','r2-0.2-dry'),('Big 4 dry','p3i-0.2','p3i-0.2-dry')):
    x=c.execute('select b.v,b.h,b.t,o.v,o.h,o.t from at b join at o on b.sett=o.sett and b.sea=o.sea and b.wave=o.wave where b.sett=? and b.hand=? and o.hand=?',(name,base,other)).fetchall()
    d=[math.sqrt(max(0,ov*ov+2*9.81*(oh-bh)))-bv for bv,bh,bt,ov,oh,ot in x]; n=len(d); print(f"{name:14} {other:13} against {base:8}: {n} waves, {sum(d)/n:+.2f} m/s, slower on {sum(v<0 for v in d)}, faster on {sum(v>0 for v in d)}; {sum(r[5]-r[2] for r in x)/n:+.2f} s")
import sys
if '--waves' in sys.argv:
    for name,base,other in(('Medium 5 dry','r2-0.2','r2-0.2-dry'),('Medium 5 dry','p3i-0.2','p3i-0.2-dry'),('Big 4 dry','r2-0.2','r2-0.2-dry'),('Big 4 dry','p3i-0.2','p3i-0.2-dry')):
        x=c.execute('select b.wave,b.v,b.h,o.v,o.h from at b join at o on b.sett=o.sett and b.sea=o.sea and b.wave=o.wave where b.sett=? and b.hand=? and o.hand=? order by b.wave',(name,base,other)).fetchall(); print(name,other,' '.join(f"{w}: {math.sqrt(max(0,ov*ov+2*9.81*(oh-bh)))-bv:+.3f}" for w,bv,bh,ov,oh in x))
