// Lights the furniture with the customer's own photo. Bright parts of the photo (windows, lamps) become real
// light sources; many soft shadow passes are averaged while the picture is still.
import * as T from 'three';
const SC=T.ShaderChunk;
SC.lights_fragment_maps=SC.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );','');
SC.lights_physical_pars_fragment=SC.lights_physical_pars_fragment.replace('reflectedLight.directSpecular += irradiance * BRDF_GGX(','if(false)reflectedLight.directSpecular += irradiance * BRDF_GGX(').replace('clearcoatSpecularDirect += ccIrradiance','if(false)clearcoatSpecularDirect += ccIrradiance');
const EW=128,EH=64,SUNS=4,lin=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};
export function makeLight(R,scene){
  const suns=[...Array(SUNS)].map(()=>{const l=new T.DirectionalLight(0xffffff,1);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.0006;l.shadow.normalBias=.01;Object.assign(l.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.6,near:.1,far:16});scene.add(l,l.target);return l});
  const hemi=new T.HemisphereLight(0x000000,0xffffff,1);scene.add(hemi);
  // The floor: white paint that multiplies the photo by how much light still reaches it.
  const fm=new T.MeshLambertMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:-.55,blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,depthWrite:false,transparent:true});
  const floor=new T.Mesh(new T.PlaneGeometry(40,40),fm);floor.rotation.x=-Math.PI/2;floor.position.y=.001;floor.receiveShadow=true;floor.renderOrder=-2;scene.add(floor);
  const tg=()=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false}),cur=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});let a=tg(),b=tg();
  const qs=new T.Scene,qc=new T.OrthographicCamera(-1,1,1,-1,0,1),vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  mixM=new T.ShaderMaterial({uniforms:{p:{value:null},c:{value:null},k:{value:1}},vertexShader:vs,fragmentShader:'varying vec2 v;uniform sampler2D p,c;uniform float k;void main(){gl_FragColor=mix(texture2D(p,v),clamp(texture2D(c,v),0.,8.),k);}',depthTest:false,depthWrite:false}),
  outM=new T.ShaderMaterial({uniforms:{p:{value:null},bg:{value:null},px:{value:new T.Vector2},gr:{value:.012},so:{value:.5}},vertexShader:vs,fragmentShader:`varying vec2 v;uniform sampler2D p,bg;uniform vec2 px;uniform float gr,so;
float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c=texture2D(p,v).rgb,o=texture2D(bg,v).rgb;float d=smoothstep(.004,.03,dot(abs(c-o),vec3(1.)));
vec3 s=(texture2D(p,v+px*vec2(.8,.3)).rgb+texture2D(p,v+px*vec2(-.3,.8)).rgb+texture2D(p,v+px*vec2(-.8,-.3)).rgb+texture2D(p,v+px*vec2(.3,-.8)).rgb)*.25;
c=mix(c,mix(c,s,so),d);
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
vec2 f=gl_FragCoord.xy;gl_FragColor.rgb+=(h(floor(f/1.5))+h(f+7.)-1.)*gr*d;}`,depthTest:false,depthWrite:false,toneMapped:false}),
  quad=new T.Mesh(new T.PlaneGeometry(2,2),mixM);quad.frustumCulled=false;qs.add(quad);
  let env=null,dirs=new Float32Array(0),cdf=null,cols=null,tot=0,n=0,bgT=null;
  // Wrap the photo round the room at its true angles and work out where the light comes from.
  function read(room,cam,bg){bgT=bg;const w=64,h=Math.max(8,Math.round(64*room.height/room.width)),q=document.createElement('canvas');q.width=w;q.height=h;const x=q.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(room,0,0,w,h);const d=x.getImageData(0,0,w,h).data,P=new Float32Array(w*h*3),av=[0,0,0],lo=[0,0,0];let nl=0;
    for(let i=0;i<w*h;i++){const c=[lin(d[i*4]),lin(d[i*4+1]),lin(d[i*4+2])],L=Math.max(...c);
      // A photo clips bright windows to white; give them back some of their real strength.
      const g=1+Math.max(0,L-.45)/.55*9;for(let j=0;j<3;j++){av[j]+=c[j]/(w*h);if(i>=w*h*.6){lo[j]+=c[j];nl++}P[i*3+j]=c[j]*g}}nl/=3;
    const V=cam.fov*Math.PI/180,H=2*Math.atan(Math.tan(V/2)*cam.aspect),pt=cam.rotation.x,D=new Float32Array(EW*EH*4);cdf=new Float64Array(EW*EH);cols=new Float32Array(EW*EH*3);tot=0;
    const E=[0,0,0];
    for(let j=0;j<EH;j++){const el=(j+.5)/EH*Math.PI-Math.PI/2,dw=Math.cos(el)*(Math.PI/EH)*(2*Math.PI/EW);for(let i=0;i<EW;i++){const az=((i+.5)/EW-.5)*2*Math.PI,X=Math.cos(az)*Math.cos(el),Z=Math.sin(az)*Math.cos(el);let u=Math.atan2(X,-Z)/H+.5,v=.5-(el-pt)/V;
      const out=Math.max(0,Math.abs(u-.5)-.5);u=Math.abs(((u%2)+2)%2);if(u>1)u=2-u;const far=Math.min(1,out*.9+Math.max(0,-v)*.8+Math.max(0,v-1)*.8);v=Math.min(1,Math.max(0,v));
      const fx=Math.min(w-1,u*w|0),fy=Math.min(h-1,v*h|0),o=(fy*w+fx)*3,k=(j*EW+i);let L=0;for(let c=0;c<3;c++){const q=P[o+c]*(1-far*.7)+av[c]*1.2*far*.7+.02;D[k*4+c]=q;cols[k*3+c]=q;L+=q/3}for(let c=0;c<3;c++)D[k*4+c]=Math.min(2.2,D[k*4+c]*.35+L*.65);D[k*4+3]=1;const y=Math.sin(el);if(y>.06){tot+=L*dw;for(let c=0;c<3;c++)E[c]+=cols[k*3+c]*dw*y}cdf[k]=tot}}
    // Keep the overall brightness believable for this photo.
    const em=(E[0]+E[1]+E[2])/3/Math.PI,want=Math.min(.95,Math.max(.62,em)),s=want/em;
    for(let c=0;c<3;c++)E[c]=em*Math.PI*(.8+.2*E[c]/(em*Math.PI));
    const hf=new Uint16Array(EW*EH*4);for(let i=0;i<D.length;i++)hf[i]=T.DataUtils.toHalfFloat(D[i]*(i%4==3?1:Math.min(1.3,s)));const t=new T.DataTexture(hf,EW,EH,T.RGBAFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=T.RepeatWrapping;t.mapping=T.EquirectangularReflectionMapping;t.needsUpdate=true;
    const G=new T.PMREMGenerator(R);env?.dispose();env=G.fromEquirectangular(t);scene.environment=env.texture;scene.environmentIntensity=1;G.dispose();t.dispose();
    sc=s;tint=E.map((q,c)=>q/(em*Math.PI)*[1.05,1,.93][c]);fm.color.setRGB(...tint.map(q=>1.55/(em*s*q)));
    // Light bouncing back up off the floor.
    {const g=(lo[0]+lo[1]+lo[2])/3;hemi.groundColor.setRGB(...lo.map(q=>(q*.6+g*.4)/nl))}hemi.intensity=Math.PI*.38;window.__L={em,s,tint,tot};
    a.setSize(room.width,room.height);b.setSize(room.width,room.height);cur.setSize(room.width,room.height);outM.uniforms.px.value.set(1/room.width,1/room.height);outM.uniforms.bg.value=bg}
  let sc=1,tint=[1,1,1];
  const fr=v=>v-Math.floor(v);
  function aim(k,c){for(let i=0;i<SUNS;i++){const r=fr((i+.5)/SUNS+k*.6180339887/SUNS+(k?.0:0))*tot;let lo=0,hi=cdf.length-1;while(lo<hi){const m=lo+hi>>1;cdf[m]<r?lo=m+1:hi=m}const j=lo/EW|0,x=lo%EW,el=(j+fr(k*.7548+i*.31+.5))/EH*Math.PI-Math.PI/2,az=((x+fr(k*.5698+i*.47+.5))/EW-.5)*2*Math.PI,l=suns[i],e=Math.max(.06,el);
    const L=(cols[lo*3]+cols[lo*3+1]+cols[lo*3+2])/3;
    l.color.setRGB(...[0,1,2].map(q=>(.8+.2*cols[lo*3+q]/L)*[1.05,1,.93][q]));l.intensity=tot*sc/SUNS;l.target.position.copy(c);l.position.set(Math.cos(az)*Math.cos(e),Math.sin(e),Math.sin(az)*Math.cos(e)).multiplyScalar(7).add(c);l.target.updateMatrixWorld()}}
  return{suns,floor,read,
    // One pass; k=0 starts a fresh picture.
    pass(cam,c,k,w,h){aim(k,c);if(k)cam.setViewOffset(w,h,fr(k*.7548)-.5,fr(k*.5698)-.5,w,h);else cam.clearViewOffset();R.setRenderTarget(cur);R.render(scene,cam);cam.clearViewOffset();const sh=R.shadowMap.enabled;quad.material=mixM;mixM.uniforms.p.value=a.texture;mixM.uniforms.c.value=cur.texture;mixM.uniforms.k.value=1/(k+1);R.setRenderTarget(b);R.render(qs,qc);[a,b]=[b,a];R.setRenderTarget(null)},
    show(){quad.material=outM;outM.uniforms.p.value=a.texture;R.setRenderTarget(null);R.render(qs,qc)}}}
