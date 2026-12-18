"""Render a measured half-second map and a wave-by-wave timeline without dependencies."""
import csv, gzip, math
from collections import defaultdict
from html import escape
from pathlib import Path
here=Path(__file__).resolve().parent
def table(file):
    with (here/file).open() as f:return list(csv.DictReader(f))

def render():
    waves=defaultdict(list)
    for r in table('extent.csv'):
        waves[r['seed'],r['wave']].append(r)
    orders=table('drives.csv')
    starts=table('starts.csv')
    ink='#14374a'
    plain='#3851a3'
    on='#b14d1b'
    muted='#465f6c'
    palette=['#dfebee','#bcdadd','#7dbebd','#3a9297','#196578','#ef9c55','#bd4727']
    width,height=1000,595+len(waves)*40
    pic=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" font-family="system-ui,sans-serif">',
        '<title>Measured Canyon face angles and top turn timing</title>',
        '<desc>Two face maps at one sea tick, followed by the steep intervals, stock orders and reached orders for each recorded wave.</desc>']
    def box(x,y,w,h,fill):
        pic.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" fill="{fill}"/>')
    def text(x,y,label,size=14,color=ink,weight=450,align='start'):
        pic.append(f'<text x="{x:.2f}" y="{y:.2f}" font-size="{size}" fill="{color}" font-weight="{weight}" text-anchor="{align}">{escape(str(label))}</text>')
    def dot(x,y,c,r=4):
        pic.append(f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{r}" fill="{c}" stroke="white" stroke-width="1"/>')
    box(0,0,width,height,'#fafbf9')
    text(42,43,'Where the Canyon face gets steep',27,ink,740)
    tick='900'
    ref=next(o for o in waves['4','1'] if o['tick']==tick)
    text(42,72,f"Big 4 · wave 1 · {float(ref['fromStand_s']):.2f} s after the original stand · surface angle in degrees",16,muted)
    with gzip.open(here/'map.csv.gz','rt') as f:
        for row in csv.DictReader(f):
            if (row['seed'],row['wave'],row['tick'])!=('4','1',tick):continue
            d=int(row['dFoamX'])
            if abs(d)>10 or row['edge']=='1':continue
            x=(80 if row['view']=='plain' else 560)+(d+10)*18
            for j in range(25):
                cell=row[f'{j/4:.2f}']
                if not cell:continue
                slope,z=map(float,cell.split('/'))
                if z<=0:continue
                color=palette[sum(slope>=v for v in (10,15,20,25,35,40))]
                box(x,124+j*7.6,18.05,7.65,color)
    for x0,title in [(80,'Plain'),(560,'Pocket on')]:
        text(x0,107,title,18,ink,680)
        for j in range(0,25,8):text(x0-8,132+j*7.6,f'{j//4} m',13,muted,480,'end')
        for d in (-10,-5,0,5,10):text(x0+(d+10.5)*18,336,('foam' if not d else f'{d:+} m'),13,muted,480,'middle')
        pic.append(f'<path d="M{x0+189} 124 v190" stroke="#223b45" stroke-width="1.25" stroke-dasharray="4 3"/>')
    text(42,365,'Down each map, metres shoreward from the local crest. Across, metres along shore from foam toward the open face.',14,muted)
    for i,label in enumerate(['<10°','10–15°','15–20°','20–25°','25–35°','35–40°','≥40°']):
        x=56+i*130
        box(x,384,22,14,palette[i])
        text(x+30,396,label,13,ink,540)
    text(42,445,'When the turn is ordered',21,ink,700)
    dot(49,473,plain);text(61,478,'Original order',14)
    box(227,467,12,12,palette[5]);text(247,478,'Face ≥35° at a mapped point',14)
    dot(539,473,on,5);text(553,478,'Reached order on the steep face',14)
    def xt(t):return 156+float(t)*48
    for t in range(0,17,2):
        text(xt(t),511,str(t)+' s',13,muted,500,'middle')
    for i,((seed,wave),rows) in enumerate(waves.items()):
        y=537+i*40
        text(42,y+5,f'Big {seed} · w{wave}',14,ink,600)
        box(xt(0),y-6,768,12,'#e1e9ed')
        for t in range(0,17,2):box(xt(t)-.5,y-12,1,24,'#c7d4da')
        stand=float(rows[0]['sea_s'])-float(rows[0]['fromStand_s'])
        for row in rows:
            t=float(row['fromStand_s'])
            if 0<=t<=16 and int(row['pocketN35'] or 0)>0:box(xt(t)-3.5,y-6,7,12,palette[5])
        for a in orders:
            if (a['seed'],a['wave'],a['scan'],a['event'])==(seed,wave,'normal','order'):
                dot(xt(float(a['time'])-stand),y+5,plain)
        for a in starts:
            if (a['seed'],a['wave'],a['side'])==(seed,wave,'pocket'):
                dot(xt(float(a['sea_s'])-stand),y-5,on,5)
    text(42,height-23,'Time from the original stand. Each orange bar is one half-second sample. Overlapping dots can hide other orders.',14,muted)
    pic.append('</svg>')
    (here/'face.svg').write_text('\n'.join(pic)+'\n')
if __name__=='__main__':render()
