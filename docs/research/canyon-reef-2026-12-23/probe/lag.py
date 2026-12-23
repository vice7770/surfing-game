# lag.py <try name> ...: how far each wave's crest is past the reef's edge, its pace in and along, and how long it has the whole shape (reads try.ts's output)
import json,os,sys
for f in sys.argv[1:]:
    R=json.load(open(os.path.join(os.environ.get('OUTDIR','.'),f+'.json')))['rows']; print(f)
    for w in sorted({r['wave'] for r in R}):
        q=[r for r in R if r['wave']==w and r['a']==2]; on=[r for r in q if -45<=r['front']<=55]
        if not on: continue
        lag=[(r['front'], r['zc']+(150-0.9004*(55-r['front']))) for r in on]; g=max(r['g'] for r in q); c=sorted(r['c'] for r in on)[len(on)//2]; H=sorted(r['H'] for r in on)[len(on)//2]
        near=lambda X:min(lag,key=lambda v:abs(v[0]-X)); T=(on[-1]['t']-on[0]['t']) or 1; full=[r for r in R if r['wave']==w and r['a']==0 and r['g']>0.8]
        print(f"   wave {w} at {on[0]['t']:.0f} s: H {H:.2f}, crest past the edge {' / '.join(f'{near(X)[1]:+.0f}' if abs(near(X)[0]-X)<6 else '-' for X in (45,20,0,-30))} m at x 45/20/0/-30; in {c:.1f}, along {(on[0]['front']-on[-1]['front'])/T:.1f}; whole shape {len(full)/20:.1f} s"+(f", x {full[0]['front']:.0f} to {full[-1]['front']:.0f}" if full else ''))
