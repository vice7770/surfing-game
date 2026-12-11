// Install in the YouTube watch page (javascript_tool). Overlay canvas, stamped tiles/frames.
(()=>{
const v=document.querySelector('video');
let c=document.getElementById('rd');
if(!c){c=document.createElement('canvas');c.id='rd';c.style.cssText='position:fixed;left:0;top:0;z-index:2147483647;background:#000';document.body.appendChild(c);}
const ctx=c.getContext('2d');
function seek(t,ms=3000){return new Promise(res=>{const to=setTimeout(()=>{v.removeEventListener('seeked',f);res(false)},ms);
 const f=()=>{clearTimeout(to);setTimeout(()=>res(true),120)};v.addEventListener('seeked',f,{once:true});v.currentTime=t;});}
// tiles: list of times, cols, tile w,h ; stamps req t / got t
async function sheet(times,cols,tw,th){v.pause();c.width=cols*tw;c.height=Math.ceil(times.length/cols)*th;ctx.fillStyle='#000';ctx.fillRect(0,0,c.width,c.height);
 for(let i=0;i<times.length;i++){const ok=await seek(times[i]);const x=(i%cols)*tw,y=Math.floor(i/cols)*th;
 ctx.drawImage(v,0,0,v.videoWidth,v.videoHeight,x,y,tw,th);ctx.fillStyle='#ff0';ctx.font='11px monospace';
 ctx.fillText(times[i].toFixed(3)+'/'+v.currentTime.toFixed(3)+(ok?'':'!'),x+2,y+11);}return 'done';}
// single crop frame at 1:1: sx,sy,sw,sh source crop drawn at native size
async function frame(t,sx,sy,sw,sh){v.pause();c.width=sw;c.height=sh+14;const ok=await seek(t);ctx.drawImage(v,sx,sy,sw,sh,0,14,sw,sh);
 ctx.fillStyle='#000';ctx.fillRect(0,0,sw,14);ctx.fillStyle='#ff0';ctx.font='12px monospace';ctx.fillText('req '+t.toFixed(4)+' got '+v.currentTime.toFixed(4)+(ok?'':' !'),2,11);return v.currentTime;}
// frame-grid test: seek on 1/120 s grid, diff 256x144 copy against previous
async function grid(t0,n){const s=document.createElement('canvas');s.width=256;s.height=144;const g=s.getContext('2d');let prev=null,out=[];
 for(let i=0;i<n;i++){const t=t0+i/120;await seek(t);g.drawImage(v,0,0,256,144);const d=g.getImageData(0,0,256,144).data;let diff=0;if(prev){for(let k=0;k<d.length;k+=4)diff+=Math.abs(d[k]-prev[k]);diff=Math.round(diff/(d.length/4));}
 prev=d.slice();out.push([+t.toFixed(4),+v.currentTime.toFixed(4),diff]);}return out;}
window.RD={v,c,ctx,seek,sheet,frame,grid};
})();

// Added after install (pasted into the page the same way): crop-sheet and scaled single frame.
// RD.csheet(times,cols,tw,th,sx,sy,sw,sh): a sheet of tiles, each a fixed source crop (sx,sy,sw,sh) drawn at tw x th, stamped req/got.
// RD.sframe(t,sx,sy,sw,sh): one source crop drawn into 790x580 (about 0.75x for a 1060x790 crop), stamped req/got.
// Frame-grid result (RD.grid(300.0,60)): per-step diffs [0,0,0,13,12,0,12,0,0,12,13,0,12,0,0,13,...]; a period of 6 steps (0.05 s) holds 3 new pictures = 60 pictures/s; 0 stamps off by > 0.012 s.
