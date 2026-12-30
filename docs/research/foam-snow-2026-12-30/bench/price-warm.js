if (!window.warming) { window.warming = true; window.warmNote = 'started';
  (async () => { const h=await hold(), H=h.hooks, frame=()=>new Promise((d)=>requestAnimationFrame(d));
    for (const k of ['new','flat','today','new','flat','today']) { const t=performance.now(); kind(k); for(let n=0;n<6;n+=1){ H.renderView(h.camera); await frame(); } window.warmNote+=' | '+k+' '+((performance.now()-t)/1000).toFixed(1)+' s'; }
    window.warmed = true; })().catch((e) => { window.warmNote += ' FAILED ' + e; }); }
return (window.warmed ? 'WARM ' : 'not yet ') + window.warmNote;
