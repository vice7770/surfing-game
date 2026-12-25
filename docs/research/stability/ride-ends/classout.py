"""classout.py: the same classes for the older hands (out: 24 December; the stick at 1.0 s unless said)"""
import base21, class21, collections, sys
from base21 import *
AT={'less':1.0,'along':1.0,'late':1.4,'tall':1.0,'straight':0.0,'tallstraight':0.0}
class21.stick=lambda h: AT.get(h, base21.stick(h))
class21.family=lambda h: h
def go(keep):
    src=class21.rides
    return src('out.pickle','score2-out.jsonl','score2-out.jsonl',keep)
import types
code=open('class21.py').read().replace("or h.startswith('straight') or 't' in h.split('+')[0].split('-')[1]","")
m=types.ModuleType('c2'); m.__dict__['__name__']='c2'; exec(compile(code,'c2','exec'),m.__dict__); m.stick=class21.stick; m.family=class21.family
X=m.rides('out.pickle','score2-out.jsonl','score2-out.jsonl',lambda h:h in AT or h in('none-0.2','none-0.5'))
for z in 'BM':
    print('==',z)
    for h in ['straight','tallstraight','less','along','late','tall','none-0.2','none-0.5']:
        q=[r for r in X if r['size']==z and r['hand']==h]; d=[r for r in q if r['T'] is not None and r['T']<5.1]
        print(f'{h:13s} {len(d):2d} of {len(q)} down by 5.1 s |',', '.join(f"{c} {sum(r['cls']==c for r in d)}" for c in m.ORDER if any(r['cls']==c for r in d)),'| white:',dict(collections.Counter(r.get('sub') for r in d if r['cls']=='white')),'| slow:',dict(collections.Counter(r.get('sub') for r in d if r['cls']=='slow')),f"| lost at {med([r['t2'] for r in d]):.2f} s, {med([r['T']-(r['t2'] or .2) for r in d]):.2f} before the end | then through {med([r['u'] for r in d]):.1f}, own {med([r['D'] for r in d]):.1f}, white {med([r['lead'] for r in d]):.0f}, nose {med([r['nose'] for r in d]):.0f}, slope {med([r['slope'] for r in d]):.0f}")
