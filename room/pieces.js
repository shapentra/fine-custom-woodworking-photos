// The 3D furniture. Every size is in inches. Shapes are copied by eye from Jon's photos.
import * as T from 'three';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';
export const IN=.0254;
let mat,prof;
export const setup=(m,p)=>{mat=m;prof=p};
const rgb=(r,g,b)=>new T.Color().setRGB(r/255,g/255,b/255,T.SRGBColorSpace);
let seed=1;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const mesh=(g,m)=>{const M=new T.Mesh(g,m);M.castShadow=M.receiveShadow=true;return M};
// A board: soft edges, grain along its longest side, its own stretch of grain.
function box(m,w,h,d,x,y,z,{rx=0,ry=0,rz=0,r=.14,row}={}){r=Math.min(r,w/2.2,h/2.2,d/2.2);const g=new RoundedBoxGeometry(w*IN,h*IN,d*IN,2,r*IN),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,L=w>=h&&w>=d?'x':h>=d?'y':'z',s=m.userData.s||[60,24],rows=m.userData.rows,R=rows&&rows[(row??Math.floor(rnd()*rows.length))%rows.length],o1=rnd()*7,o2=R?0:rnd()*7,wide=row!=null&&R?d:0;
  for(let i=0;i<p.count;i++){const P={x:p.getX(i)/IN,y:p.getY(i)/IN,z:p.getZ(i)/IN},N=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))],k=N.indexOf(Math.max(...N)),ax='xyz'[k];let a,b;if(ax==L){const q=['x','y','z'].filter(v=>v!=L);a=P[q[0]]*.12;b=P[q[1]]}else{a=P[L];b=P[['x','y','z'].find(v=>v!=L&&v!=ax)]}let v;if(R){const mid=(R[0]+R[1])/2,hf=(R[1]-R[0])/2;v=wide&&k!=2?R[0]+(R[1]-R[0])*(.04+.92*(P.z/wide+.5)):mid+Math.max(-hf,Math.min(hf,b/s[1]))}else v=b/s[1]+o2;u.setXY(i,a/s[0]+o1,v)}
  const M=mesh(g,m);M.position.set(x*IN,y*IN,z*IN);M.rotation.set(rx,ry,rz);return M}
// Stain collects in the grooves of a turned leg, so they are darker.
const TM=new WeakMap,groove=m=>{let q=TM.get(m);if(!q){q=m.clone();q.onBeforeCompile=m.onBeforeCompile;const k=m.customProgramCacheKey();q.customProgramCacheKey=()=>k+'v';q.vertexColors=true;TM.set(m,q)}return q};
const lathe=(m,pts,x,y,z)=>{m=groove(m);const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0]*IN,p[1]*IN)),28),cl=new Float32Array(g.attributes.position.count*3);{const n=pts.length;for(let i=0;i<cl.length/3;i++){const j=i%n,y=pts[j][1];let mx=pts[j][0];for(const p of pts)if(Math.abs(p[1]-y)<1.9)mx=Math.max(mx,p[0]);const v=Math.max(.3,1-1.5*(1-pts[j][0]/mx));cl.fill(v,i*3,i*3+3)}g.setAttribute('color',new T.BufferAttribute(cl,3))}const u=g.attributes.uv,o=rnd();for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i)*.4+o,u.getX(i)*.5);const M=mesh(g,m);M.position.set(x*IN,y*IN,z*IN);return M};
const panel=(m,pts,t,build)=>{const s=new T.Shape;build?build(s):pts.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const g=new T.ExtrudeGeometry(s,{depth:t-.3,bevelEnabled:true,bevelSize:.12,bevelThickness:.15,bevelSegments:2,curveSegments:18}),u=g.attributes.uv,p=g.attributes.position,o=rnd(),R=(m.userData.rows||[[0,1]])[0],mx=Math.max(...[...Array(p.count)].map((_,i)=>Math.abs(p.getX(i))))||1;for(let i=0;i<u.count;i++)u.setXY(i,p.getY(i)/60+o+p.getZ(i)/60,(R[0]+R[1])/2+(R[1]-R[0])*.46*p.getX(i)/mx);g.scale(IN,IN,IN);return mesh(g,m)};
const done=(g,w,d,h,feet)=>{Object.assign(g.userData,{w,d,h,feet});return g};
const four=(x,z,a,b)=>[[1,1],[1,-1],[-1,1],[-1,-1]].map(([p,q])=>[p*x,q*z,a,b]);
// A top made of separate boards, with a board across each end if it has them.
function top(g,k,L,D,t,y,{n=5,end=0,jit=.1,r=.16,gloss}={}){const wd=D/n,ln=end?L-2*end:L;for(let i=0;i<n;i++)g.add(box(mat(k,jit*(rnd()*2-1),gloss),ln-(end?.04:0),t,wd-.03,0,y-t/2,-D/2+wd*(i+.5),{r,row:i}));if(end)for(const s of[-1,1])g.add(box(mat(k,jit*(rnd()*2-1)),end-.03,t,D,s*(L/2-end/2),y-t/2,0,{r}))}

// ---- Tables ----
function trestle(L){const g=new T.Group,D=38,H=30,e=mat('base'),x=L/2-15;top(g,'top',L,D,1.6,H,{n:5,end:5.5});
  for(const s of[-1,1]){const P=panel(e,null,2.6,q=>{q.moveTo(-8.5,3.6);q.quadraticCurveTo(-4.2,10,-4.4,15);q.quadraticCurveTo(-4.6,22,-10.5,26);q.lineTo(10.5,26);q.quadraticCurveTo(4.6,22,4.4,15);q.quadraticCurveTo(4.2,10,8.5,3.6);q.closePath()});P.rotation.y=Math.PI/2;P.position.x=(s*x-1.15)*IN;g.add(P);
    const F=panel(e,[[-14.5,0],[14.5,0],[14.5,1.8],[12.6,3.7],[-12.6,3.7],[-14.5,1.8]],4);F.rotation.y=Math.PI/2;F.position.x=(s*x-1.85)*IN;g.add(F,box(e,3.6,2.3,26,s*x,27.2,0))}
  g.add(box(e,x*2,4.6,1.5,0,14.5,0));return done(g,L,D,H,[[x,0,4,29],[-x,0,4,29]])}
const farm=(ov,ah)=>L=>{const g=new T.Group,D=38,H=30,e=mat('base'),x=L/2-ov,z=14.4;top(g,'top',L,D,1.6,H,{n:4,end:5.5});
  for(const[a,b]of four(x,z))g.add(box(e,4.4,28.4,4.4,a,14.2,b));for(const s of[-1,1]){g.add(box(e,x*2+4.4,ah,1.4,0,28.4-ah/2,s*(z+1.5)),box(e,1.4,ah,z*2+4.4,s*(x+1.5),28.4-ah/2,0),box(e,2.4,3.4,z*2,s*x,15.5,0),box(e,2.4,3.4,z*2,s*x,9,0),box(e,2,3.4,3.2,s*x,12.2,0))}
  g.add(box(e,x*2,3.4,2.4,0,12.2,0));return done(g,L,D,H,four(x,z,4.4,4.4))};
function cross(L){const g=new T.Group,D=40,H=30,e=mat('base'),x=L/2-16,y0=3.2,y1=25.4,h=y1-y0;top(g,'top',L,D,1.6,H,{n:6});
  for(const s of[-1,1]){const X=s*x;g.add(box(e,3.6,3.2,30,X,1.6,0),box(e,3.6,3,30,X,26.9,0));for(const q of[-1,1]){g.add(box(e,3.2,h,3.2,X,(y0+y1)/2,q*2.3));const a=Math.atan2(9.4,h/2),l=Math.hypot(9.4,h/2)+1.6;for(const v of[-1,1])g.add(box(e,2.9,l,2.7,X,(y0+y1)/2+v*h/4,q*8.4,{rx:q*v*a}))}}
  g.add(box(e,x*2,3.6,2.6,0,14.3,0));return done(g,L,D,H,[[x,0,3.6,30],[-x,0,3.6,30]])}
function block(L){const g=new T.Group,D=38,H=30,e=mat('base'),x=L/2-2.9,z=D/2-2.9;top(g,'top',L,D,1.5,H,{n:6});for(const[a,b]of four(x,z))g.add(box(e,5.6,28.4,5.6,a,14.2,b,{r:.3}));for(const s of[-1,1])g.add(box(e,x*2-5,4,1.5,0,26.4,s*(z+1)),box(e,1.5,4,z*2-5,s*(x+1),26.4,0));return done(g,L,D,H,four(x,z,5.6,5.6))}
function pedestal(L){const g=new T.Group,D=L,H=30;top(g,'top',L,D,2.5,H,{n:9,jit:.2});const w=24;for(let i=0;i<4;i++)for(const s of[-1,1]){const q=-w/2+3+i*6;g.add(box(mat('base',.12*(rnd()*2-1)),5.97,27.4,1,q,13.7,s*(w/2-.5)),box(mat('base',.12*(rnd()*2-1)),1,27.4,5.97,s*(w/2-.5),13.7,q))}return done(g,L,D,H,[[0,0,w,w]])}
function plank(L){const g=new T.Group,D=40,H=30,e=mat('base'),x=L/2-8,z=13.5;top(g,'top',L,D,1.7,H,{n:5,end:5,jit:.13});for(const[a,b]of four(x,z))g.add(box(e,5.4,28.2,5.4,a,14.1,b,{r:.3}));for(const s of[-1,1])g.add(box(e,x*2,3.6,1.5,0,26.3,s*z),box(e,1.5,3.6,z*2,s*x,26.3,0));return done(g,L,D,H,four(x,z,5.4,5.4))}
function turned(L){const g=new T.Group,D=38,H=30,e=mat('base'),x=L/2-3.6,z=15.4;top(g,'top',L,D,1.5,H,{n:4,jit:.06});
  const Q=[[0,.95],[1.2,1.4],[2.2,1.3],[3.1,.95],[3.7,1.4],[4.3,1],[4.9,1.35],[6.2,1.95],[7.6,1.75],[8.6,1.25],[9.2,1.65],[9.8,1.25],[10.8,1.95],[12.6,2.5],[14.4,2.1],[15.4,1.45],[16,1.95],[16.6,1.5],[17.6,2.35],[19.3,2.85],[21,2.3],[22,1.65],[22.6,2.05],[23.2,1.75]],pts=[[0,0],...new T.SplineCurve(Q.map(q=>new T.Vector2(q[1],q[0]))).getPoints(110).map(v=>[v.x,Math.max(0,v.y)])];
  for(const[a,b]of four(x,z))g.add(lathe(e,pts,a,0,b),box(e,4.7,5.4,4.7,a,25.8,b));for(const s of[-1,1])g.add(box(e,x*2-4.6,4,1.2,0,26.5,s*(z+1)),box(e,1.2,4,z*2-4.6,s*(x+1),26.5,0));return done(g,L,D,H,four(x,z,3.4,3.4))}

// ---- Chairs (back is at -z) ----
function chair(o){const g=new T.Group,e=mat('base'),w=18.5,d=17.5,sh=17.4,a=-.16,zb=-d/2+.9,bl=27.5,iw=w-3.4;
  for(const s of[-1,1]){const x=s*(w/2-.95);g.add(box(e,1.9,sh,1.9,s*(w/2-1.15),sh/2-.3,d/2-1.1),box(e,1.9,sh+1,1.9,x,(sh+1)/2,zb));const P=box(e,1.9,bl,1.75,x+s*.18,sh+.4+Math.cos(a)*bl/2,zb+Math.sin(a)*bl/2,{rx:a,rz:-s*.013,r:.3});g.add(P)}
  const at=(h,hh,t,wd,x=0)=>box(e,wd,hh,t,x,sh+.4+Math.cos(a)*h,zb+Math.sin(a)*h,{rx:a}),hold=(m,h)=>{m.rotation.x=a;m.position.set(0,(sh+.4+Math.cos(a)*h)*IN,(zb+Math.sin(a)*h-.5)*IN);return m};
  // the top rail dips (padded chair) or runs straight; the posts show above it
  const t=o.dip?4.6:4.8;g.add(hold(panel(e,null,1.1,q=>{const W=iw/2+.35;q.moveTo(-W,-t/2);q.lineTo(W,-t/2);q.lineTo(W,t/2);o.dip?q.quadraticCurveTo(0,t/2-2.6,-W,t/2):q.lineTo(-W,t/2);q.closePath()}),bl-t/2-(o.dip?.9:1.3)));
  g.add(at(4.4,2.7,1.1,iw+.6));const S=o.slats,gap=o.gap,tot=S.reduce((p,q)=>p+q,0)+gap*(S.length-1);let x=-tot/2;for(const q of S){g.add(at(13.8,17.6,.6,q,x+q/2));x+=q+gap}
  if(o.pad){g.add(box(mat('pad'),w+1.4,3.2,d+.8,0,sh+1.1,.5,{r:1.45}))}else for(let i=0;i<3;i++)g.add(box(mat('base',.04*(i-1)),(w+1.2)/3-.01,1.15,d+.8,-(w+1.2)/2+(w+1.2)/3*(i+.5),sh+.3,.6,{r:.25}));
  g.add(box(e,w-3,2.8,.9,0,sh-2,d/2-1.1),box(e,w-3,2.8,.9,0,sh-2,zb));for(const s of[-1,1])g.add(box(e,.9,2.8,d-3,s*(w/2-1.1),sh-2,0),box(e,.9,2,d-3,s*(w/2-1.1),7,0));g.add(box(e,w-3,2,.9,0,5,d/2-1.1),box(e,w-3,2,.9,0,7.5,zb));
  return done(g,w+1,d+4,45,four(w/2-1.1,d/2-1,1.9,1.9))}

// ---- Benches ----
const pb=o=>L=>{const g=new T.Group,e=mat('base'),H=18,t=o.t,lh=H-t,[lw,ld]=o.leg,x=L/2-o.in,z=o.lz,feet=[];g.add(box(mat('top'),L,t,o.D,0,H-t/2,0,{r:.2}));
  for(const s of[-1,1])for(const q of[-1,1]){g.add(box(e,lw,lh,ld,s*x,lh/2,q*z));feet.push([s*x,q*z,lw,ld])}
  if(o.ap){const[ah,az,ai]=o.ap,ax=L/2-ai;for(const q of[-1,1])g.add(box(e,ax*2,ah,1.3,0,lh-ah/2,q*az));if(o.apEnd)for(const s of[-1,1])g.add(box(e,1.3,ah,az*2-1.3,s*(ax-.65),lh-ah/2,0))}
  const ci=o.crIn||0;if(o.cr){const[y,h,w,ov]=o.cr;for(const s of[-1,1])g.add(box(e,w,h,z*2+ld*ov,s*(x-ci),y,0))}if(o.ra){const[y,h,w]=o.ra;g.add(box(e,(x-ci)*2,h,w,0,y,0))}return done(g,L,o.D,H,feet)};
const xb=o=>L=>{const g=new T.Group,e=mat('base'),H=18,t=o.t,fh=1.6,th=1.5,w=3.4,sp=o.D/2-2.2,y0=fh,y1=H-t-th,h=y1-y0,x=L/2-8,feet=[];g.add(box(mat('top'),L,t,o.D,0,H-t/2,0,{r:.22}));
  for(const s of[-1,1]){g.add(box(e,w+.4,fh,o.D,s*x,fh/2,0),box(e,w+.4,th,o.D-2.4,s*x,H-t-th/2,0));feet.push([s*x,0,w,o.D]);const wd=3.1,z=sp-wd/2+.6,a=Math.atan2(2*z,h),l=Math.hypot(2*z,h)+wd*Math.tan(a)*.55;g.add(box(e,w,l,wd,s*x,(y0+y1)/2,0,{rx:a}),box(e,w-.12,l,wd,s*x,(y0+y1)/2,0,{rx:-a}))}return done(g,L,o.D,H,feet)};
function storageDark(){const g=new T.Group,e=mat('base'),L=60,H=19,D=17,f=mat('front'),b=new T.BoxGeometry(L*IN,H*IN,D*IN),M=mesh(b,[e,e,e,e,f,e]),u=b.attributes.uv;for(const k of[0,1,2,3])u.setXY(k,u.getX(k)*.28+.1,u.getY(k)*2.4);M.position.y=H/2*IN;g.add(M,box(mat('top'),L+1.6,1,D+1.2,0,H+.5,.2),box(e,L+.6,2.6,.9,0,H+2.3,-D/2+.1));for(const s of[-1,1])g.add(box(e,.9,2.6,D-.6,s*(L/2+.1),H+2.3,.1));return done(g,L+1.6,D+1.2,H+3.6,[[0,0,L,D]])}
function storagePine(){const g=new T.Group,m=mat('top'),e=mat('base'),k=mat('dark'),L=62,H=20,D=17;g.add(box(k,L-1.4,H-.6,D-1.4,0,H/2,-.1),box(m,L+1.2,1.1,D+1.2,0,H+.55,.1));const z=D/2-.35;g.add(box(e,L,3.6,.8,0,H-1.8,z),box(e,L,3,.8,0,1.5,z));const cw=(L-3.4)/3;for(let i=0;i<4;i++)g.add(box(e,3.4,H-6.6,.8,-L/2+1.7+i*cw,H/2-.3,z));
  for(let i=0;i<3;i++){const c=-L/2+1.7+cw*(i+.5),dw=cw-3.8,dh=H-7,n=4,sw=(dw-.35*(n-1))/n;for(let j=0;j<n;j++)g.add(box(m,sw,dh,.6,c-dw/2+sw/2+j*(sw+.35),H/2-.3,z+.05));for(const q of[-1,1])g.add(box(m,dw,2.4,.7,c,H/2-.3+q*(dh/2-1.2),z+.5));const kn=mesh(new T.SphereGeometry(.55*IN,14,10),mat('metal'));kn.position.set((c+dw/2-1.2)*IN,H/2*IN,(z+1.1)*IN);g.add(kn)}
  for(const s of[-1,1]){const x=s*(L/2-.35);g.add(box(e,.8,3.6,D-.2,x,H-1.8,0),box(e,.8,3,D-.2,x,1.5,0));for(const q of[-1,1])g.add(box(e,.8,H-6.6,3,x,H/2-.3,q*(D/2-1.6)));for(let j=0;j<3;j++)g.add(box(m,.5,H-6.6,3.5,x-s*.1,H/2-.3,-3.7+j*3.7))}return done(g,L+1.2,D+1.2,H+1.1,[[0,0,L,D]])}
function blue(){const g=new T.Group,m=mat('base'),br=mat('metal'),feet=[],X=27.5,ZB=-11,ZF=11,foot=[[0,0],[1,.1],[1.15,1],[.8,2],[1.35,3],[1.6,4.2],[1.2,5.6],[1.45,6.4],[1.45,7]],fin=[[1.45,0],[1.1,.6],[1.35,1.2],[.9,2],[1.35,3.4],[1.5,5],[1.2,6.6],[.75,7.2],[1.1,7.7],[.7,8.5],[.35,9.4],[0,9.6]];
  for(const s of[-1,1])for(const z of[ZB,ZF]){const tp=z==ZB?33:20;g.add(lathe(m,foot,s*X,1.6,z),box(m,2.7,tp-8.6,2.7,s*X,(tp+8.6)/2,z),lathe(m,fin,s*X,tp,z));const c=mesh(new T.SphereGeometry(.95*IN,14,10),br);c.position.set(s*X*IN,.95*IN,z*IN);g.add(c);feet.push([s*X,z,2.4,2.4])}
  const H=panel(m,null,1,h=>{h.moveTo(-26.2,22);h.lineTo(26.2,22);h.lineTo(26.2,33);h.quadraticCurveTo(22.6,33,22.4,37);h.bezierCurveTo(16,41,-16,41,-22.4,37);h.quadraticCurveTo(-22.6,33,-26.2,33);h.closePath()});H.position.z=(ZB-.5)*IN;g.add(H);
  for(const s of[-1,1]){const A=panel(m,null,1,a=>{a.moveTo(-10,8.5);a.lineTo(10,8.5);a.lineTo(10,20);a.quadraticCurveTo(6.6,20.6,6.2,24);a.quadraticCurveTo(3,29,-10,29.5);a.closePath()});A.rotation.y=-Math.PI/2;A.position.x=(s*X+.5)*IN;g.add(A)}
  g.add(box(m,53.4,4.4,21.4,0,16.2,.4,{r:.5}),box(m,52.6,4,1.1,0,10.5,ZF),box(m,52.6,4,1.1,0,10.5,ZB));return done(g,59,25,43,feet)}
function armBench(){const g=new T.Group,r=mat('base'),feet=[];for(const s of[-1,1]){for(const z of[-1,1]){g.add(box(r,4.6,24,4.6,s*21.7,12,z*7.4,{r:.3}));feet.push([s*21.7,z*7.4,4.6,4.6])}g.add(box(r,6,2,20.4,s*21.7,25,0,{r:.3}),box(r,1.4,9,10.4,s*21.7,19.4,0),box(r,1.4,3.6,10.4,s*21.7,13.6,0))}
  g.add(box(mat('top'),39,1.5,17,0,16.2,.2),box(r,38.8,4,1.4,0,13.4,7.9),box(r,38.8,4,1.4,0,13.4,-7.9),box(r,38.8,6.8,1.4,0,22.4,-8.4),box(r,38.8,1.8,1.4,0,17.6,-8.8));return done(g,49.4,20.4,26,feet)}

// n: piece number, k: type, f: shape, L: starting length (a guess), top/base: grain picture and stain, own: keeps its own wood picture
// G: stained wood (colour, grain picture, how dull, how glossy).
const G=(r,g,b,t='gpine',ro=.6,gl=0,lo)=>({t,c:rgb(r,g,b),ro,gl,lo:lo?rgb(...lo):t=='gpine'?rgb(r,g,b).multiply(new T.Color(.2,.14,.1)):rgb(r,g,b).multiply(new T.Color(.62,.5,.4))}),O=(t,ro=.6,gl=0)=>({t,c:new T.Color(1,1,1),ro,gl});
export const CAT=[
{n:'278',name:'Turned-leg farmhouse table',k:'table',f:turned,L:72,top:G(178,126,76,'gpine',.5,.15,[78,46,22]),base:G(164,114,68,'gpine',.55,.1,[70,40,20])},
{n:'6',name:'Dark trestle table',k:'table',f:trestle,L:84,top:G(112,76,42,'gpine',.4,.9,[24,15,9]),base:G(92,58,34,'gpine',.45,.4,[22,13,8])},
{n:'13',name:'High-gloss harvest table',k:'table',f:farm(5.2,2.6),L:72,top:G(128,44,22,'gpine',.35,1,[26,8,5]),base:G(66,48,38,'gpine',.6,.1,[18,13,11])},
{n:'57',name:'Plank table, dark legs',k:'table',f:plank,L:72,top:G(150,86,36,'gpine',.4,.7,[30,15,8]),base:G(50,58,80,'gpine',.5,.3,[14,17,26])},
{n:'73',name:'Grey-stained farmhouse table',k:'table',f:farm(12,1.8),L:84,top:G(108,94,86,'gpine',.5,.3,[36,30,29]),base:G(88,74,66,'gpine',.6,.1,[30,24,22])},
{n:'53',name:'Block-leg table, unfinished',k:'table',f:block,L:72,top:G(255,228,178,'gmaple',.75),base:G(252,222,170,'gmaple',.75)},
{n:'84',name:'Natural X-leg table',k:'table',f:cross,L:78,top:G(252,222,182,'gmaple',.65),base:G(214,178,138,'gmaple',.65)},
{n:'29',name:'Square pedestal table',k:'table',f:pedestal,L:60,top:G(112,92,80,'gpine',.4,.5,[34,31,33]),base:G(146,82,48,'gpine',.5,.3,[44,18,10])},
{n:'118',name:'Natural slat-back chair',k:'chair',f:()=>chair({slats:[2.2,2.2,2.2],gap:1.1}),base:G(255,226,192,'gmaple',.62,0,[214,172,132])},
{n:'107',name:'Slat-back chair, padded seat',k:'chair',f:()=>chair({slats:[1.4,1.4,2.4,1.4,1.4],gap:.55,pad:1,dip:1}),base:G(218,152,112,'gmaple'),pad:{t:'fab',c:rgb(150,148,146),ro:.95}},
{n:'120',name:'Dark slat-back chair',k:'chair',f:()=>chair({slats:[2.2,2.2,2.2],gap:1.1}),base:G(84,58,42,'gpine',.45,.5,[18,13,11])},
{n:'119',name:'White slat-back chair',k:'chair',f:()=>chair({slats:[2.2,2.2,2.2],gap:1.1}),base:G(255,253,246,'gmaple',.5,.1,[236,232,220])},
{n:'138',name:'Stained plank bench',k:'bench',f:pb({D:15,t:1.1,leg:[4.6,3.6],in:5,lz:4.6,ap:[3.4,5.4,7.2],cr:[5.2,3,2.6,.9],ra:[5.2,2.4,1.6]}),L:62,top:G(152,100,58,'gpine',.55,.1,[58,32,15]),base:G(134,88,50,'gpine',.6,0,[50,28,14])},
{n:'132',name:'Farmhouse bench',k:'bench',f:pb({D:14,t:2,leg:[4,3.8],in:4,lz:4.2,cr:[4.2,2.8,1.5,1.3],crIn:2.6,ra:[4.2,1.5,3.6]}),L:72,top:G(220,156,98,'gpine',.6,0,[110,62,30]),base:G(200,140,86,'gpine',.6,0,[98,56,28])},
{n:'135',name:'Dark farmhouse bench',k:'bench',f:pb({D:14.5,t:1.4,leg:[4.8,3.6],in:5,lz:4.9,ap:[2.2,6.4,1.6],apEnd:1,ra:[8,4.2,1.5]}),L:72,top:G(112,66,52,'gpine',.5,.3),base:G(92,56,44)},
{n:'139',name:'Long stained bench',k:'bench',f:pb({D:12.5,t:1.3,leg:[3.6,3.6],in:4,lz:3.7,ap:[4,5.6,1],apEnd:1}),L:62,top:G(154,118,80),base:G(78,66,58)},
{n:'146',name:'Long bench, unfinished',k:'bench',f:pb({D:13,t:1.6,leg:[4.6,3.2],in:6,lz:4,cr:[4.6,2.6,1.6,1.4],crIn:2.4,ra:[4.8,2.6,2.2]}),L:72,top:G(242,210,182,'gmaple',.75),base:G(196,172,150,'gmaple',.75)},
{n:'133',name:'X-leg bench',k:'bench',f:xb({D:12,t:1.6}),L:64,top:G(166,118,70,'gpine',.5,.3),base:G(98,74,54)},
{n:'282',name:'Spalted maple X-leg bench',k:'bench',f:xb({D:14,t:1.8}),L:72,top:O('spalt',.55),base:O('maple',.6)},
{n:'151',name:'X-leg bench, natural',k:'bench',f:xb({D:13,t:1.5}),L:66,top:G(255,226,178,'gmaple',.75),base:G(244,212,164,'gmaple',.75)},
{n:'140',name:'Storage bench with doors',k:'bench',f:storageDark,top:O('140'),base:O('140'),front:O('140f'),own:1},
{n:'145',name:'Storage bench, unfinished',k:'bench',f:storagePine,top:G(255,230,184,'gmaple',.75),base:G(250,220,172,'gmaple',.75),dark:G(60,46,34)},
{n:'137',name:'Blue bench with turned posts',k:'bench',f:blue,base:O('137',.4,.3),own:1},
{n:'144',name:'Bench with arms, unfinished',k:'bench',f:armBench,top:G(220,202,182,'gpine',.8),base:G(200,182,164,'gpine',.8)}];
// Wood colours a customer can try
export const WOOD=[['Natural',G(252,220,176,'gmaple',.65)],['Honey',G(232,160,86,'gpine',.5,.3,[120,64,24])],['Brown',G(156,100,56,'gpine',.5,.3,[56,30,14])],['Dark',G(92,64,44,'gpine',.45,.5,[22,15,11])],['Grey',G(146,134,124,'gpine',.55,.15,[62,56,53])],['White',G(255,253,246,'gmaple',.5,.1,[236,232,220])]];
