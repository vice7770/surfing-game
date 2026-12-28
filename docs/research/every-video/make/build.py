# -*- coding: utf-8 -*-
# the page's data: the statistics' tables (moves.md of the stored test snaps, and of today's game when it is there), every clip with its list of moves, and the numbers of each move read in full
# python3 -I build.py <dump.json> <moves.md of the stored test snaps> <moves.md of today's game, or -> <CLIP-REGISTRY.md> <out data.js>
import json,re,sys,collections
dump,stored,today,registry,out=sys.argv[1:6]
D=json.load(open(dump))
reg=open(registry,encoding='utf-8').read()
url={}
for l in reg.split('\n'):
    m=re.match(r'\| \**(\d+)\** \| `([\w-]+)` \| (https://\S+)',l)
    if m: url[int(m[1])]=(m[2],m[3])
def cell(t):
    t=t.replace('°','').strip()
    if not t: return None
    m=re.match(r'\*\*(-?[\d.]+)\*\*(\+?)\s*(?:\((.*)\))?$',t)
    if not m: return {'text':t}
    r={'mid':float(m[1]),'s':[m[1]]};
    if m[2]: r['more']=True
    x=m[3] or ''
    q=re.search(r'(-?[\d.]+) to (-?[\d.]+)',x)
    if q: r['low'],r['high']=float(q[1]),float(q[2]); r['s']+=[q[1],q[2]]
    q=re.search(r'(\d+) moves?',x)
    if q: r['n']=int(q[1])
    q=re.search(r'(\d+) clips?',x)
    if q: r['clips']=int(q[1])
    q=re.search(r'of them (\d+) with a likely clock',x)
    if q: r['likely']=int(q[1])
    if 'n' not in r:
        q=re.search(r'(?:; |^)(\d+)$',x)
        if q: r['n']=int(q[1])
    return r
def tables(path):
    kinds=[]; cur=None; grp=None
    for l in open(path,encoding='utf-8'):
        l=l.rstrip('\n')
        if l.startswith('## '): cur={'title':l[3:],'intro':'','groups':[],'order':[],'notes':[]}; kinds.append(cur); grp=None; continue
        if cur is None: continue
        if l.startswith('| '):
            c=[x.strip() for x in l.strip('|').split(' | ')]
            c=[x.strip().strip('|').strip() for x in re.split(r'(?<!\\)\|',l)[1:-1]]
            if len(c)>1 and c[1]=='real': grp={'title':c[0],'rows':[]}; cur['groups'].append(grp); continue
            if c[0].startswith('---'): continue
            if grp is not None and len(c)>=3: grp['rows'].append({'label':c[0],'one':'°' in c[1],'real':cell(c[1]),'ours':cell(c[2]),'apart':c[3] if len(c)>3 else ''})
        elif l.startswith('- '): cur['order'].append(l[2:])
        elif l and not cur['groups'] and not cur['intro']: cur['intro']=l
        elif l: cur['notes'].append(l)
    return kinds
S=tables(stored); T=tables(today) if today!='-' else []
byT={k['title']:k for k in T}
kinds=[]
for k in S+[t for t in T if t['title'] not in {s['title'] for s in S}]:
    t=byT.get(k['title'])
    for g in k['groups']:
        tg=next((x for x in (t or {'groups':[]})['groups'] if x['title']==g['title']),None)
        for r in g['rows']:
            tr=next((x for x in (tg or {'rows':[]})['rows'] if x['label']==r['label']),None)
            r['game']=tr['ours'] if tr else None
        for x in (tg or {'rows':[]})['rows']:
            if not any(r['label']==x['label'] for r in g['rows']): g['rows'].append({'label':x['label'],'one':x['one'],'real':x['real'],'ours':None,'game':x['ours'],'apart':x['apart']})
    kinds.append(k)
def cut(L):
    # only what the clip shows: at least three known moments
    return {k:v for k,v in (L or {}).items() if k!='length' and sum(x is not None for x in v)>=3}
title={x['kind']:x['title'] for x in D['kinds']}; label={m['key']:(m['words'],m['unit'],m['group']) for m in D['measures']}
times={x['kind']:{t['key']:t['words'] for t in x['times']} for x in D['kinds']}
kindof={'bottom-top':'turn at the top','cutback':'turn back','pump':'pump','tube':'tube','stand-up':'standing up','air':'air','layback':'layback','floater':'along the white','fall':'fall','trim':'riding along','other':'something else'}
def clock(c):
    # the statistics program's own decision, so that the page and its tables say the same
    k=c['clock']; f=k['factor']; claim=(c.get('speed') or {}).get('claim') or ''
    if k['likely']: return {'kind':'likely','words':'Looks like real time, not proven'}
    if f and abs(f-1)>1e-6: return {'kind':'slowed','words':'Slowed %g times, measured'%round(1/f,1)}
    if f: return {'kind':'real','words':'Real time'}
    if claim=='slowed': return {'kind':'slowed-unknown','words':'Slowed, by how much is not known'}
    return {'kind':'unknown','words':'Clock not known'}
def readings(e,c):
    # the first letter is the reader of the body; the ones after it read the water: how often the same thing was read
    w=e['readers'][1:] if e['readers'] and e['readers'][0]==c.get('reader') else e['readers']
    return max(1,len(set(w)))
clips=[]
by=collections.defaultdict(list)
for c in D['clips']: by[c['clip']].append(c)
for n in sorted(by):
    cs=by[n]; c=max(cs,key=lambda x:len(x['list'])); ex=[]
    for e in sorted((e for e in D['examples'] if e['clip']==n),key=lambda e:e['near']):
        m=[]
        for k,v in e['measures'].items():
            if v is None: continue
            if k in times.get(e['kind'],{}): m.append({'g':'seconds','label':times[e['kind']][k],'v':round(v,2),'u':'s'})
            elif k in label: w,u,g=label[k]; m.append({'g':g,'label':w,'v':round(v,2),'u':u,**({'more':True} if k in e['more'] else {})})
        ex.append({'kind':e['kind'],'title':title[e['kind']],'at':round(e['near'],2),'words':e['words'],'readers':readings(e,c),'seconds':e['seconds'],'m':m,**({'lines':cut(e['lines'])} if cut(e['lines']) else {})})
    lst=[{'kind':kindof.get(l['move'],l['move']),'from':l['from'],'to':l['to'],'words':l.get('words') or '','water':l.get('water') or ''} for l in c['list']]
    if not lst: lst=sorted([{'kind':kindof.get(m['move'],m['move']),'from':round(m['span'][0],2),'to':round(m['span'][1],2),'words':m.get('words') or '','water':''} for m in c['moves'] if m.get('span')],key=lambda l:l['from'])
    clips.append({'n':n,'id':url.get(n,('',''))[0],'url':url.get(n,('',''))[1],'clock':clock(c),'camera':c.get('camera') or '','list':lst,'read':ex})
have={c['n'] for c in clips}; missing=[n for n in range(1,57) if n not in have and n!=4]
data={'at':D['at'],'oursLines':{k:{'n':v['n'],'lines':cut(v['lines'])} for k,v in D['ours'].items()},'clips':clips,'kinds':kinds,'missing':missing,'counts':{'clips':len(clips),'listed':sum(len(c['list']) for c in clips),'read':sum(len([e for e in c['read'] if e['kind']!='low']) for c in clips)}}
open(out,'w',encoding='utf-8').write('window.VIDEOS = '+json.dumps(data,ensure_ascii=False)+';\n')
print(data['counts'],'missing',missing,'kinds',[(k['title'],sum(len(g['rows']) for g in k['groups'])) for k in kinds],'bytes',len(json.dumps(data)))
print([ (c['n'],c['clock']['kind']) for c in clips])
