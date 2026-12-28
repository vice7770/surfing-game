import json,math,sys
# the turn back: from the throw on; when the board has come round by 10, 60, 120 and 150 degrees, the quickest rate, the mean from 10 to 120, the pull and the tilts there
for l in open(sys.argv[1]):
    q=json.loads(l)
    if q.get('trunk') or 'rows' not in q: continue
    R=q['rows']; H=[]; T=[]; tilt=[]; way=-1
    for r in R:
        x,y,z,w=r['lie']; n=[2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y)]; up=[2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x)]
        h=math.degrees(math.atan2(-n[2],way*n[0])); 
        if H: h=H[-1]+(h-H[-1]+180)%360-180
        H.append(h); T.append(r['t']); tilt.append(math.degrees(math.asin(max(-1,min(1,way*(up[0]*n[2]-up[2]*n[0])/math.hypot(n[0],n[2]))))))
    k=next((i for i,t in enumerate(T) if t>=q['t2']),len(T)-1); j=max(range(k,len(T)),key=lambda i:H[i]) if k<len(T) else k
    # the line is left at the largest heading after the throw, before it falls by 10
    top=H[k]; j=k
    for i in range(k,len(T)):
        if H[i]>top: top=H[i]; j=i
        if top-H[i]>10: break
    at=lambda d: next((i for i in range(j,len(T)) if top-H[i]>=d),None)
    a,b,c,e=at(10),at(60),at(120),at(150); f=lambda i: None if i is None else round(T[i]-T[j],2)
    rate=max([(H[i-6]-H[i])/(T[i]-T[i-6]) for i in range(max(j,6),len(T))] or [0])
    end=c or len(T)-1; pull=None
    if a and end>a+5:
        v=[math.hypot(r['speed'][0],r['speed'][2]) for r in R]; pull=round(sum(v[a:end])/len(v[a:end])*math.radians(H[a]-H[end])/(T[end]-T[a])/9.81,2)
    s=R[a or j:end+1] or R[-1:]
    print(f"{q['case']:10s} t2 {q['t2']} x{q['x']} l{q['let']} heading {top:4.0f} leaves +{T[j]-q['t2']:.2f} | 10/60/120/150 deg back after {f(a)} {f(b)} {f(c)} {f(e)} | quickest {rate:.0f} deg/s | pull {pull} | tilt most {-min(tilt[j:]):.0f} mean {-sum(tilt[(a or j):end+1])/max(1,len(tilt[(a or j):end+1])):.0f} | speed {R[j]['through']:.1f} | load {sum(x['load'] or 0 for x in s)/len(s):.2f} | sole {sum(x['sole'] for x in s)/len(s):.2f} | {q['fell']} {q['why']} all {top-min(H[j:]):.0f}")
