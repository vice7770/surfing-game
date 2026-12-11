// Paste into the page console (javascript_tool) on the YouTube watch page, viewport 800x640, quality hd1440.
// Installs: overlay canvas #ovl (800x640), seekTo(t) with timeout, panels(list, cols), and the frame-grid probe.
document.querySelectorAll('#ovl').forEach(e=>e.remove());
const c=document.createElement('canvas');c.id='ovl';c.width=800;c.height=640;
c.style.cssText='position:fixed;left:0;top:0;z-index:2147483647;width:800px;height:640px;background:#000';
document.body.appendChild(c);
window.V=document.querySelector('video'); window.C=c;
window.seekTo=(t)=>new Promise(res=>{const v=V;let done=false;const f=()=>{if(done)return;done=true;v.removeEventListener('seeked',f);setTimeout(()=>res(v.currentTime),120)};v.addEventListener('seeked',f);v.currentTime=t;setTimeout(f,2500)});
// L = [[t,x0,y0,w,h],...] source crops (2560x1440 stream); each is drawn with aspect kept and stamped "req t got t".
window.panels=async(L,cols)=>{const g=C.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,800,640);const n=L.length,rows=Math.ceil(n/cols),pw=800/cols,ph=640/rows;
 for(let i=0;i<n;i++){const [t,x0,y0,w,h]=L[i];const got=await seekTo(t);const s=Math.min(pw/w,ph/h);
  g.drawImage(V,x0,y0,w,h,(i%cols)*pw,Math.floor(i/cols)*ph,w*s,h*s);g.fillStyle='#ff0';g.font='12px monospace';
  g.fillText('req '+t.toFixed(3)+' got '+got.toFixed(3)+' s'+s.toFixed(2),(i%cols)*pw+3,Math.floor(i/cols)*ph+12);}return 1};
// Frame grid: seek on a 1/120 s grid, difference 256x144 copies. Exact duplicates between large steps => true fps = 120/period.
window.gridProbe=async(t0,n)=>{const s=document.createElement('canvas');s.width=256;s.height=144;const g=s.getContext('2d',{willReadFrequently:true});let prev=null;const r=[];
 for(let i=0;i<n;i++){const t=t0+i/120;const got=await seekTo(t);g.drawImage(V,0,0,256,144);const d=g.getImageData(0,0,256,144).data;let diff=-1;
  if(prev){diff=0;for(let k=0;k<d.length;k+=4)diff+=Math.abs(d[k]-prev[k])+Math.abs(d[k+1]-prev[k+1]);}prev=d.slice();r.push(got.toFixed(4)+':'+(diff/1000).toFixed(1));}return r.join(' ')};
// Used: panels([[188.5,450,500,800,640]],1) = a 1:1 crop (800x640 source px -> 800x640 canvas px).
