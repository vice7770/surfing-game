# counts.py TAG[+TAG2] arms by [seas] [only words...]: the counts as tables for reading, one for Medium and one for Big: turning and falls side by side. by = stick, or stick,stance, or stick,speed. arms as today,new
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
tag,arms,by=sys.argv[1],sys.argv[2].split(','),sys.argv[3].split(','); seas=None if len(sys.argv)<5 or sys.argv[4]=='all' else sys.argv[4].split(','); words=sys.argv[5:]
def bar(r):
    """today's reserve worked out for every arm alike (the capture point, the grip, the knees), and with it the lean by the deepest one a board of that speed brings up again (4.5 m), red under 0.3"""
    old=np.clip(np.minimum(np.minimum(c(r,'margin'),1-c(r,'grip')),1-c(r,'knee')),0,1); v=np.maximum(1,c(r,'through'))
    return old,np.minimum(old,np.maximum(0,1-.7*np.abs(r.bank)/np.degrees(np.arctan(v**2/(G*4.5)))))
def last_red(b): m=b<.3; return (len(m)-last_run(m))/60 if len(m) and m[-1] else 0.0
def longest(m):
    b=best=0
    for v in m: b=b+1 if v else 0; best=max(best,b)
    return best/60
rows=[]
only=None
R=[r for t in tag.split('+') for r in runs(t,seas)]
if '+' in tag:   # the waves that every tag has ridden
    W=[{(r.sea,r.wave) for r in runs(t,seas)} for t in tag.split('+')]; only=set.intersection(*W); R=[r for r in R if (r.sea,r.wave) in only]
for r in R:
    n=r.name.split()
    if len(n)<6 or n[4] not in arms or not all(w in n for w in words) or not derive(r): continue
    T=float(n[3]); q=turn(r,T,1 if n[0]=='back' else -1)
    if q is None: continue
    i=at(r,T); j=min(len(r.t),i+120); old,new=bar(r); fell=r.fell is not None and r.fell-T<=5
    q.update(k='Big' if r.sea[0]=='b' else 'Medium',arm=n[4],stick=n[2],stance=n[1],wait=n[3],speed=speedbin(q['v0']),least=old[i:j].min(),least2=new[i:j].min(),deg1=q['deg1'])
    early=r.fell is not None and r.fell-T<=2.5
    q['red']=last_red(old[i:]) if early else None; q['red2']=last_red(new[i:]) if early else None; q['no2']=not early and longest(new[i:i+150]<.3)>=.1; q['no1']=not early and longest(old[i:i+150]<.3)>=.1; q['early']=early
    rows.append(q)
if __name__=='__main__':
    head=[*by,'arm','waves','rides','km/h','pull, g','best s, g','lean','round 1 s','lost 1 s','up 2 s','up 5 s','hair','least bar','red, s','(with lean)']
    for k in ('Medium','Big'):
        g=[q for q in rows if q['k']==k]
        if not g: continue
        print(f'\n**{k}**, seas {" ".join(sorted({q["sea"] for q in g}))}\n\n| '+' | '.join(head)+' |\n|'+'---|'*len(head))
        for b in sorted({tuple(q[x] for x in by) for q in g},key=lambda x:tuple(['under 32','32-40','over 40','tall','crouch','compress'].index(y) if y in ['under 32','32-40','over 40','tall','crouch','compress'] else float(y) for y in x)):
            for a in arms:
                x=[q for q in g if q['arm']==a and tuple(q[y] for y in by)==b]
                if not x: continue
                m=lambda key:bywave(x,key)[0]; pc=lambda key:'%.0f %%'%(100*sum(q[key] for q in x)/len(x)); e=[q for q in x if q['early']]; med=lambda key:'%.2f'%S.median([q[key] for q in e]) if e else '-'
                print('| '+' | '.join([*b,a,str(len({(q['sea'],q['wave']) for q in x})),str(len(x)),'%.0f'%(3.6*m('v0')),'%.2f'%m('pull'),'%.2f'%m('pull1'),'%.0f'%m('bank'),'%.0f'%m('deg1'),'%.0f'%(3.6*m('lost1')),pc('up2'),pc('up5'),pc('hair'),'%.2f'%m('least'),med('red'),med('red2')])+' |')
        for a in arms:
            x=[q for q in g if q['arm']==a]; e=[q for q in x if q['early']]; u=[q for q in x if not q['early']]
            if x: print(f"\n{a}: falls within 2.5 s {len(e)} of {len(x)}; red 0.3 s or more before: {sum(q['red']>=.3 for q in e)} by the bar, {sum(q['red2']>=.3 for q in e)} with the lean in it; red for 0.1 s and no fall: {sum(q['no1'] for q in u)} and {sum(q['no2'] for q in u)} of {len(u)}")
