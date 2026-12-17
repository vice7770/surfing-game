import json,sys
L=[]
for f in sys.argv[1:]:
    for l in open(f):
        d=json.loads(l)
        if d['stand']: L.append(d)
def tab(name,key,bins):
    print(name)
    for a,b in bins:
        R=[d for d in L if a<=key(d)<b]
        if R:
            F=[d['up'] if d['end']=='fell' else 99 for d in R]
            print(f'   {a:>6} to {b:<6}',str(len(R)).rjust(4),'rides | down by 1 s',sum(x<1 for x in F),'| 1.5 s',sum(x<1.5 for x in F),'| 2 s',sum(x<2 for x in F),'| 3 s',sum(x<3 for x in F),'| past 5 s',sum(x>=5 for x in F))
print(len(L),'stands')
tab('speed through the water at the stand, m/s',lambda d:d['rows'][0][4],[(0,3.4),(3.4,3.8),(3.8,4.2),(4.2,5),(5,6),(6,9)])
tab('nose at the stand, deg (up +)',lambda d:d['rows'][0][9],[(-30,-16),(-16,-10),(-10,-4),(-4,4),(4,9),(9,30)])
tab('metres ahead of the crest at the stand',lambda d:d['rows'][0][6] if d['rows'][0][6] is not None else -9,[(-9,0.6),(.6,1.2),(1.2,2),(2,3),(3,4),(4,9)])
tab('bar at the stand',lambda d:d['rows'][0][3],[(0,.4),(.4,.56),(.56,.62),(.62,.68),(.68,.74),(.74,1)])
E=sorted((d for d in L if d['end']=='fell' and d['up']<1.5),key=lambda d:d['rows'][0][9])
print('the early ones: speed, nose, ahead, roll, bar -> seconds')
for d in E: a=d['rows'][0]; print('  ',a[4],a[9],a[6],a[2],a[3],'->',d['up'],'|',d['way'] if 'way' in d else 'sit',d.get('sprint'),'| speed at 0.5 s',d['rows'][30][4] if len(d['rows'])>30 else '--','nose',d['rows'][30][9] if len(d['rows'])>30 else '--')
