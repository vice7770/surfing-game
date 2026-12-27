// node steps.mjs <run> [<run>...] : head's step per phase, at the changes of phase, and what a part's own speed doesn't explain. NAMES=regex picks segments, GROUP=1 splits by name.
import fs from 'fs';
const names=process.env.NAMES?new RegExp(process.env.NAMES):/./;
const group=process.env.GROUP==='1';
const PH=['prone','push','landing','standing','recover','fallen','climb','dive'];
const acc={};
const add=(g,k,v)=>{const a=((acc[g]??={})[k]??=[]);a.push(v);};
const parts=['pelvis','torso','head','armL','armR','legL','legR'];
for(const run of process.argv.slice(2)){
  const J=JSON.parse(fs.readFileSync(run+'.json'));const C=J.columns;const W=C.length;const buf=fs.readFileSync(run+'.bin');
  const D=new Float64Array(buf.buffer,buf.byteOffset,Math.floor(buf.length/8/W)*W);const n=D.length/W;
  const c=k=>C.indexOf(k);const at=(r,k)=>D[r*W+k];
  const seg=c('seg'),ph=c('phase'),att=c('att'),t=c('t');
  const bySeg={};for(let r=0;r<n;r++)(bySeg[at(r,seg)]??=[]).push(r);
  for(const [s,rows] of Object.entries(bySeg)){
    const name=J.segments.find(x=>x.seg==s)?.name??'?';if(!names.test(name))continue;
    const g=group?name:'all';
    let stand=NaN;
    for(let i=1;i<rows.length-1;i++){
      const [a,b,d]=[rows[i-1],rows[i],rows[i+1]];
      if(process.env.ALL!=='1'&&at(d,att)!==1)continue; if(at(b,t)<1&&J.mode==='sea')continue;
      const p0=at(a,ph),p1=at(b,ph),p2=at(d,ph);
      if(p1===3&&p0!==3)stand=at(b,t);
      let phase=PH[p1];if(p1===3)phase=at(b,t)-stand<1?'stand<1s':'stand>1s';
      const step=k=>{const o=c(k);let q=0;for(let m=0;m<3;m++){const v=at(d,o+m)-2*at(b,o+m)+at(a,o+m);q+=v*v;}return Math.sqrt(q)*60;};
      const h=step('at.head.x'),ch=step('at.torso.x'),pe=step('at.pelvis.x');
      add(g,phase+' head',h);add(g,phase+' chest',ch);add(g,phase+' pelvis',pe);
      if(p0!==p1)for(const j of [i-1,i,i+1]){if(j<1||j>=rows.length-1)continue;const [A,B2,E]=[rows[j-1],rows[j],rows[j+1]];if(process.env.ALL!=='1'&&at(E,att)!==1)continue;const o=c('at.head.x');let q=0;for(let m=0;m<3;m++){const v=at(E,o+m)-2*at(B2,o+m)+at(A,o+m);q+=v*v;}add(g,`change ${PH[p0]}>${PH[p1]} head`,Math.sqrt(q)*60);}
      let far=0;for(const p of parts){const o=c(`at.${p}.x`),v=c(`go.${p}.x`);let q=0;for(let m=0;m<3;m++){const e=at(b,o+m)-at(a,o+m)-(at(b,v+m)+at(a,v+m))/120;q+=e*e;}far=Math.max(far,Math.sqrt(q));}
      add(g,(p0!==p1?`change ${PH[p0]}>${PH[p1]}`:phase)+' unexplained cm',far*100);
      add(g,phase+' off cm',at(b,c('error'))*100);
    }
  }
}
const q=(a,p)=>{const s=[...a].sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(p*s.length))];};
for(const g of Object.keys(acc)){console.log('== '+g);const only=process.env.ONLY?new RegExp(process.env.ONLY):/./;for(const k of Object.keys(acc[g]).sort()){if(!only.test(k))continue;const a=acc[g][k];console.log(k.padEnd(38),String(a.length).padStart(7),'median',q(a,.5).toFixed(3).padStart(7),' 1/100',q(a,.99).toFixed(3).padStart(7),' max',q(a,1).toFixed(3).padStart(7));}}
