#!/usr/bin/env python3
"""summary16.py <out.jsonl.gz>: one line for each ride of order 16: size, sea, wave, hand, how long up (s), at 1, 2, 3 and 4 s [m ahead of the own crest, m/s through the water, nose, the crest's m/s], the farthest point [s, m] and the moment the wave is back [s, m/s, nose]."""
import sys,gzip,json; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from near16 import rides,at
from table16 import back
Q=rides(); g=lambda r:[round(r['D'],2),round(r['throughWater'],2),round(r['nose']),round(r['c'],2)] if r else None
with gzip.GzipFile(sys.argv[1],'wb',mtime=0) as f:
    for k in sorted(Q):
        d=Q[k]; far=max(d['rows'],key=lambda r:r['D']); b=back(d,k[0])
        f.write((json.dumps(dict(size=k[0],sea=k[1],wave=k[2],hand=k[3],up=round(min(d['up'],5.1),2),at=[g(at(d,t)) for t in(1,2,3,4)],far=[round(far['tS'],2),round(far['D'],2)],back=[round(b['tS'],2),round(b['throughWater'],2),round(b['nose'])] if b else None),separators=(',',':'))+'\n').encode())
print(len(Q))
