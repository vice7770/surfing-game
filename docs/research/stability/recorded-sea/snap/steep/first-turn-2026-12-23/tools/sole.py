"""What if the feet could press further out, or the board's rail were round: the same waves and places, a surfer for each. Up by time, how fast the nose comes round, how near the sole's edge."""
import json,sys,collections,statistics as st
A=[]
for f in sys.argv[1:]:
    name=f.split('/')[-1].split('.')[0]; seed=int(''.join(c for c in name if c.isdigit()))
    for l in open(f):
        r=json.loads(l); r['seed']=seed
        if r['kind']=='approach' and r['plan'] and r['end']!='cut off': A.append(r)
B=collections.defaultdict(dict)
def arm(r):
    p=r['plan']; return (r['face'], 'straight' if p.get('push')==0 else (p.get('stance') or 'R2')+(f" trim {p['trim']}" if p.get('trim') else ''))
for r in A: B[(r['seed'],r['wave'],r['x'],r['plan']['dir'] if r['plan'].get('push')!=0 else 0)][arm(r)]=r
up=lambda r,t: r['end']!='fell' or r['up']>=t
faces=sorted({a[0] for v in B.values() for a in v}, key=lambda s:(s!='now' and s!='plain',s)); kinds=sorted({a[1] for v in B.values() for a in v})
for k in kinds:
    need=[(f,k) for f in faces if any((f,k) in v for v in B.values())]
    q=[v for v in B.values() if all(a in v for a in need)]
    if not q: continue
    print(f"{k}: {len(q)} matched rides")
    for a in need:
        R=[v[a] for v in q]; g=lambda i,t: [abs(r['climb'][round(t*10)][i]) for r in R if len(r['climb'])>round(t*10)+3]
        place=[abs(x[14]) for r in R for x in r['climb'][8:26] if x[3]>.1 and abs(x[4])>20]
        print(f"   {a[0]:<26} up 1.5 s {sum(up(r,1.5) for r in R):>3}  2.5 s {sum(up(r,2.5) for r in R):>3}  4 s {sum(up(r,4) for r in R):>3}  5.9 s {sum(up(r,5.9) for r in R):>3} | nose 1.0 s after the stick {st.median(g(0,1.2) or [0]):4.0f}, 1.5 s {st.median(g(0,1.7) or [0]):4.0f} | lean {st.median(g(4,1.2) or [0]):3.0f}, roll {st.median(g(16,1.2) or [0]):3.0f} | feet {1000*st.median(place or [0]):4.0f} mm out | speed {st.median(g(2,1.7) or [0]):4.1f}")
