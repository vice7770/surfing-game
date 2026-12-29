import json,sys,numpy as np
look=json.load(open(sys.argv[1]+'.json')); X=np.arange(look['w'])+look['x0']; k=int(sys.argv[2]); w=next(v for v in look['waves'] if v['wave']==k)
xs=[90,80,70,65,60,55,50,45,40,35,30,20,10,0]
print('crest / half / foot (solver), then with the wall crest / half / foot, m against the line at x 90; angle; height')
for t in [float(v) for v in sys.argv[3].split(',')]:
    f=min(w['frames'],key=lambda f:abs(f['t']-t)); A={c:np.array([np.nan if v is None else v for v in f[c]],float) for c in ('z','m','f','zd','md','fd','a','ad','y','low','g','white')}
    i=lambda x:x-look['x0']; print(f"t {f['t']}  crest at x90 z {A['z'][i(90)]:.1f}"); print('   x      '+' '.join(f'{x:6d}' for x in xs))
    for c in ('z','m','f','zd','md','fd'): print(f'  {c:3s}     '+' '.join(f"{A[c][i(x)]-A[c][i(90)]:6.1f}" for x in xs))
    for c in ('a','ad','g','white'): print(f'  {c:5s}   '+' '.join(f"{A[c][i(x)]:6.1f}" for x in xs))
    print('  height  '+' '.join(f"{(A['y']-A['low'])[i(x)]:6.2f}" for x in xs))
