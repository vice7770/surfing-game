"""table15.py <folder>[,<folder>] [seas]: the rows of rows15.py as Markdown for the README (the counting itself is rows15.py's own)."""
import runpy,sys,io,os,contextlib
args=sys.argv[1:]; sys.argv=['rows15.py']+args
with contextlib.redirect_stdout(io.StringIO()) as said: G=runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)),'rows15.py'))
pairs,life,at,mid,E,sign=(G[k] for k in('pairs','life','at','mid','E','sign'))
WHEN={'0.2':'0.2 s','0.5':'0.5 s','1':'1.0 s','straight':'not at all'}
def words(row):
    held,stick=row.split('-'); on=stick.endswith('t') and stick!='straight'; stick=stick.rstrip('t') if on else stick
    if held[0]=='p': w=f"R2 from 0.{held[1]} s, {'at once' if held[2]=='i' else 'over 0.2 s'}"
    else: w={'none':'nothing','r2':'R2 from 0.2 s','l2':'L2 from the stand'}[held]
    return w,WHEN[stick]
sg=lambda x:'' if x!=x else (f'{x:+.1f}'.replace('-','−') if abs(x)>=.05 else '0.0')
def body(rows):
    n=[0]*7
    for row in rows:
        T=pairs(row)
        if not T: continue
        a25,b25,a5,b5=(sum(life(d[i])<x for d in T) for x in(2.5,5) for i in(1,2)); saved=sum(life(a)<5<=life(b) for _,a,b in T); lost=sum(life(b)<5<=life(a) for _,a,b in T)
        stick=row.split('-')[1]; stick=None if stick=='straight' else float(stick.rstrip('t')); nose=[]
        for dt in(1,1.5,2):
            v=[] if stick is None else [at(w+(row+'+path',),stick+dt,'nose')-at(w+(row,),stick+dt,'nose') for w,a,b in T if min(life(a),life(b))>stick+dt+.03 and None not in(at(w+(row,),stick+dt,'nose'),at(w+(row+'+path',),stick+dt,'nose'))]
            nose.append(sg(mid(v)) if v else '')
        w,s=words(row); print(f"| {w} | {s} | {len(T)} | {a25} → {b25} | {a5} → {b5} | {saved} | {lost} | {nose[0] or '–'} | {nose[1] or '–'} | {nose[2] or '–'} |")
        for i,x in enumerate((len(T),a25,b25,a5,b5,saved,lost)): n[i]+=x
    print(f"| **together** | | **{n[0]}** | **{n[1]} → {n[2]}** | **{n[3]} → {n[4]}** | **{n[5]}** | **{n[6]}** | | | |")
HEAD="| Held | Stick over | Surfers | Down by 2.5 s, today → path | Down by 5 s | Saved | Lost | Nose after 1 s | 1.5 s | 2 s |\n| --- | --- | --: | --: | --: | --: | --: | --: | --: | --: |"
for title,rows in (('R2, held along the wave',G['TWELVE'][4:8]),('L2 at the stand, held along the wave',G['TWELVE'][8:]),('The pump, stick at 0.2 s',G['PUMP'][:6]),('The pump, stick at 1.0 s',G['PUMP'][6:]),
                   ('R2, held on toward the wave',G['TOWARD'][0]),('L2 at the stand, held on toward the wave',G['TOWARD'][1]),('The pump, held on toward the wave',G['TOWARD'][2])):
    if any(pairs(r) for r in rows): print(f'\n**{title}**\n\n{HEAD}'); body(rows)
