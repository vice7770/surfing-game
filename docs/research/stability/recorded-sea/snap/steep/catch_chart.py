"""Show the board, the rider and the two support margins of R45's later tap."""
import gzip
import json

from readers import score
from wave import here


def chart(before, after):
    svg = ['<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="800" viewBox="0 0 1000 800" role="img" aria-labelledby="title desc">',
           '<title id="title">Canyon · The catch after 90 degrees</title>',
           '<desc id="desc">The reference falls at 2.38 seconds. With the catch the nose reaches 93 degrees and both support margins stay positive. The knees still reach their limit.</desc>',
           '<rect width="1000" height="800" fill="#fafbf9"/><g font-family="Helvetica, Arial, sans-serif">']
    colors = ['#9e462b','#006b66']

    def text(x,y,label,size=15,color='#173246',weight=400,anchor='start'):
        svg.append(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" font-weight="{weight}" fill="{color}">{label}</text>')

    def line(x1,y1,x2,y2,color,width=1,dash=''):
        svg.append(f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{color}" stroke-width="{width}" {dash}/>')

    text(32,40,'Canyon  /  The catch after 90°',27,weight=700)
    text(962,38,'Seed 12   ·   wave 4   ·   R45   ·   60 Hz',16,anchor='end')
    dashed='stroke-dasharray="6 4"'
    for i, label in enumerate(['Shoulder lead only','With catch']):
        x=34+i*230
        line(x,77,x+34,77,colors[i],3,'' if i else dashed)
        text(x+45,82,label,16,colors[i],600)
    text(962,82,'Steering centred at 1.33 s',16,anchor='end')
    panels = [
        ('Board heading change  ·  degrees',-10,110,[0,45,90],lambda r:score.unwrap(r['trace'],0)),
        ('Rider course change  ·  degrees',-5,75,[0,30,60],lambda r:score.unwrap(r['trace'],1)),
        ('Across-board support margin',-.32,1,[0,.5,1],lambda r:[s[9] for s in r['support']]),
        ('Fore–aft support margin',-.32,1,[0,.5,1],lambda r:[s[10] for s in r['support']]),
    ]

    def x(i):
        return 84+4.8*i

    for j,(title,lo,hi,ticks,values) in enumerate(panels):
        top=130+j*151
        def y(v):
            return round(top+110*(hi-v)/(hi-lo),2)
        text(32,top-12,title,17,weight=600)
        if j>=2:
            svg.append(f'<rect x="84" y="{y(0)}" width="864" height="{top+110-y(0):.2f}" fill="#fbe8e0"/>')
        for k in range(0,181,30):
            line(x(k),top,x(k),top+110,'#dce4e6')
            if j==3:
                text(x(k),top+132,f'{k/60:g}',anchor='middle')
        line(x(80),top,x(80),top+110,'#526e7f',1.5,dashed)
        for t in ticks:
            line(x(0),y(t),x(180),y(t),'#8fa6b6' if t==0 or t==90 else '#dce4e6')
            text(72,y(t)+5,f'{t:g}',anchor='end')
        for i,r in enumerate((before,after)):
            data=values(r)[:181]
            assert min(data)>=lo and max(data)<=hi
            points=' '.join(f'{x(k):.1f},{y(v)}' for k,v in enumerate(data))
            dash='' if i else dashed
            svg.append(f'<polyline points="{points}" stroke="{colors[i]}" stroke-width="3" stroke-linejoin="round" {dash} fill="none"/>')
            if not i:
                last=len(data)-1
                svg.append(f'<circle cx="{x(last)}" cy="{y(data[-1])}" r="4" fill="{colors[i]}"/>')
                if not j:
                    line(x(last),y(data[-1])+5,x(last),y(data[-1])+28,colors[0],1.5)
                    text(x(last)+10,y(data[-1])+32,'Fall at 2.38 s',15,colors[0],600)
    text(517,748,'Seconds after reversal',16,anchor='middle')
    text(32,780,'Below zero, the projected balance point is outside reach. The rider with the catch stays up through 5.1 s.',15)
    return '\n'.join([*svg,'</g></svg>',''])


if __name__=='__main__':
    with gzip.open(here/'catch-pairs.jsonl.gz') as f:
        pair, = [g for g in map(json.loads,f) if g['stage']=='crest' and g['target']==45]
    (here/'catch-turn.svg').write_text(chart(pair['base'][2],pair['rides'][2]))
