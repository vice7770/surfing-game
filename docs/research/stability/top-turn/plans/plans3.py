# s3: the crossing piece by piece. Trunks: full stick and R2 from the stand let go 56 before along the wave; a second low turn from B s with L2 or with R2 held on; the stick straight over at T. Every arm at every T.
import json,sys
B=sys.argv[1]; first=json.load(open(B+'/plans/s1c.json'))[0]['steps'][0]; P=[]
HIPS=[0,.4,100]; LIGHT=[0,.25,.4]; R='swing body roll'
ARMS={'today':({},None),'cross':(dict(cross=1),None),'go':({},'go'),'press':({},'press'),'light':(dict(light=LIGHT),'go'),'hips':(dict(hips=HIPS),None),'reads':(dict(reads=R),None),
 'cross+light':(dict(cross=1,light=LIGHT),'go'),'cross+hips':(dict(cross=1,hips=HIPS),None),'all':(dict(cross=1,light=LIGHT,hips=HIPS,reads=R),'go')}
for leg in 'LC':
    for b in (6.38,6.45):
        t=f'{leg}{b}'; low={'l2':[1,0,.2],'r2':0} if leg=='L' else {'r2':1}
        P.append({'name':'to-'+t,'steps':[first,{'stick':0,'until':{'since':b}},{'stick':1,**low,'until':{'since':7.9}},{}],'trims':False,'ends':12})
        for a,(s,legs) in ARMS.items():
            for k in range(8):
                T=round(7.95+.1*k,2); free={'l2':0,'r2':0}
                # the legs let go as the nose passes 20 up (from the beach), or at the throw at the latest; pressed again (L2) at the throw
                st=[{'until':{'since':T}}] if not legs else [{'until':{'seen':20,'since':T}},{**free,'until':{'since':T}}]
                over={'stick':-1,**({} if not legs else {'l2':[1,0,.05],'r2':0} if legs=='press' else free),'until':{'t':1.5}}
                P.append({'name':f'{t} {a} {T}','from':{'of':'to-'+t,'step':3},'steps':[*st,over,{'stick':0}],'trims':False,'ends':T+2.5,**({'set':s} if s else {})})
json.dump(P,open(B+'/plans/s3.json','w')); print(len(P))
