// poseturn.mjs FOLDER NAME… : the traced surfers' upper body in the turn at the top, picture by picture: the nose's height, the board's and the shoulders' direction seen from above (deg, the turn at the top counted +), shoulders against the board (0: the chest faces the nose, 90: the toes' rail) and against the hips
import { readFileSync } from 'node:fs';
const [, , O, ...names]=process.argv;
for (const n of names) { const p=JSON.parse(readFileSync(`${O}/${n}.json`)), P=p.pictures, M=(q,i)=>q.measures[i], un=(v)=>{ let s=0; return v.map((x,i)=>{ if(i){ const d=x-v[i-1]; s+=d>180?-360:d<-180?360:0; } return x+s; }); };
 const head=un(P.map((q)=>M(q,2))), chest=un(P.map((q,i)=>M(q,2)-M(q,14))), hips=un(P.map((q)=>M(q,2)-M(q,13))), look=un(P.map((q)=>M(q,2)-M(q,15)));
 const top=P.reduce((b,q,i)=>M(q,1)>M(P[b],1)?i:b,0), way=Math.sign(head[Math.min(P.length-1,top+6)]-head[top])||1; console.log(`${n}: highest nose ${M(P[top],1).toFixed(0)} at ${P[top].t}, picture ${top}`);
 console.log('  from it | nose up | board  shoulders hips head, from above, + round to the turn | chest from nose, hips from nose | shoulders on hips | roll to toes | sure board, chest');
 P.forEach((q,i)=>{ if (q.t<P[top].t-0.65||q.t>P[top].t+0.75) return; const f=(x)=>String(Math.round(x)).padStart(5); console.log('  '+(q.t-P[top].t).toFixed(2).padStart(5),f(M(q,1)),'|',f(way*(head[i]-head[top])),f(way*(chest[i]-chest[top])),f(way*(hips[i]-hips[top])),f(way*(look[i]-look[top])),'|',f(M(q,14)),f(M(q,13)),'+-'+Math.round(q.off[14]),'|',f(M(q,14)-M(q,13)),'|',f(M(q,0)),'|',q.sure[0],q.sure[2]); }); }
