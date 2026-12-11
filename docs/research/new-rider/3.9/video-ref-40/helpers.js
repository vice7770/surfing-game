// Console helpers used for clip 40 (paste into the page console after the main video plays, ads gone, 1440p set).
// seek(t): seek with a 3 s timeout, wait 450 ms after 'seeked', return video.currentTime (the stamp).
// sheet(times, cols, tileW): whole-frame survey tiles (finds moments, never measures).
// find(): centroid of dark pixels (shorts, hair) on a 640x360 copy, in source px (x4).
// draw4(times, CW, CH): four fixed-size crops (default 960x720 source) per screenshot, each stamped req/got/origin.
// draw1(t): one 790x594 crop at 1:1 (viewport 800x640, overlay canvas 790x594, scale 1.0).
// run(a,b): successive-frame difference (128x72) on the 24 fps grid, for cut detection.
const v=document.querySelector('video'); v.pause();
window.seek=(t)=>new Promise(res=>{let done=false;const f=()=>{if(done)return;done=true;v.removeEventListener('seeked',f);setTimeout(()=>res(v.currentTime),450)};v.addEventListener('seeked',f);setTimeout(()=>{if(!done){done=true;v.removeEventListener('seeked',f);res(v.currentTime)}},3000);v.currentTime=t;});
// canvas c (790x594, fixed top-left, z-index high) and context cx are created by the caller.
window.fo=document.createElement('canvas');fo.width=640;fo.height=360;window.fc=fo.getContext('2d',{willReadFrequently:true});
window.find=()=>{fc.drawImage(v,0,0,640,360);const d=fc.getImageData(0,0,640,360).data;let sx=0,sy=0,n=0;for(let y=60;y<360;y++)for(let x=0;x<640;x++){const i=(y*640+x)*4;if(d[i]<60&&d[i+1]<60&&d[i+2]<80){sx+=x;sy+=y;n++;}}return n>15?[sx/n*4,sy/n*4,n]:null;};
window.draw4=async(times,CW=960,CH=720,cy=0.5)=>{cx.fillStyle='#000';cx.fillRect(0,0,790,594);let i=0;for(const t of times){const got=await seek(t);let f=find()||[1280,700,0];const sx=Math.max(0,Math.min(2560-CW,Math.round(f[0]-CW/2))),sy=Math.max(0,Math.min(1440-CH,Math.round(f[1]-CH*cy)));const x=(i%2)*395,y=Math.floor(i/2)*297;cx.drawImage(v,sx,sy,CW,CH,x,y,395,297);cx.fillStyle='#ff0';cx.font='12px monospace';cx.fillText('req '+t.toFixed(3)+' got '+got.toFixed(3)+' ['+sx+','+sy+']',x+3,y+12);i++;}};
