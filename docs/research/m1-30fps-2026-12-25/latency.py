# Does the card's time tell the lag before the sea shows it? For each second of a ride: sea speed, width, and the time from a picture's last command until the card has finished it.
import json,sys
for f in sys.argv[1:]:
    d=json.load(open(f)); r=d['rows']; t0=r[0][0]; print('==',d['arm'],(d.get('page') or '').split('/')[-1]); i=0; line=[]
    while i<len(r)-1:
        j=i
        while j<len(r)-1 and r[j][0]-r[i][0]<1000: j+=1
        dt=(r[j][0]-r[i][0])/1000
        if dt<=0: break
        lat=sorted(x[13]-x[12] for x in r[i:j] if x[13] and x[12]); whole=sorted(x[13]-x[10] for x in r[i:j] if x[13] and x[10])
        line.append((r[i][5],(r[j][5]-r[i][5])/dt,r[i][8],lat[len(lat)//2] if lat else 0,lat[int(.9*len(lat))] if lat else 0,r[i][9]))
        i=j
    for k in range(0,len(line),1):
        a=line[k]; print(f'sea {a[0]:5.0f}  speed {a[1]:.2f}  width {a[2]:3.0f}  card done after {a[3]:5.1f} (9 of 10 within {a[4]:5.1f}) {"stands" if a[5] else ""}')
