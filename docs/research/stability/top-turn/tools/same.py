# same.py NAME NUMBERS.json : one set of numbers in the bench's law and in the game's own form, the same presses and throws from the named starts (ONE): do they ride the same?
import sys,os,json
sys.argv=[sys.argv[0],*sys.argv[1:]]; name,num=sys.argv[1:3]
sys.argv=['seek2.py',name,'1','1',os.environ.get('LANES','1'),'none']
src=open(os.environ['TT']+'/py/seek2.py').read().rsplit('main()',1)[0]; exec(src)
f=f'{T}/seek/{name}'; x=np.array([json.load(open(num))['x'].get(k,v) for k,v in zip(K,x0)])
own=setof; sets=[]; os.environ.pop('FORM',None); a=own(x); os.environ['FORM']='1'; b=own(x)
P=resthands([x,x]);
for p in P: p['set']=a if p['name'].endswith(' c0') else b
_h=resthands; globals()['onehands']=lambda Xs: P
R=searide([x,x],f,'all'); seatell(R,['bench','form'])
for c,w,r in sorted(R,key=lambda q:(q[1],q[2]['name'].split()[2],q[0])): m=r['m']; t=m.get('sTop') or {}; print(r['name'],'up',t.get('nose'),'at',t.get('face'),'load',t.get('load'),'level',m.get('s0'),'45',m.get('s45'),'over',m.get('over'),'falls',r['fell'],r['test'])
