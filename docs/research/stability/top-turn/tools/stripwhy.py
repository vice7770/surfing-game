# stripwhy.py TAG [arm] : the climbs that reach the videos' place (nose 30 up as seen, upper half, 4 m/s) beside the turns that come round: from the throw on, how lean, water, rail, feet, legs and speed go, and how each ends
# lean, roll, water: deg from the world's upright across the board, + toward the beach. over = the body beyond square to the water, + toward the beach (what a turn to the beach needs); rail = the board beyond flat on the water
import json,os,sys,glob,collections,numpy as np
T=os.environ['TT']+'/runs/'; tag=sys.argv[1]; arm=sys.argv[2] if len(sys.argv)>2 else 'test'; G={'climb':[], 'round':[]}; seenk=set()
for f in sorted(glob.glob(f'{T}{tag}-strip?.jsonl')):
    L=[]
    for l in open(f):
        try: L.append(json.loads(l))
        except Exception: pass
    C=L[0]['columns']; W=len(C); c=C.index; M=np.memmap(f[:-5]+'f32',dtype=np.float32,mode='r')
    for d in L:
        if d.get('kind')!='ride' or d['arm']!=arm or not d['count'] or d['name'].startswith('alone') or (len(sys.argv)>3 and not d['name'].endswith(sys.argv[3])) or (d['wave'],d['name']) in seenk: continue
        m=d['m']; s=m.get('sTop'); 
        if not s: continue
        seenk.add((d['wave'],d['name'])); high=s['nose']>=30 and s['face']>=.5 and s['v']>=4 and s['foam']>=0; rnd='c45' in m and m['top']['nose']>=10
        if not(high or rnd): continue
        a=np.array(M[d['at']*W:(d['at']+d['count'])*W]).reshape(-1,W).astype(float); g=lambda k:a[:,c(k)]; x,y,z,q=(g(k) for k in('qx','qy','qz','qw')); rd=np.degrees(np.unwrap(np.arctan2(-(1-2*(x*x+y*y)),-2*(x*z+q*y))))
        o=int(round(m['throw']['t']*60))-1; rd-=360*round(rd[o]/360); n=len(a) if d['fell'] is None else len(a)-1; water=g('roll')-g('rail')
        G['climb' if high and not rnd else 'round'].append(dict(d=d,o=o,n=n,nose=rd,seen=np.degrees(np.arctan2(2*(y*z-q*x),-2*(x*z+q*y))),lean=g('bank'),ask=g('ask'),water=water,over=g('bank')-water,rail=g('rail'),load=g('load'),reserve=g('reserve'),cop=g('copx')*100,legs=g('ext'),v=g('through'),slope=np.degrees(np.arctan(np.hypot(g('slopeX'),g('slopeZ')))),face=g('face')))
med=lambda L:f'{np.nanmedian(L):6.2f}' if len(L) and not np.all(np.isnan(L)) else '     -'
print(tag,arm,{k:(len(v),'from',len({r['d']['wave'] for r in v}),'starts') for k,v in G.items()})
for k,v in G.items():
    if not v: continue
    print(k,'| ends:',collections.Counter((r['d']['cause'],r['d']['test']) for r in v).most_common(4),'| falls after the throw, middle',med([(r['d']['fell'] or r['d']['ends'])-r['d']['m']['throw']['t'] for r in v]),'| lean at the end: to the wave',sum(r['lean'][r['n']-1]<0 for r in v),'to the beach',sum(r['lean'][r['n']-1]>=0 for r in v))
    print('   s from the throw  still up |  nose above  seen |  slope   face |   lean    ask  water   over   rail |   load reserve cop cm   legs |      v')
    for t in(-.2,-.1,0,.1,.2,.3,.4,.5,.6,.8):
        q=[(r,r['o']+int(round(t*60))) for r in v]; q=[(r,i) for r,i in q if 0<=i<r['n']]
        if len(q)>=max(3,.1*len(v)): print(f"   {t:5.1f}             {len(q):5d}    | ",*(med([r[e][i] for r,i in q]) for e in('nose','seen')),'|',*(med([r[e][i] for r,i in q]) for e in('slope','face')),'|',*(med([r[e][i] for r,i in q]) for e in('lean','ask','water','over','rail')),'|',*(med([r[e][i] for r,i in q]) for e in('load','reserve','cop','legs')),'|',med([r['v'][i] for r,i in q]))
    mx=lambda e:[float(np.nanmax(r[e][r['o']:r['n']])) for r in v if r['n']>r['o']+3]
    print('   the most after the throw, middle: over',med(mx('over')),'rail',med(mx('rail')),'lean',med(mx('lean')),'| rides whose body ever gets beyond square to the water:',sum(x>0 for x in mx('over')),', by 15 deg',sum(x>15 for x in mx('over')),'of',len(mx('over')),'| rides at the end of the reserve (0) at the throw',sum(r['reserve'][r['o']]<=.02 for r in v))
