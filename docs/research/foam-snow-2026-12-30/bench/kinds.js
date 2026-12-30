// kinds.js: window.kind('today' | 'flat' | 'new'): by the game's own switch; 'flat' is new without the swells (the small pass put back as it is today)
const h=await hold(), H=h.hooks, mod=await import('/src/scene/foamLive/foamSnow.ts');
if (!window.shadePass) { const seen=new Set(); const find=(o,d)=>{ if(!o||typeof o!=='object'||seen.has(o)||ArrayBuffer.isView(o)||d<0) return null; seen.add(o); if(o.pass?.material?.fragmentShader?.includes('out vec4 sunless')) return o.pass.material; for(const k of Object.keys(o)){ let v; try{v=o[k];}catch{continue;} const r=find(v,d-1); if(r) return r; } return null; }; window.shadePass=find(H,7); }
if (!shadePass) return 'no small pass';
mod.applyFoamSnowConfig(undefined); const plain=shadePass.fragmentShader; if (plain.includes('swell')) return 'the pass is not plain';
window.kind=(k)=>{ mod.applyFoamSnowConfig(undefined); mod.applyFoamSnowConfig(k==='today'?undefined:{foamLight:'snow'}); if (mod.foamSnowOn()!==(k!=='today')) throw new Error('the switch did not take'); if (k==='flat') { shadePass.fragmentShader=plain; shadePass.needsUpdate=true; } if (shadePass.fragmentShader.includes('swell')!==(k==='new')) throw new Error('swells wrong for '+k); return k; };
return 'kinds ready at step '+h.step;
