import json,statistics as st,sys
def load(c): return [(s,json.loads(l)) for s in sys.argv[1].split(',') for l in open(f'lb_ab_{c}_{s}.jsonl')]
D={c:load(c) for c in ('old','new')}
def line(name,R):
    F=[d['up'] if d['end']=='fell' else 99 for d in R]
    T=[]
    for d in R:
        a=d['rows']
        if len(a)>121: T.append(abs(a[120][5]-a[60][5]))
    v=[a['rows'][120][4] for a in R if len(a['rows'])>121]
    print(f'  {name:<34}',str(len(R)).rjust(3),'| down by',{u:sum(x<u for x in F) for u in (1,1.5,2,3,5)},'| still up at 8 s',sum(x==99 for x in F),'| median s',round(st.median(F),2) if F else None,'| nose turned in the first second of stick',round(st.median(T),1) if T else None,f'({len(T)})','| speed then',round(st.median(v),1) if v else None)
for c in ('old','new'):
    L=[d for _,d in D[c]]; S=[d for d in L if d['stand']]
    print(c,len(L),'tries,',sum(d['end']=='pop-up' for d in L),'fell in the pop-up,',len(S),'stood')
    line('all stands',S)
    line('nose 4 deg up or more at the stand',[d for d in S if d['rows'][0][9]>=4]); line('nose lower than that',[d for d in S if d['rows'][0][9]<4])
# matched: the same seed, surfer and wave, both stood with the nose low
A={(s,d['i'],d['wave']):d for s,d in D['old'] if d['stand']}; B={(s,d['i'],d['wave']):d for s,d in D['new'] if d['stand']}
K=sorted(set(A)&set(B)); good=[k for k in K if A[k]['rows'][0][9]<4 and B[k]['rows'][0][9]<4]
f=lambda d:d['up'] if d['end']=='fell' else 99
print('the same surfer on the same wave:',len(K),'pairs,',len(good),'of them caught in both')
for name,ks in (('all pairs',K),('caught',good)):
    print(' ',name,'| new lasts at least 0.5 s longer',sum(f(B[k])-f(A[k])>=.5 for k in ks),'| shorter',sum(f(A[k])-f(B[k])>=.5 for k in ks),'| about the same',sum(abs(f(A[k])-f(B[k]))<.5 for k in ks))
for k in good: print('   ',k,'old',f(A[k]),'new',f(B[k]),end=';')
print()
