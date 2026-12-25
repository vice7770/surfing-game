"""trace15.py <folder>[,<folder>] [seas]: line 7 for every group: of the rides saved, how many had less than 0.6 of the weight on the feet at some moment from 0.2 to 1.2 s today, and at least 0.75 all the time with the path; the lost ones the same way."""
import runpy,sys,io,os,contextlib,statistics as st
args=sys.argv[1:]; sys.argv=['rows15.py']+args
with contextlib.redirect_stdout(io.StringIO()): G=runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)),'rows15.py'))
pairs,life,least=(G[k] for k in('pairs','life','least')); T,Q,W=G['TWELVE'],G['PUMP'],G['TOWARD']
mid=lambda v:round(st.median(v),2) if v else None
for name,rows in(('R2',T[4:8]),('L2 at the stand',T[8:]),('pump, stick 0.2',Q[:6]),('pump, stick 1.0',Q[6:]),('R2, toward',W[0]),('L2, toward',W[1]),('pump, toward',W[2])):
    for x in(2.5,5):
        S=[];L=[];N=0
        for r in rows:
            for w,a,b in pairs(r):
                N+=1; la,lb=life(a),life(b)
                if la<x<=lb: S.append((least(w+(r,),a),least(w+(r+'+path',),b),la))
                if lb<x<=la: L.append((least(w+(r,),a),least(w+(r+'+path',),b),lb))
        f=lambda V:(len(V),sum(1 for a,b,_ in V if a is not None and a<.6),sum(1 for a,b,_ in V if a is not None and a<.6 and b is not None and b>=.75),mid([a for a,_,_ in V if a is not None]),mid([b for _,b,_ in V if b is not None]),mid([t for *_,t in V]))
        if N: s,l=f(S),f(L); print(f'{name:18s} of {N:3d}, by {x} s: saved {s[0]:2d}, light feet today {s[1]:2d}, and steady with the path {s[2]:2d}, least push {s[3]} -> {s[4]}, down today at {s[5]} | lost {l[0]:2d}, light feet today {l[1]}, least push {l[3]} -> {l[4]}, down at {l[5]}')
