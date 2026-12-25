"""play-lists.py <list name>: writes the ARMS and MORE settings of the explorations of hands a person could have (order 22, preparing its second step; known seas, nothing here is registered). y = steers on (drives.ts), push = the stick over for so many seconds and then never again, low = the nose held lower once the wave is back."""
import json,sys
G={'one':dict(play=[(0.2,to,soon,near,20) for to in(35,50) for soon in(0.5,0.9) for near in(0,4.5)],push=[(0.2,d) for d in(0.6,0.8,1.0,1.2,1.5)],like='l2'),
   'wide':dict(play=[],push=[],named=['pace0.2-70-4-5','pace0.2-70-4-5@r2','pace0.2-50-4-5','pace0.2-70-3-5','pace0.2-70-6-5','pace0.2-85-4-5'],more=['r2-0.2','p3i-0.2','line0.8-50-4-r2'],like='l2'),
   'fast':dict(play=[],push=[],named=['pace0.2-70-6-5','fast0.2-70-5-5','fast0.2-70-5.5-5','fast0.2-70-6-5','fast0.2-70-6.5-5','fast0.2-70-7-5','fast0.2-70-6-3','pace0.2-70-6-5@r2','fast0.2-70-6-5@r2'],like='l2'),
   'big':dict(play=[],push=[],named=['pace0.2-70-4-5','pace0.2-70-6-5','pace0.2-50-4-5','fast0.2-70-6-5','fast0.2-70-7-5','pace1-70-6-5','pace0.2-70-6-5@r2'],more=['r2-0.2','p3i-0.2'],like='l2'),
   'push':dict(play=[],push=[(0.2,d) for d in(0.8,1.0,1.1,1.2,1.3)],pushr2=[(0.2,d) for d in(1.0,1.2)],named=['pace0.2-70-6-5'],like='l2'),
   'late':dict(play=[],push=[(at,1.1) for at in(0.2,0.6,1)],pushr2=[(at,1.1) for at in(0.2,1)],pushpump=[(at,1.1) for at in(0.2,1)],more=['r2-0.2','r2-1','p3i-0.2','p3i-1'],like='l2'),
   'slow':dict(play=[],push=[(0.2,1.1)],named=['pace0.2-70-6-5','pace0.2-70-6-5e0.4','pace0.2-70-6-5e0.6','pace0.2-60-5-5','pace0.2-60-5-5e0.4','pace0.2-60-5-3e0.4','once0.2-30','once0.2-40','once0.2-50','once0.2-60','once0.2-40@r2','pace0.2-60-5-5e0.4@r2'],like='l2'),
   'gap':dict(play=[],push=[],named=['pace0.2-70-4-5','pace0.2-70-4-3','gap0.2-70-10-2','gap0.2-70-10-3','gap0.2-70-14-3','gap0.2-70-7-1','gap0.2-55-10-2','gap0.2-85-12-2'],like='l2'),
   'three':dict(play=[],push=[],named=['pace0.2-50-4-5','pace0.2-50-4-3','pace0.2-50-2-5','pace0.2-70-4-5','soft0.2-75-6-20','soft0.2-75-5-30','soft0.2-60-6-20','play0.2-75-6-20','play0.2-75-5-30','play0.2-60-6-20'],like='l2'),
   'low':dict(play=[],push=[],low=[(0.2,l,n) for l in(15,25,35) for n in(4.5,7)]+[(1,25,4.5),(1,25,7)],like='l2'),
   'low-r2':dict(play=[],push=[],low=[(0.2,l,n) for l in(15,25,35) for n in(4.5,7)]+[(1,25,4.5),(1,25,7)],like='r2'),
   'two':dict(play=[],push=[],soft=[(0.2,to,near,low) for to in(55,75) for near in(4.5,6) for low in(20,35)]+[(0.2,55,0,0),(0.2,35,0,0)],like='l2'),
   'two-r2':dict(play=[],push=[],soft=[(0.2,to,near,low) for to in(55,75) for near in(4.5,6) for low in(20,35)]+[(0.2,55,0,0),(0.2,35,0,0)],like='r2')}
g=G[sys.argv[1]]; hold={'l2':{'hold':'crouch','from':0},'r2':{'hold':'compress','from':0.2}}[g['like']]; M={}
for a in g['play']: M['y%g-%d-%g-%g-%d'%a]={'drive':'play%g-%d-%g-%g-%d'%a,**hold}
for at,d in g['push']: M['push%g-%g'%(at,d)]={'at':at,'over':d,**hold}
for at,d in g.get('pushr2',[]): M['push%g-%g-r2'%(at,d)]={'at':at,'over':d,'hold':'compress','from':0.2}
for at,d in g.get('pushpump',[]): M['push%g-%g-p3i'%(at,d)]={'at':at,'over':d,'hold':'crouch','from':0,'pump':0.3}
for a in g.get('soft',[]): M['s%g-%d-%g-%d'%a]={'drive':'soft%g-%d-%g-%d'%a,**hold}
for a in g.get('named',[]):
    n,_,h=a.partition('@'); M[n+'-'+(h or g['like'])]={'drive':n,**({'hold':'compress','from':0.2} if h=='r2' else hold)}
for a in g.get('low',[]): M[g['like']+'-%g-low%d-%g'%a]={'at':a[0],'aim':55,'low':a[1],'near':a[2],**hold}
print('ARMS=straight,l2-0.2,l2-1,line0.8-50-4-l2,line0.8-40-4-l2,'+''.join(m+',' for m in g.get('more',[]))+','.join(M)); print('MORE='+json.dumps(M,separators=(',',':')))
