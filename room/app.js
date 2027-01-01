import * as T from 'three';
import {CAT,WOOD,IN,setup} from './pieces.js';
import {loadTex,makeMat} from './wood.js';
import {findTilt} from './floor.js';
import {putBack} from './detail.js';
// Panels move in and out of the page, so keep hold of every named part.
const part={};document.querySelectorAll('[id]').forEach(e=>part[e.id]=e);const $=i=>part[i],C=$('c'),S=$('s'),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),norm=a=>Math.atan2(Math.sin(a),Math.cos(a)),cv=(w,h)=>{const q=document.createElement('canvas');q.width=w;q.height=h;return q};
const ft=n=>{n=Math.round(n);const f=n/12|0,i=n%12;return f?f+' ft'+(i?' '+i+' in':''):i+' in'},by=Object.fromEntries(CAT.map(c=>[c.n,c]));
const say=t=>{$('ow').hidden=!t;$('ow').textContent=t||''},tip=t=>hint(t,4500);
let R;try{R=new T.WebGLRenderer({canvas:C,antialias:true,preserveDrawingBuffer:true})}catch(e){say('This browser cannot show 3D furniture. Please try another browser, or call 613-848-4179.');throw e}
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;

// ---- Scene: the photo behind, furniture on an invisible floor that only catches shadows ----
const scene=new T.Scene,cam=new T.PerspectiveCamera(60,.75,.05,60),hemi=new T.HemisphereLight(0xffffff,0x6b5a48,1.5);scene.add(hemi);
const suns=[0,1,2,3].map(i=>{const l=new T.DirectionalLight(0xffffff,.42);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.0004;l.shadow.normalBias=.012;Object.assign(l.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:.1,far:14});scene.add(l,l.target);return l});
const catcher=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.42,depthWrite:false}));catcher.rotation.x=-Math.PI/2;catcher.position.y=.001;catcher.receiveShadow=true;scene.add(catcher);
const grid=new T.GridHelper(19.5072,32,0xffffff,0xffffff);grid.material.transparent=true;grid.material.opacity=.8;grid.position.y=.004;grid.visible=false;scene.add(grid);
const wm=new T.MeshBasicMaterial({color:0xfff3e2,transparent:true,opacity:.95,depthWrite:false}),ring=new T.Mesh(new T.RingGeometry(.985,1.012,96),wm);ring.rotation.x=-Math.PI/2;ring.position.y=.004;ring.renderOrder=9;ring.visible=false;scene.add(ring);

let room=null,fmm=26,pitch=20,roll=0,eye=58,lx=-1,items=[],sel=null,mode='place',uid=1,past=[],busy=false,mk=null;
const f=()=>fmm/36*Math.max(room.width,room.height);
function setCam(){const W=room.width,H=room.height;cam.aspect=W/H;cam.fov=2*Math.atan(H/2/f())*180/Math.PI;cam.position.set(0,eye*IN,0);cam.rotation.set(-pitch*Math.PI/180,0,0,'YXZ');cam.rotateZ(roll*Math.PI/180);cam.updateProjectionMatrix();cam.updateMatrixWorld()}
const V=(x,y)=>new T.Vector2(x*2-1,1-y*2),rc=new T.Raycaster,pl=new T.Plane(new T.Vector3(0,1,0),0);
const floorAt=(x,y)=>{rc.setFromCamera(V(x,y),cam);const o=new T.Vector3;return rc.ray.intersectPlane(pl,o)&&o.distanceTo(cam.position)<12?o:null};
const obj=()=>items.find(i=>i.id==sel);
const rad=it=>Math.hypot(it.g.userData.w,it.g.userData.d)/2*IN+.08;
const knobAt=it=>{const a=it.ry,r=rad(it),p=new T.Vector3(it.x+Math.cos(a)*r,0,it.z-Math.sin(a)*r).project(cam);return[(p.x+1)/2,(1-p.y)/2]};
let raf=0;const draw=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;render()})};
function render(clean){if(!room)return;setCam();for(const i of items){i.g.position.set(i.x,0,i.z);i.g.rotation.y=i.ry;i.g.visible=mode!='erase'}
  const it=obj(),on=!!it&&mode=='place'&&!clean;grid.visible=mode=='floor'&&!clean;catcher.visible=mode!='erase';ring.visible=on;if(on){ring.position.x=it.x;ring.position.z=it.z;ring.scale.setScalar(rad(it))}
  const c=new T.Vector3;items.forEach(i=>c.add(new T.Vector3(i.x,0,i.z)));if(items.length)c.divideScalar(items.length);suns.forEach((l,i)=>{l.target.position.copy(c);l.position.copy(c).add(new T.Vector3(lx*(1.6+(i&1)*.5),4,(i>>1)*.9-.2));l.target.updateMatrixWorld()});
  R.render(scene,cam);const K=$('kn');K.hidden=!on;if(on){const k=knobAt(it);K.style.left=clamp(k[0],.07,.93)*100+'%';K.style.top=clamp(k[1],.06,.94)*100+'%'}
  const o=$('o'),x=o.getContext('2d');x.clearRect(0,0,o.width,o.height);if(mode=='erase'&&mk){x.globalAlpha=.5;x.drawImage(mk,0,0);x.globalAlpha=1}}

// Light the furniture with the room itself: a soft copy of the photo is wrapped around it.
let env=null;function light(){const q=cv(512,256),x=q.getContext('2d');x.filter='blur(5px)';x.drawImage(room,-8,-8,272,272);x.save();x.translate(512,0);x.scale(-1,1);x.drawImage(room,-8,-8,272,272);x.restore();x.filter='none';
  const t=new T.CanvasTexture(q);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;const P=new T.PMREMGenerator(R);if(env)env.dispose();env=P.fromEquirectangular(t);scene.environment=env.texture;P.dispose();t.dispose();
  const s=cv(16,16),k=s.getContext('2d',{willReadFrequently:true});k.drawImage(room,0,0,16,16);const d=k.getImageData(0,0,16,16).data;let r=0,g=0,b=0,l=0,rt=0;for(let i=0;i<256;i++){r+=d[i*4];g+=d[i*4+1];b+=d[i*4+2];if(i<160){const v=d[i*4]+d[i*4+1]+d[i*4+2];if(i%16<8)l+=v;else rt+=v}}const m=(r+g+b)/3,br=clamp(m/256/135,.7,1.25),tn=new T.Color(1+(r/m-1)*.35,1+(g/m-1)*.35,1+(b/m-1)*.35);lx=l>=rt?-1:1;hemi.color.copy(tn);hemi.intensity=.75*br;suns.forEach(u=>{u.color.copy(tn);u.intensity=.5*br});scene.environmentIntensity=.8}
function showRoom(){const t=new T.CanvasTexture(room);t.colorSpace=T.SRGBColorSpace;scene.background?.dispose?.();scene.background=t;R.setPixelRatio(1);R.setSize(room.width,room.height,false);$('o').width=room.width;$('o').height=room.height;mk=cv(room.width,room.height);light();draw()}

// ---- Undo ----
const pack=()=>({room,fmm,pitch,roll,eye,sel,it:items.map(({g,...r})=>({...r}))});
const snap=()=>{past.push(pack());if(past.length>20)past.shift();$('undo').disabled=false};
function restore(p){const r=p.room!=room;({room,fmm,pitch,roll,eye,sel}=p);items.forEach(i=>kill(i.g));items=p.it.map(i=>({...i,g:make(i)}));if(r)showRoom();sync()}
$('undo').onclick=()=>{if(busy||!past.length)return;const p=past.pop();$('undo').disabled=!past.length;restore(p)};

// ---- Pieces ----
function make(i){const c=by[i.n];setup(makeMat(c,i.wood==null?null:WOOD[i.wood][1]),prof);const g=c.f(i.len||c.L);g.add(contact(g.userData));g.traverse(m=>m.userData.id=i.id);scene.add(g);return g}
// The soft dark patch where a piece meets the floor.
function contact(u){const q=5,m=14,W=u.w+2*m,D=u.d+2*m,k=cv(W*q,D*q),x=k.getContext('2d');const pad=(X,Z,w,d,b,a)=>{x.save();x.filter=`blur(${b*q}px)`;if(x.filter==='none'||!x.filter){for(let i=6;i;i--){x.fillStyle=`rgba(20,12,6,${a/6})`;const e=b*i/4;x.fillRect((W/2+X-w/2-e)*q,(D/2+Z-d/2-e)*q,(w+2*e)*q,(d+2*e)*q)}}else{x.fillStyle=`rgba(20,12,6,${a})`;x.fillRect((W/2+X-w/2)*q,(D/2+Z-d/2)*q,w*q,d*q)}x.restore()};
  pad(0,0,u.w*.86,u.d*.8,5,.3);for(const f of u.feet){pad(f[0],f[1],f[2]+1.5,f[3]+1.5,1.6,.62);pad(f[0],f[1],f[2],f[3],.5,.5)}
  const t=new T.CanvasTexture(k),M=new T.Mesh(new T.PlaneGeometry(W*IN,D*IN),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));M.rotation.x=-Math.PI/2;M.position.y=.002;M.renderOrder=-1;return M}
const kill=g=>{scene.remove(g);g.traverse(m=>m.geometry?.dispose())};
const redo=it=>{kill(it.g);it.g=make(it)};
const start=c=>c.k=='chair'?null:c.L;
function put(n,o={}){const i={id:uid++,n,len:start(by[n])??0,x:0,z:-2.4,ry:0,wood:null,of:null,...o};i.g=make(i);items.push(i);return i}
const spot=k=>{setCam();const q=k%2?[.5,.86]:[.5,.72];return floorAt(...[[.5,.74],[.3,.86],[.7,.86],[.5,.62],[.25,.7],[.75,.7]][k%6])||floorAt(...q)||new T.Vector3(0,0,-2.5)};
const back=(p,r)=>{const d=Math.hypot(p.x,p.z),n=r*1.15+1.5;return d<n?p.multiplyScalar(n/d):p};
// When a table changes size, each chair or bench around it slides in or out to stay at the same edge.
function resize(it){const a=it.g.userData,w=a.w,d=a.d;redo(it);const b=it.g.userData,c=Math.cos(it.ry),s=Math.sin(it.ry);for(const k of kids(it)){const X=k.x-it.x,Z=k.z-it.z;let u=X*c-Z*s,v=X*s+Z*c;if(Math.abs(v)>d*IN/2-.1){v+=Math.sign(v)*(b.d-d)*IN/2;u*=b.w/w}else u+=Math.sign(u)*(b.w-w)*IN/2;k.x=it.x+u*c+v*s;k.z=it.z-u*s+v*c}}
const kids=it=>items.filter(i=>i.of==it.id);
// Chairs belong to their table: they move and turn with it until one is dragged on its own.
function shift(it,x,z,ry){const a=ry-it.ry,c=Math.cos(a),s=Math.sin(a);for(const k of kids(it)){const X=k.x-it.x,Z=k.z-it.z;k.x=x+X*c+Z*s;k.z=z-X*s+Z*c;k.ry+=a}it.x=x;it.z=z;it.ry=ry}
function seats(t,n,wood){const u=t.g.userData,L=u.w*IN,D=u.d*IN,per=Math.max(1,Math.min(4,Math.floor((u.w-14)/23))),P=[];for(let i=0;i<per;i++)for(const s of[1,-1])P.push([(i-(per-1)/2)*Math.min(L/per,.68),s*(D/2+.1),s>0?Math.PI:0]);for(const s of[1,-1])P.push([s*(L/2+.1),0,s>0?-Math.PI/2:Math.PI/2]);
  const c=Math.cos(t.ry),s=Math.sin(t.ry);for(const[X,Z,a]of P)put(n,{x:t.x+X*c+Z*s,z:t.z-X*s+Z*c,ry:t.ry+a,of:t.id,wood})}
function pickPiece(c){if(busy)return;snap();const it=obj();if(it&&by[it.n].k==c.k){it.n=c.n;it.len=start(c)??0;if(c.own)it.wood=null;resize(it)}else{const u=by[c.n],p=back(spot(items.filter(i=>!i.of).length),(u.L||30)*IN/2);sel=put(c.n,{x:p.x,z:p.z,ry:c.k=='chair'?0:.35}).id}sync()}

// ---- Screen: one row of words for the piece, one tray under it ----
let tray='add',kind='table',thumbs={},held=0;
const sw=(t,f,on,col)=>{const b=document.createElement('button');b.type='button';if(col){const i=document.createElement('i');i.style.background=col;b.append(i)}b.append(t);b.onclick=f;if(on!=null)b.setAttribute('aria-pressed',!!on);return b};
const KIND={table:'Tables',chair:'Chairs',bench:'Benches'};
const card=c=>{const b=sw('',()=>pickPiece(c)),i=new Image,t=document.createElement('span');i.src=thumbs[c.n];i.alt=c.name;t.textContent='No. '+c.n;b.append(i,t);b.title=c.name;b.dataset.n=c.n;return b};
const slide=(l,a,lo,hi,st,v,f)=>{const w=document.createElement('label'),q=document.createElement('input');w.className='r';q.type='range';q.id=a;q.min=lo;q.max=hi;q.step=st;q.value=v;q.oninput=()=>{if(!held){snap();held=1}f(+q.value);draw()};q.onchange=()=>held=0;w.append(l,q);return w};
const line=(...n)=>{const d=document.createElement('div');d.className='b';d.append(...n);return d},para=t=>{const p=document.createElement('p');p.textContent=t;return p};
let shown='';
function sync(){const it=obj(),c=it&&by[it.n],w=[];
  if(mode=='place'){if(it){if(!['swap','wood','len','turn'].includes(tray)||tray=='len'&&!c.L||tray=='wood'&&c.own)tray='swap';w.push(sw('Swap',()=>to('swap'),tray=='swap'));if(!c.own)w.push(sw('Wood',()=>to('wood'),tray=='wood'));if(c.L)w.push(sw('Length',()=>to('len'),tray=='len'));if(c.k=='table')w.push(sw(kids(it).length?'No chairs':'Chairs',chairs));else w.push(sw('Copy',copy));w.push(sw('Remove',drop))}
    else{tray='add';for(const k in KIND)w.push(sw(KIND[k],()=>{kind=k;sync()},kind==k))}}
  $('ctx').replaceChildren(...w);$('ctx').hidden=!w.length;
  const key=[mode,tray,it?.id,it?.n,it?.len,it?.wood,kind].join();if(key!=shown){const same=shown.split(',').slice(0,2).join()==[mode,tray].join()&&tray!='len',sl=$('tray').firstChild?.scrollLeft||0;shown=key;$('tray').replaceChildren(...fill());if(same&&$('tray').firstChild)$('tray').firstChild.scrollLeft=sl}
  for(const b of $('tray').querySelectorAll('[data-n]'))b.className=it&&b.dataset.n==it.n?'on':'';$('m-erase').setAttribute('aria-pressed',mode=='erase');$('m-photo').setAttribute('aria-pressed',mode=='photo'||mode=='floor');quote();draw()}
const to=t=>{tray=t;sync()};
function fill(){const it=obj(),c=it&&by[it.n],row=(...n)=>{const d=document.createElement('div');d.className='row';d.append(...n);return[d]};
  if(mode=='photo')return[line($('pick'),sw('Our wood floor',()=>ours(1)),sw('Our tile floor',()=>ours(2)),sw('Fix the floor',()=>go('floor'))),para('Your photo stays on your phone. It is not uploaded.')];
  if(mode=='floor')return[slide('Floor','f-p',-5,55,.5,pitch,v=>pitch=v),slide('Level','f-r',-8,8,.25,roll,v=>roll=v),slide('Size','f-e',30,90,1,120-eye,v=>eye=120-v),line(Object.assign(sw('Done',()=>go('place')),{className:'go'}),para('Slide until the squares lie flat. Each is 2 feet.'))];
  if(mode=='erase')return[$('er')];
  if(tray=='wood')return row(sw('As built',()=>stain(null),it.wood==null,'#'+(c.top||c.base).c.getHexString()),...WOOD.map((q,k)=>sw(q[0],()=>stain(k),it.wood==k,'#'+q[1].c.getHexString()))).map(d=>(d.classList.add('wood'),d));
  if(tray=='len'){const o=document.createElement('output');o.textContent=ft(it.len);const m=sw('−',()=>long(-6)),p=sw('+',()=>long(6));m.ariaLabel='Shorter';p.ariaLabel='Longer';m.id='lm';p.id='lp';m.disabled=it.len<=(c.k=='table'?42:30);p.disabled=it.len>=144;const d=document.createElement('div');d.className='len';d.append(m,o,p);return[d]}
  return row(...CAT.filter(q=>q.k==(it?c.k:kind)).map(card))}
function go(m){if(busy)return;mode=m;if(m!='place'){zm=1;tx=ty=0;view()}hint(m=='erase'?'Draw around the old furniture':'');sync()}
$('m-photo').onclick=()=>go(mode=='photo'||mode=='floor'?'place':'photo');$('m-erase').onclick=()=>go(mode=='erase'?'place':'erase');$('m-add').onclick=()=>{if(busy)return;mode='place';sel=null;hint('');sync()};$('ed').onclick=()=>go('place');
let ht=0;function hint(t,ms){clearTimeout(ht);$('hint').textContent=t;$('hint').hidden=!t;if(ms)ht=setTimeout(()=>$('hint').hidden=true,ms)}
function stain(k){const it=obj();if(!it)return;snap();it.wood=k;redo(it);sync()}
const long=d=>{const it=obj();if(!it)return;snap();it.len=clamp(it.len+d,30,144);resize(it);sync()};
const drop=()=>{const it=obj();if(!it)return;snap();items=items.filter(i=>i!=it&&i.of!=it.id||(kill(i.g),false));sel=null;sync()};
const copy=()=>{const it=obj();if(!it)return;snap();const d=(it.g.userData.w*IN*.5+.35);sel=put(it.n,{x:it.x+d*(it.x>0?-1:1),z:it.z+.15,ry:it.ry,len:it.len,wood:it.wood}).id;sync()};
const chairs=()=>{const it=obj();if(!it)return;snap();if(kids(it).length)items=items.filter(i=>i.of!=it.id||(kill(i.g),false));else seats(it,'118',it.wood);sync()};
function shoot(){const q=new T.Scene;q.add(new T.HemisphereLight(0xffffff,0x8a7a68,2));const l=new T.DirectionalLight(0xffffff,1.8);l.position.set(-1.5,3,2);q.add(l);const k=new T.PerspectiveCamera(28,1.25,.1,30),p=R.getPixelRatio();R.setPixelRatio(1);R.setSize(260,208,false);R.setClearColor(0,0);for(const c of CAT){setup(makeMat(c),prof);const g=c.f(c.L);g.rotation.y=c.k=='chair'?-.6:-.5;q.add(g);const u=g.userData,d=Math.max(u.w,u.d*1.2,u.h*1.15)*IN*(c.k=='chair'?2.3:2.15);k.position.set(0,d*.45+u.h*IN*.4,d*.95);k.lookAt(0,u.h*IN*.48,0);R.render(q,k);thumbs[c.n]=C.toDataURL('image/png');kill(g);q.remove(g)}R.setPixelRatio(p)}

// ---- The photo ----
// The iPhone writes the lens into the photo; it makes the angles exact when it is there.
async function lens(file){try{const b=new DataView(await file.slice(0,262144).arrayBuffer());if(b.getUint16(0)!=0xffd8)return 0;let p=2;while(p<b.byteLength-4){const m=b.getUint16(p),l=b.getUint16(p+2);if(m==0xffe1&&b.getUint32(p+4)==0x45786966){const t=p+10,le=b.getUint16(t)==0x4949,g2=o=>b.getUint16(o,le),g4=o=>b.getUint32(o,le),find=(d,tag)=>{const n=g2(d);for(let i=0;i<n;i++){const e=d+2+i*12;if(g2(e)==tag)return e}return 0},e=find(t+g4(t+4),0x8769);if(!e)return 0;const q=find(t+g4(e+8),0xa405);return q?g2(q+8):0}p+=2+l}}catch{}return 0}
const load=src=>new Promise((y,n)=>{const i=new Image;i.onload=()=>y(i);i.onerror=n;i.src=src});
function setRoom(im,mm){const w=im.naturalWidth,h=im.naturalHeight,s=Math.min(1,1600/Math.max(w,h));if(room)snap();room=cv(Math.round(w*s),Math.round(h*s));room.getContext('2d').drawImage(im,0,0,room.width,room.height);fmm=mm||26;const t=findTilt(room,f());window.__tilt=t;pitch=t?clamp(t.p,0,45):(w>h?14:20);roll=t?t.r:0;eye=58;zm=1;tx=ty=0;showRoom();setCam();
  let k=0;for(const i of items)if(!i.of){const p=back(spot(k++),rad(i)+(items.some(q=>q.of==i.id)?.45:0));shift(i,p.x,p.z,i.ry)}view();sync()}
$('file').onchange=async e=>{const q=e.target.files[0];e.target.value='';if(!q||busy)return;const u=URL.createObjectURL(q);try{const mm=await lens(q);setRoom(await load(u),mm);go('erase')}catch{tip('That photo could not be opened. Please try a JPG or PNG.')}URL.revokeObjectURL(u)};
const ours=async n=>{if(busy)return;setRoom(await load('empty'+n+'.jpg'));go('place')};

// ---- Touch: drag moves, the handle or a twist turns, tapping off a piece lets you zoom ----
let zm=1,tx=0,ty=0,pz=null,act='',grab=null,tw=null,moved=false,lt=0,rubbing=null;const pts=new Map,cp=new Map;
const at=e=>{const r=C.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
function view(){const W=S.clientWidth,H=S.clientHeight;zm=clamp(zm,1,5);tx=clamp(tx,W-W*zm,0);ty=clamp(ty,H-H*zm,0);$('v').style.transform=zm>1?`translate(${tx}px,${ty}px) scale(${zm})`:'';$('v').style.setProperty('--k',1/zm);$('wh').hidden=zm<1.02}
const zoomAt=(x,y,k)=>{const o=zm;k=clamp(k,1,5);tx=x-(x-tx)*k/o;ty=y-(y-ty)*k/o;zm=k;view()};$('wh').onclick=()=>{zm=1;tx=ty=0;view()};
S.addEventListener('wheel',e=>{if(obj()&&!e.ctrlKey)return;e.preventDefault();const b=S.getBoundingClientRect();zoomAt(e.clientX-b.left,e.clientY-b.top,zm*Math.exp(-e.deltaY*.003))},{passive:false});
const two=()=>{const[a,b]=[...cp.values()],q=S.getBoundingClientRect();return[Math.hypot(a[0]-b[0],a[1]-b[1]),(a[0]+b[0])/2-q.left,(a[1]+b[1])/2-q.top,Math.atan2(b[1]-a[1],b[0]-a[0])]};
const hit=(x,y)=>{for(const[a,b]of[[0,0],[.02,0],[-.02,0],[0,.02],[0,-.02]]){rc.setFromCamera(V(x+a,y+b),cam);const h=rc.intersectObjects(items.map(i=>i.g),true)[0];if(h)return items.find(i=>i.id==h.object.userData.id)}return null};
S.onpointerdown=e=>{if(busy||!room||e.target.id=='wh')return;if(mode!='erase')hint('');S.setPointerCapture(e.pointerId);const p=at(e);if(mode=='erase'){if(!rubbing){rubbing={id:e.pointerId,q:null};rub(p)}return}if(mode=='floor')return;pts.set(e.pointerId,p);cp.set(e.pointerId,[e.clientX,e.clientY]);moved=false;
  if(cp.size==2){act=obj()?'twist':'zoom';pz=tw=null;return}if(cp.size>2)return;const r=C.getBoundingClientRect(),K=$('kn');if(!K.hidden&&Math.hypot((parseFloat(K.style.left)/100-p[0])*r.width,(parseFloat(K.style.top)/100-p[1])*r.height)<36){act='spin';return}
  const h=hit(...p);if(h){const big=h.of&&sel!=h.id&&sel==h.of?obj():h;if(sel!=big.id){sel=big.id;sync()}const q=new T.Vector3(big.x,0,big.z).project(cam);grab=[(q.x+1)/2-p[0],(1-q.y)/2-p[1]];act='move'}
  else{const n=Date.now(),b=S.getBoundingClientRect();if(!sel&&n-lt<320){zm>1.02?$('wh').onclick():zoomAt(e.clientX-b.left,e.clientY-b.top,2.5);lt=0}else lt=n;act='pan';if(sel){sel=null;sync()}}};
S.onpointermove=e=>{if(mode=='erase'){if(rubbing?.id==e.pointerId)rub(at(e));return}if(!pts.has(e.pointerId))return;const p=at(e),was=cp.get(e.pointerId);pts.set(e.pointerId,p);cp.set(e.pointerId,[e.clientX,e.clientY]);const it=obj(),begin=()=>{if(!moved){snap();moved=true}};
  if(act=='zoom'&&cp.size==2){const q=two();if(pz){tx+=q[1]-pz[1];ty+=q[2]-pz[2];zoomAt(q[1],q[2],zm*q[0]/pz[0])}pz=q;return}if(act=='pan'){tx+=e.clientX-was[0];ty+=e.clientY-was[1];view();return}if(!it)return;
  if(act=='twist'&&cp.size==2){const a=two()[3];if(tw!=null){begin();shift(it,it.x,it.z,it.ry-norm(a-tw))}tw=a;draw();return}
  if(act=='spin'){const q=floorAt(p[0],p[1]);if(q){begin();shift(it,it.x,it.z,-Math.atan2(q.z-it.z,q.x-it.x));draw()}return}
  if(act=='move'){const q=floorAt(p[0]+grab[0],p[1]+grab[1]);if(q&&(moved||Math.hypot(q.x-it.x,q.z-it.z)>.015)){begin();it.of=null;shift(it,q.x,q.z,it.ry);draw()}}};
S.onpointerup=S.onpointercancel=e=>{if(rubbing?.id==e.pointerId)rubbing=null;pts.delete(e.pointerId);cp.delete(e.pointerId);if(moved)sync();act=act=='zoom'&&cp.size==1?'pan':'';pz=tw=null};

// ---- Quote ----
const tally=()=>{const m=new Map;for(const i of items){const c=by[i.n],k=[i.n,i.len,i.wood].join();if(!m.has(k))m.set(k,{q:0,c,i});m.get(k).q++}return[...m.values()].map(({q,c,i})=>[(q>1?q+' x ':'')+'No. '+c.n+' '+c.name+(i.wood==null?'':', '+WOOD[i.wood][0].toLowerCase()),c.L?ft(i.len):''])};
const words=()=>{const g=i=>$('q-'+i).value.trim();return['Hi Jonathan,','','I would like a quote for:',...tally().map(t=>'- '+t[0]+(t[1]?', about '+t[1]+' long':'')),'','Notes: '+g('note'),'Name: '+g('name'),'Phone or email: '+g('reach'),'Town: '+g('town'),'','(Please attach your saved picture.)'].join('\n')};
function quote(){const t=tally();$('ql').replaceChildren(...(t.length?t:[['No pieces in the room yet.','']]).map(q=>{const l=document.createElement('li');for(const w of q){const a=document.createElement('span');a.textContent=w;l.append(a)}return l}));$('mail').href='mailto:finecustomwoodworking76@gmail.com?subject='+encodeURIComponent('Quote request')+'&body='+encodeURIComponent(words())}
$('m-quote').onclick=()=>{if(busy)return;if(mode!='place')go('place');render(true);$('qi').src=C.toDataURL('image/jpeg',.85);render();$('qd').showModal()};$('qx').onclick=()=>$('qd').close();
$('sv').onclick=()=>{render(true);C.toBlob(async b=>{render();const f=new File([b],'My room.jpg',{type:'image/jpeg'});if(navigator.canShare?.({files:[f]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[f]});return}catch(e){if(e.name=='AbortError')return}}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)},'image/jpeg',.92)};for(const i of['name','reach','town','note'])$('q-'+i).oninput=quote;
$('cp').onclick=async()=>{try{await navigator.clipboard.writeText(words());$('qs').textContent='Copied. Paste it into an email or text.'}catch{$('qs').textContent='Copying was blocked here. Please use the email button.'}};
// ---- Eraser: runs on this device, no photo is sent anywhere ----
const N=384;
function rub(p){const q=[p[0]*room.width,p[1]*room.height],k=mk.getContext('2d'),a=rubbing.q||q;k.strokeStyle='#d0261c';k.lineCap=k.lineJoin='round';k.lineWidth=room.width*$('bz').value/100;k.beginPath();k.moveTo(a[0],a[1]);k.lineTo(q[0]+.01,q[1]);k.stroke();rubbing.q=q;draw()}
$('cl').onclick=()=>{if(!busy){mk=cv(room.width,room.height);draw()}};
// Marks as a small grid; anything fully circled is filled in too.
function marked(){const f=200/Math.max(room.width,room.height),w=Math.round(room.width*f),h=Math.round(room.height*f),q=cv(w,h),k=q.getContext('2d');k.imageSmoothingQuality='high';k.drawImage(mk,0,0,w,h);const d=k.getImageData(0,0,w,h),a=d.data,g=new Uint8Array(w*h);for(let i=0;i<w*h;i++)g[i]=a[i*4+3]>40?1:0;
const st=[];for(let i=0;i<w;i++)st.push(i,(h-1)*w+i);for(let i=0;i<h;i++)st.push(i*w,i*w+w-1);while(st.length){const i=st.pop();if(g[i])continue;g[i]=2;const X=i%w;if(X)st.push(i-1);if(X<w-1)st.push(i+1);if(i>=w)st.push(i-w);if(i<w*h-w)st.push(i+w)}
let x0=w,y0=h,x1=-1,y1=-1;for(let i=0;i<w*h;i++){const on=g[i]!=2;a[i*4]=208;a[i*4+1]=38;a[i*4+2]=28;a[i*4+3]=on?255:0;if(on){const X=i%w,Y=i/w|0;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}}k.putImageData(d,0,0);return x1<0?null:{q,f,x0:x0/f,y0:y0/f,x1:(x1+1)/f,y1:(y1+1)/f}}
let wk,job;
const fail=()=>{busy=false;say('');$('go').disabled=false;$('e2').textContent='The eraser could not run here. Please try again, or place your piece over the old one.';$('e2').hidden=false;if(wk)wk.terminate();wk=null};
let tries=0,sent=null;const worker=()=>{if(wk)return;let rd=false,heard=false;const src=new URL('eraser.js',location.href).href;
// Second try starts the same file a different way, for browsers that refuse the first.
const retry=()=>{if(heard||tries++)return fail();wk=null;worker();if(sent)wk.postMessage(sent)};
try{wk=new Worker(tries?URL.createObjectURL(new Blob(['import '+JSON.stringify(src)],{type:'text/javascript'})):src,{type:'module'})}catch{return retry()}
wk.onerror=retry;wk.onmessage=({data:m})=>{heard=true;if(m.err)return fail();if(m.ready){rd=true;if(busy)say('Erasing. This can take up to a minute on a phone.')}if('p'in m&&busy&&!rd)say(m.p<1?'Getting the eraser ready, '+Math.round(m.p*100)+'%. This only happens once.':'Starting the eraser.');if(m.out)job(m.out)}};
$('go').onclick=()=>{if(busy)return;const g=marked();if(!g){$('e2').textContent='First rub over the furniture you want gone.';$('e2').hidden=false;return}$('e2').hidden=true;
// Look at a square-ish area around the marks, wide enough to see the floor and wall beside them.
const W=room.width,H=room.height,gw=g.x1-g.x0,gh=g.y1-g.y0,sd=Math.max(gw,gh)*1.5,cw=Math.min(W,Math.max(sd,N)),ch=Math.min(H,Math.max(sd,N)),cx=Math.min(W-cw,Math.max(0,(g.x0+g.x1-cw)/2)),cy=Math.min(H-ch,Math.max(0,(g.y0+g.y1-ch)/2));
const small=(src,sx,sy,sw,sh)=>{const q=cv(N,N),k=q.getContext('2d',{willReadFrequently:true});k.imageSmoothingQuality='high';let t=src;/* halve in steps so detail does not shimmer */while(sw>2*N&&sh>2*N){const u=cv(Math.round(sw/2),Math.round(sh/2)),v=u.getContext('2d');v.imageSmoothingQuality='high';v.drawImage(t,sx,sy,sw,sh,0,0,u.width,u.height);t=u;sx=sy=0;sw=u.width;sh=u.height}k.drawImage(t,sx,sy,sw,sh,0,0,N,N);return[q,k]};
const px=small(room,cx,cy,cw,ch)[1].getImageData(0,0,N,N).data,mq=cv(N,N),mc=mq.getContext('2d',{willReadFrequently:true});for(const[a,b]of[[0,0],[2,0],[-2,0],[0,2],[0,-2],[2,2],[-2,2],[2,-2],[-2,-2]])mc.drawImage(g.q,cx*g.f,cy*g.f,cw*g.f,ch*g.f,a,b,N,N);
const md=mc.getImageData(0,0,N,N),n=N*N,inp=new Float32Array(4*n);for(let i=0;i<n;i++){const m=md.data[i*4+3]>8?1:0;md.data[i*4+3]=m*255;for(let k=0;k<3;k++)inp[k*n+i]=m?0:px[i*4+k]/255;inp[3*n+i]=m}
busy=true;$('go').disabled=true;say('Getting the eraser ready.');
// Soft edge: grow the marks a little, then blur them, so there is no visible join.
let al=new Float32Array(n);for(let i=0;i<n;i++)al[i]=md.data[i*4+3];for(const step of[1,-1,1,-1]){const R=3,b=new Float32Array(n);for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0,w=0;for(let j=-R;j<=R;j++){const u=step>0?x+j:y+j;if(u<0||u>=N)continue;v+=al[step>0?y*N+u:u*N+x];w++}b[y*N+x]=v/w}al=b}for(let i=0;i<n;i++)al[i]=md.data[i*4+3]?255:Math.min(255,al[i]*1.9);
job=o=>{const q=cv(N,N),k=q.getContext('2d'),d=k.createImageData(N,N);for(let i=0;i<n;i++){for(let j=0;j<3;j++)d.data[i*4+j]=o[j*n+i]*255;d.data[i*4+3]=al[i]}
k.putImageData(d,0,0);
const nr=cv(room.width,room.height),r=nr.getContext('2d');r.drawImage(room,0,0);r.imageSmoothingQuality='high';r.drawImage(q,cx,cy,cw,ch);
if(cw/N>1.1){const hq=cv(room.width,room.height),hc=hq.getContext('2d',{willReadFrequently:true}),am=cv(N,N),ac=am.getContext('2d'),ad=ac.createImageData(N,N);for(let i=0;i<n;i++)ad.data[i*4+3]=al[i];ac.putImageData(ad,0,0);hc.imageSmoothingQuality='high';hc.drawImage(am,cx,cy,cw,ch);const hd=hc.getImageData(0,0,room.width,room.height).data,ho=new Float32Array(room.width*room.height);for(let i=0;i<ho.length;i++)ho[i]=hd[i*4+3]/255;putBack(nr,ho,Math.max(cw,ch)/N*2.2)}snap();room=nr;showRoom();busy=false;$('go').disabled=false;tip('Done');mode='place';sync();say('');draw()};
sent=inp;worker();if(!wk)return;wk.postMessage(inp);if(wk.go)say('Erasing. This can take up to a minute on a phone.');wk.go=1};


// ---- Start ----
const prof=await(await fetch('prof.json')).json();await loadTex('./');shoot();setRoom(await load('empty1.jpg'));
{const p=floorAt(.5,.62)||spot(0),t=put('278',{x:p.x,z:p.z,ry:.5});const on=(n,X,Z,a)=>put(n,{x:t.x+X*Math.cos(t.ry)+Z*Math.sin(t.ry),z:t.z-X*Math.sin(t.ry)+Z*Math.cos(t.ry),ry:t.ry+a,of:t.id});on('138',0,.72,0);on('118',-.34,-.62,0);on('118',.34,-.62,0);on('118',1.06,0,-Math.PI/2);sel=t.id;
// A link such as room/#13 opens with that piece in the room.
const open=()=>{const c=by[location.hash.slice(1)];if(!c||busy)return;mode='place';if(c.k=='table'&&items.includes(t)){t.n=c.n;t.len=start(c)??0;t.wood=null;resize(t);sel=t.id}else{items.forEach(i=>kill(i.g));items=[];const p=back(floorAt(.5,.66)||spot(0),(c.L||30)*IN/2);sel=put(c.n,{x:p.x,z:p.z,ry:c.k=='chair'?-.5:.35}).id}shown='';sync()};open();addEventListener('hashchange',open)}past=[];$('undo').disabled=true;say('');go('place');hint('Drag to move. Round handle turns it.',6000);
const hot=window.claude?.hot,F=['name','reach','town','note'];hot?.snapshot?.(()=>F.map(i=>$('q-'+i).value));const refill=d=>{if(Array.isArray(d))F.forEach((i,n)=>$('q-'+i).value=d[n]||'')};hot?.ready?hot.ready(refill):refill(hot?.data);window.__ok=1;
