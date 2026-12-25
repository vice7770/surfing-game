import numpy as np
H=np.array([1.79,1.93,2.07]); A=np.array([.048,.076,.114]); W=np.array([.39,.53,.57]); f=np.polyfit(H,A,1); w=np.polyfit(H,W,1)
for n,h,a,s in (('3.6',2.186,.1354,.644),('4.4',2.276,.1447,.683)):
    l=.114+(.038/.14)*(h-2.07); print(n,'line by last two',round(l,3),'ratio',round(a/l,2),'| line through three',round(np.polyval(f,h),3),'ratio',round(a/np.polyval(f,h),2),'| short side line',round(.57+(.04/.14)*(h-2.07),2),round(np.polyval(w,h),2),'run',s)
for n,x,c,t,floor in (('e18',25.31,.55,-.064,2.79),('f22',24.94,.632,-.065,2.79)): print(n,'at the foot',round((c-t)*3.11,2),'m over',round(floor+t*3.11,2),'m of water =',round((c-t)*3.11/(floor+t*3.11),2))
print('lab area/H2 at 2.2 m, top 1.7 / 1.4 m',round(.52-.35*1.7/2.2,3),round(.52-.35*1.4/2.2,3)); print('floor for 2.17 m at 0.75-0.77 of the low water:',[round(2.17/r+.2,2) for r in (.75,.77)])
