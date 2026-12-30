const h=await hold(), H=h.hooks, gl=H.canvas.getContext('webgl2'), x=gl.getExtension('EXT_disjoint_timer_query_webgl2'); if(!x) return 'no timer'; if(!window.warmed) return 'not warmed up';
const frame=()=>new Promise((d)=>requestAnimationFrame(d)), K=['today','flat','new'], got={today:[],flat:[],new:[]}, t0=performance.now(); let rounds=0;
while (performance.now()-t0<SECS*1000) { for (let j=0;j<3;j+=1) { const k=K[(j+rounds)%3]; kind(k);
  for (let n=0;n<3;n+=1){ H.renderView(h.camera); await frame(); }
  const qs=[]; for (let n=0;n<8;n+=1){ const q=gl.createQuery(); gl.beginQuery(x.TIME_ELAPSED_EXT,q); H.renderView(h.camera); gl.endQuery(x.TIME_ELAPSED_EXT); qs.push(q); await frame(); }
  for (let n=0;n<200 && !gl.getQueryParameter(qs.at(-1),gl.QUERY_RESULT_AVAILABLE);n+=1) await frame();
  if(!gl.getParameter(x.GPU_DISJOINT_EXT)) got[k].push(...qs.map((q)=>gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6)); qs.forEach((q)=>gl.deleteQuery(q));
} rounds+=1; }
kind('new'); H.renderView(h.camera); await put('price-LABEL-'+h.step,0.85); kind('today');
const at=(a,p)=>[...a].sort((m,n)=>m-n)[Math.floor(p*(a.length-1))], P=[['tenth',.1],['quarter',.25],['middle',.5]], more=(a,b)=>P.map(([n,p])=>`${n} ${(at(got[a],p)-at(got[b],p)).toFixed(2)}`).join(' ');
return `LABEL step ${h.step} ${H.canvas.width}x${H.canvas.height} ${rounds} rounds, ms: today `+P.map(([n,p])=>`${n} ${at(got.today,p).toFixed(2)}`).join(' ')+` || new less today: ${more('new','today')} || of that the swells: ${more('new','flat')} || without swells: ${more('flat','today')}`;
