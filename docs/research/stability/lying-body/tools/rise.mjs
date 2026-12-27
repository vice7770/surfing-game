/**
 * **The two ways between lying and the feet** (`RISE` and `DOWN` of `src/physics/lyingBody.ts`): the middles of the body's seven parts, through the moments the clips show, with the least jerk of the
 * parts and the least push of the body's middle on the board. The way up goes from lying to a low crouch with the hands still on the board, in 1.08 s and 9 pieces; `WAY=down` is the way down again,
 * from a low riding crouch to lying in 0.6 s and 8 pieces. Each coordinate is a cubic B-spline; its three first and last values are its ends, the rest are solved for (linear least squares).
 * `node rise.mjs` prints the path, its load on the deck in body weights and its acceleration along the board (`Q=1`: the largest only; `T`, `I`: another time, other pieces); `OUT=<file>` writes the values.
 */
import fs from 'fs';
const L=1.83,rear=-L/2+.3,front=rear+.63,MM=73;const DOWN=process.env.WAY==='down';const S=JSON.parse(process.env.S??'{}');
const T=+(process.env.T??(DOWN?.6:1.08)),I=+(process.env.I??(DOWN?8:9)),K=I+3,dk=T/I,N=120,h=T/N;
// Each coordinate: its part's mass, where it starts and where it ends. Up: from lying to a low crouch, the trunk about 33 degrees over the deck and the hands still on it (the body's middle 0.475 m
// up, 5 cm ahead of the feet's middle). Down: from a low riding crouch, the hands free, to lying.
const V=DOWN?[['py',20,.42,.10],['pz',20,-.36,-.52],['ty',23,.64,.18],['tz',23,-.24,-.08],['hy',5,.93,.32],['hz',5,-.12,.25],
['ay',5,.55,.05],['az',5,.05,-.10],['by',5,.55,.05],['bz',5,-.40,-.10],['fy',7.5,.22,.05],['fz',7.5,front-.06,-1.05],['ry',7.5,.22,.05],['rz',7.5,rear+.06,-1.05],['ax',5,.1,.28],['fx',7.5,0,.08],['rx',7.5,0,.08]]
:[['py',20,.10,.46],['pz',20,-.52,-.46],['ty',23,.18,.62],['tz',23,-.08,-.21],['hy',5,.32,.86],['hz',5,.25,.03],
['ay',5,.05,.36],['az',5,-.10,.0],['by',5,.05,.36],['bz',5,-.10,.0],['fy',7.5,.05,.22],['fz',7.5,-1.05,front-.06],['ry',7.5,.05,.22],['rz',7.5,-1.05,rear+.06],['ax',5,.28,.2],['fx',7.5,.08,0],['rx',7.5,.08,0]];
const ix=Object.fromEntries(V.map((v,i)=>[v[0],i]));const F=K-6;const n=V.length*F;
const basis=t=>{const j=Math.min(I-1,Math.max(0,Math.floor(t/dk+1e-9)));const u=t/dk-j,w=1-u;return{j,p:[w**3/6,(3*u**3-6*u*u+4)/6,(-3*u**3+3*u*u+3*u+1)/6,u**3/6],a:[w,3*u-2,-3*u+1,u].map(x=>x/dk/dk),q:[-1,3,-3,1].map(x=>x/dk**3)};};
const G={jerk:1,com:.6,z:1,...JSON.parse(process.env.G??'{}')};
const end=T;const back=S.back??.78,fore=S.fore??.88;
const P=DOWN?[
 // one hand on the rail 0.16 s after the first moves, the other 0.1 s later; the squat; the legs back from under the body; the chest down last
 [.16,.46,'az',.02,1],[.24,.46,'bz',.02,1],[.16,.22,'ay',.30,.5],[.24,.46,'ay',.18,.3],[.24,.46,'by',.18,.3],[.16,.46,'ax',.22,1],
 [.26,.30,'py',.26,.5],[.50,T,'py',.10,1],[0,.27,'fz',front-.06,1],[0,.29,'rz',rear+.06,1],[.50,T,'fz',-1.05,1],[.48,T,'rz',-1.05,1],[.50,T,'fy',.05,1],[.50,T,'ry',.05,1],
 [.34,.38,'ty',.42,.3],...(S.more??[])]:[
 // both hands on the rails 0.25 s after the pop; the arms straight at 0.5 s with the hips still down
 [.25,.31,'ay',.14,1],[.25,.31,'by',.14,1],[.25,.6,'az',.02,1],[.25,.6,'bz',.02,1],[.40,.6,'ay',.21,.3],[.40,.6,'by',.21,.3],[.25,end,'ax',.21,1],
 [.48,.54,'ty',.35,1],[.48,.54,'hy',.62,.6],[.48,.52,'py',.15,1],[.48,.52,'pz',S.hips??-.50,.6],[.48,.58,'tz',S.chest??-.06,S.cw??.3],
 // the legs lie until then, the hips go up, the back foot lands under them and then the front one
 [0,.38,'ry',.05,1],[0,.38,'rz',-1.05,1],[0,.40,'fy',.05,1],[0,.40,'fz',-1.05,1],[0,.38,'fx',.08,1],[0,.38,'rx',.08,1],[S.up??.62,(S.up??.62)+.08,'py',.42,.3],
 [back,end,'rz',rear+.06,1],[back,end,'ry',.22,1],[fore,end,'fz',front-.06,1],[fore,end,'fy',.22,1],[back,end,'fx',0,.5],[back,end,'rx',0,.5],...(S.more??[])];
const A=Array.from({length:n},()=>new Float64Array(n)),b=new Float64Array(n);
// a row: list of [v, spline index, coefficient]
const add=(row,rhs,w)=>{const m=new Map();let r=rhs;for(const [v,k,c] of row){if(k<3)r-=c*V[v][2];else if(k>=K-3)r-=c*V[v][3];else{const i=v*F+k-3;m.set(i,(m.get(i)??0)+c);}}for(const [i,ci] of m){b[i]+=w*ci*r;for(const [j,cj] of m)A[i][j]+=w*ci*cj;}};
for(let i=0;i<=N;i++){const s=basis(i*h);for(let v=0;v<V.length;v++)add([0,1,2,3].map(k=>[v,s.j+k,s.q[k]]),0,G.jerk*V[v][1]/MM*1e-3*h);
 for(const c of 'yz'){const row=[];V.forEach((q,v)=>{if(q[0][1]===c)for(let k=0;k<4;k++)row.push([v,s.j+k,s.a[k]*q[1]/MM]);});add(row,0,G.com*(c==='z'?G.z:1)*h);}}
for(const [a,e,name,val,w] of P)for(let i=Math.round(a/h);i<=Math.round(e/h);i++){const s=basis(i*h);add([0,1,2,3].map(k=>[ix[name],s.j+k,s.p[k]]),val,w*3e3*h);}
for(let i=0;i<n;i++){for(let j=i+1;j<n;j++){const f=A[j][i]/A[i][i];if(!f)continue;for(let k=i;k<n;k++)A[j][k]-=f*A[i][k];b[j]-=f*b[i];}}
const X=new Float64Array(n);for(let i=n-1;i>=0;i--){let s=b[i];for(let j=i+1;j<n;j++)s-=A[i][j]*X[j];X[i]=s/A[i][i];}
const R=Array.from(X,x=>Math.round(x*1000)/1000);
const ctl=(v,k)=>k<3?V[v][2]:k>=K-3?V[v][3]:R[v*F+k-3];
const val=(v,t,w='p')=>{const s=basis(t);let o=0;for(let k=0;k<4;k++)o+=s[w][k]*ctl(v,s.j+k);return o;};
const com=(c,t,w='p')=>V.reduce((s,q,v)=>s+(q[0][1]===c?q[1]/MM*val(v,t,w):0),0);
let lo=9,hi=0,az=0,am=0;for(let i=0;i<=N;i++){const y=1+com('y',i*h,'a')/9.81;lo=Math.min(lo,y);hi=Math.max(hi,y);az=Math.max(az,Math.abs(com('z',i*h,'a')));for(const q of ['ty','tz','hy','hz','py','pz'])am=Math.max(am,Math.abs(val(ix[q],i*h,'a')));}
console.log('load',lo.toFixed(2),hi.toFixed(2),'along',az.toFixed(1),'trunk part most',am.toFixed(1));
if(process.env.Q!=='1')for(let t=0;t<=T+.0001;t+=T/12)console.log(t.toFixed(2),V.map((v,i)=>v[0]+' '+val(i,t).toFixed(2)).join(' '),'| com',com('y',t).toFixed(3),com('z',t).toFixed(3),'load',(1+com('y',t,'a')/9.81).toFixed(2),'az',com('z',t,'a').toFixed(1));
if(process.env.OUT)fs.writeFileSync(process.env.OUT,V.map((v,i)=>`${v[0]}: [${R.slice(i*F,i*F+F).join(', ')}]`).join('\n')+'\n');
