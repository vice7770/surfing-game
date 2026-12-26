# When the picture's width changed in a ride and how fast the sea ran at each width: python3 guard.py <file.json …>
import json,sys
for f in sys.argv[1:]:
    d=json.load(open(f)); r=d['rows']; t0=r[0][0]; print('==',d['arm'],d.get('as'),(d.get('page') or '').split('/')[-1],f.split('/')[-2])
    i=0; out=[]
    while i<len(r)-1:
        j=i
        while j<len(r)-1 and r[j][8]==r[i][8]: j+=1
        dt=(r[j][0]-r[i][0])/1000; sp=(r[j][5]-r[i][5])/dt if dt>0 else 0
        out.append(f"{r[i][8]:.0f}% from {(r[i][0]-t0)/1000:.0f} s (sea {r[i][5]:.0f}) for {dt:.0f} s: {sp:.2f}")
        i=j
    print('   '+'\n   '.join(out))
    slow=sum((b[0]-a[0])/1000 for a,b in zip(r,r[1:]))
    lost=slow-(r[-1][5]-r[0][5]); print(f'   whole run {slow:.0f} s, the sea lost {lost:.1f} s')
