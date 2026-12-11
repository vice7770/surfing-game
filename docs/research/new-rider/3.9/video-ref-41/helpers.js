// Paste into javascript_tool on the YouTube watch page. Provides H.seek(t), H.sheet(times,{x,y,w,h,cols,tw,th}), H.frame(t,{x,y,w,h}), H.grid(t0,n)
window.H = (function(){
  const v=document.querySelector('video');
  v.pause();
  function seek(t,wait=500){return new Promise(res=>{let done=false;const f=()=>{if(done)return;done=true;v.removeEventListener('seeked',f);setTimeout(()=>res(v.currentTime),wait)};v.addEventListener('seeked',f);setTimeout(f,3000);v.currentTime=t;});}
  let cv=document.getElementById('H_cv');
  if(!cv){cv=document.createElement('canvas');cv.id='H_cv';cv.style.cssText='position:fixed;left:0;top:0;z-index:2147483647;background:#000';document.body.appendChild(cv);}
  async function frame(t,c){ // c = source crop {x,y,w,h}; drawn 1:1 into canvas
    const got=await seek(t);cv.width=c.w;cv.height=c.h+16;const g=cv.getContext('2d');
    g.drawImage(v,c.x,c.y,c.w,c.h,0,16,c.w,c.h);g.fillStyle='#000';g.fillRect(0,0,c.w,16);g.fillStyle='#ff0';g.font='13px monospace';
    g.fillText('req '+t.toFixed(3)+' got '+got.toFixed(3),4,12);return got;}
  async function sheet(times,c,cols,tw){ // tiles keep aspect
    const th=Math.round(tw*c.h/c.w),rows=Math.ceil(times.length/cols);cv.width=cols*tw;cv.height=rows*(th+14);const g=cv.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,cv.width,cv.height);
    const out=[];for(let i=0;i<times.length;i++){const got=await seek(times[i]);const X=(i%cols)*tw,Y=Math.floor(i/cols)*(th+14);
      g.drawImage(v,c.x,c.y,c.w,c.h,X,Y+14,tw,th);g.fillStyle='#ff0';g.font='11px monospace';g.fillText(times[i].toFixed(2)+'/'+got.toFixed(2),X+2,Y+11);out.push(got);}return out;}
  async function grid(t0,n){ // difference 256x144-ish copies on a 1/120 grid
    const s=document.createElement('canvas');s.width=64;s.height=114;const g=s.getContext('2d');let prev=null;const d=[];
    for(let i=0;i<n;i++){const t=t0+i/120;const got=await seek(t,250);g.drawImage(v,0,0,64,114);const a=g.getImageData(0,0,64,114).data;
      let df=0;if(prev){for(let k=0;k<a.length;k+=4)df+=Math.abs(a[k]-prev[k]);}prev=a.slice();d.push([+got.toFixed(4),Math.round(df/ (64*114))]);}return d;}
  return {v,seek,frame,sheet,grid,cv};
})();

// Also used (paste after H exists):
// H.multi(list,w,h): list of {t,cx,cy}; draws w x h source crops centred on (cx,cy), 1:1, each stamped 'req t got t xX yY'.
H.multi=async function(list,w,h){const cv=H.cv,v=H.v;cv.width=w*list.length;cv.height=h+16;const g=cv.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,cv.width,cv.height);const out=[];
for(let i=0;i<list.length;i++){const it=list[i];const got=await H.seek(it.t);let x=Math.max(0,Math.min(1080-w,Math.round(it.cx-w/2))),y=Math.max(0,Math.min(1920-h,Math.round(it.cy-h/2)));
g.drawImage(v,x,y,w,h,i*w,16,w,h);g.fillStyle='#ff0';g.font='12px monospace';g.fillText('req '+it.t.toFixed(3)+' got '+got.toFixed(3)+' x'+x+' y'+y,i*w+2,12);out.push([it.t,got,x,y]);}return out;};
// cutscan(t0,t1): whole-frame 64x114 difference at 1/24 s steps (a hard cut would spike well above the ~8-21 seen here)
window.cutscan=async function(t0,t1){const s=document.createElement('canvas');s.width=64;s.height=114;const g=s.getContext('2d');let prev=null;const d=[];
for(let t=t0;t<t1;t+=1/24){const got=await H.seek(t,200);g.drawImage(H.v,0,0,64,114);const a=g.getImageData(0,0,64,114).data;let df=0;if(prev){for(let k=0;k<a.length;k+=4)df+=Math.abs(a[k]-prev[k])+Math.abs(a[k+1]-prev[k+1])+Math.abs(a[k+2]-prev[k+2]);}prev=a.slice();d.push([+got.toFixed(2),Math.round(df/(64*114*3))]);}return d;};
