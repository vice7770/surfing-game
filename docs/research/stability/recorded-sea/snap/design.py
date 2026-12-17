import json,sys
def press(id,**p):return dict(id=id,until=0,legs=[[0,1],[4,1]],**p)
def fins(k=0,t=.4,short=False):
    return dict(fins=[[0,1],[round(t-.001,4),1],[t,k]]+([[round(t+.2,4),k],[round(t+.4,4),1],[4,1]] if short else [[4,k]]))
def throw(t,d=.22,wind=0):
    a=round(t-wind,4)
    start=[[0,0],[round(a-.001,4),0],[a,-100]] if wind else [[0,0]]
    return dict(tw=start+[[round(t-.001,4),-100 if wind else 0],[t,100],[round(t+d,4),100],[round(t+d+.001,4),0]],holdFrom=a-.0001,hold=wind+d+.0002)
button=dict(button=[0,1])
def back(cm,start=0,pace=.45):
    return dict(body=[[start,0],[round(start+pace,4),-cm/100],[4,-cm/100]])
def save(n,p):
    with open('for-codex/'+n+'.json','w') as f:
        print('[',',\n'.join(map(json.dumps,p)),']',file=f)
if __name__=='__main__' and sys.argv[1]=='timing':
    save('timing',[press('S'),press('P',**button),press('Pz',**button,**fins())]+
      [press(str(i),**button,**throw(*params),**fins()) for i,params in enumerate([(.35,),(.45,),(.55,),(.65,),(.45,.30),(.45,.27,.15),(.55,.27,.2),(.65,.27,.2)])]+
      [press('B'+str(k),**back(30,0,k/100),**fins()) for k in (35,50,65)])
if __name__=='__main__' and sys.argv[1]=='matrix':
    T=dict(**button,**throw(.65))
    cases=[]
    for base,p in [('S',{}),('P',button),('T',T)]:
        cases.append(press(base,**p))
        for suffix,share,short in [('h',.5,True),('z',0,True),('H',.5,False),('Z',0,False)]:
            cases.append(press(base+suffix,**p,**fins(share,.4,short)))
    for base,p in [('15',back(15,0,.5)),('30',back(30,0,.5)),('T30',dict(**T,**back(30,0,.5))),('D',dict(**T,**back(30,.45,.45)))]:
        cases.extend([press(base,**p),press(base+'Z',**p,**fins())])
    cases.extend([press('Lz',**T,**fins(0,.60,True)),press('LZ',**T,**fins(0,.60)),press('Tq',**T,**fins(.25,.4,False))])
    save('matrix',cases)
if __name__=='__main__' and sys.argv[1]=='station':
    save('station',[p for p in json.load(open('for-codex/matrix.json')) if p['id'] in ('PZ','TZ','15Z','30Z','T30Z','DZ')])
if __name__=='__main__' and sys.argv[1]=='coverage':
    taken={p['id'] for p in json.load(open('for-codex/station.json'))}
    save('coverage',[p for p in json.load(open('for-codex/matrix.json')) if p['id'] not in taken])
