"""firm21.py: do the classes stand when the thresholds move?"""
import types,collections
src=open('class21.py').read()
def run(share,speed,lean,gap):
    s=src.replace('share=.2','share=%g'%share).replace('p[2]>=6: c=','p[2]>=%g: c='%speed).replace('p[2]<6: c=','p[2]<%g: c='%speed).replace("P[i][7]<10 for i","P[i][7]<%g for i"%lean).replace('p[0]+.25+1e-6','p[0]+%g+1e-6'%gap)
    m=types.ModuleType('x'); m.__dict__['__name__']='x'; exec(compile(s,'x','exec'),m.__dict__)
    return m,m.rides('next11.pickle','score2-next11.jsonl','score3-next11.jsonl',m.newgame)
for share,speed,lean,gap in((.2,6,10,.25),(.1,6,10,.25),(.35,6,10,.25),(.5,6,10,.25),(.2,5,10,.25),(.2,7,10,.25),(.2,6,5,.25),(.2,6,15,.25),(.2,6,10,.5),(.2,6,10,0)):
    m,X=run(share,speed,lean,gap); D=[r for r in X if r['T'] is not None]; t=collections.Counter(r['cls'] for r in D)
    sl=[r['T']-(r['t2'] or .2) for r in D if r['cls']=='slow']; ft=[r['T']-(r['t2'] or .2) for r in D if r['cls']=='first turn']
    print(f'way out {share}, slow under {speed}, lean {lean}, white within {gap} s:',{c:t[c] for c in m.ORDER},'| B',{c:sum(r["cls"]==c and r["size"]=="B" for r in D) for c in m.ORDER},f'| slow lost {m.med(sl):.2f} s before the end, first turn {m.med(ft):.2f}')
