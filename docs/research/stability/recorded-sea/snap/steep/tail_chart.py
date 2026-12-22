"""Rebuild the early steep-face comparison with the measured centre-fin flow."""
import gzip
import json

from readers import score
from tail_review import here, motion


def chart(rides):
    colors = ['#56697f', '#006f68']
    svg = ['<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="856" viewBox="0 0 1000 856" role="img" aria-labelledby="title desc">',
           '<title id="title">Canyon steep Snap. A brief shoulder lead after RB release</title>',
           '<desc id="desc">The tail first moves inward as the rider winds, then swings farther outward. Both riders stay up. The shoulder lead uses more balance reserve at the exit.</desc>',
           '<rect width="1000" height="856" fill="#fafbf9"/>',
           '<g font-family="Helvetica, Arial, sans-serif" fill="#172f40">']
    def text(x,y,label,size=15,color='#172f40',weight=400,anchor='start'):
        svg.append(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" font-weight="{weight}" fill="{color}">{label}</text>')
    def line(x1,y1,x2,y2,color):
        svg.append(f'<line x1="{x1}" x2="{x2}" y1="{y1}" y2="{y2}" stroke="{color}"/>')
    def band(x,y,w,h,fill):
        svg.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}"/>')
    text(32,38,'Canyon  /  The tail on a steep face',26,weight=700)
    text(964,36,'Seed 12   ·   wave 4   ·   0.2 s R44   ·   60 Hz',16,anchor='end')
    dashed = 'stroke-dasharray="7 4"'
    for i, label in enumerate(['Face balance','With shoulder lead']):
        x = 33+210*i
        dash = '' if i else dashed
        svg.append(f'<path d="M{x} 75 h40" stroke="{colors[i]}" stroke-width="3" {dash}/>')
        text(x+50,80,label,16,colors[i],600)
    bands = [(25,40,'#f3e4bf'),(40,52,'#d0ece6')]
    for x,label,(_,_,color) in zip((532,731),('RB held','Shoulders lead'),bands):
        band(x,66,21,17,color)
        text(x+31,80,label,16)
    panels = [
        ('Outward tail speed through local water  ·  m/s',-.55,.8,[-.4,0,.4,.8],lambda r:[s[2] for s in motion(r)]),
        ('Board heading change  ·  degrees',-18,70,[0,30,60],lambda r:score.unwrap(r['trace'],0)),
        ('Rider course change  ·  degrees',-5,45,[0,20,40],lambda r:score.unwrap(r['trace'],1)),
        ('Balance reserve  ·  fraction remaining',0,.85,[0,.4,.8],lambda r:[v[3] for v in r['trace']]),
    ]
    def x(i):
        return 86+7.2*i
    for j,(title,lo,hi,ticks,values) in enumerate(panels):
        top=132+j*166
        def y(v):
            return round(top+121*(hi-v)/(hi-lo),2)
        text(32,top-12,title,17,weight=600)
        for a,b,color in bands:
            band(x(a),top,x(b)-x(a),121,color)
        for i in range(0,121,15):
            line(x(i),top,x(i),top+121,'#dce4e6')
            if j==3:
                text(x(i),top+145,f'{i/60:g}',anchor='middle')
        for v in ticks:
            line(x(0),y(v),x(120),y(v),'#92a7b3' if v==0 else '#dce4e6')
            text(72,y(v)+5,f'{v:g}',anchor='end')
        for i,r in enumerate(rides):
            data=values(r)[:121]
            assert lo<=min(data)<=max(data)<=hi
            points=' '.join(f'{x(k):.1f},{y(v)}' for k,v in enumerate(data))
            dash = '' if i else dashed
            svg.append(f'<polyline points="{points}" stroke="{colors[i]}" stroke-width="3" stroke-linejoin="round" {dash} fill="none"/>')
    text(520,808,'Seconds after reversal',16,anchor='middle')
    text(32,839,'Both riders keep RT down, centre steering at 1.33 s and remain standing through 5.1 s.',15,'#465e6a')
    return '\n'.join([*svg,'</g></svg>',''])


if __name__ == '__main__':
    with gzip.open(here/'tail-pairs.jsonl.gz') as f:
        rides = [g['rides'][1] for g in map(json.loads,f) if g['stage'] in ('new','select') and g['target']==44]
    assert len(rides)==2 and all(r['fell'] is None for r in rides)
    assert [i for i,row in enumerate(rides[1]['coil']) if row[0]]==list(range(40,52))
    assert all(w for r in rides for w,*_ in list(motion(r))[:121])
    (here/'tail-turn.svg').write_text(chart(rides))
