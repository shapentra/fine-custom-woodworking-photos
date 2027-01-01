// Runs the free eraser on the visitor's own device. No photo is sent anywhere.
import * as ort from './ort.mjs';
ort.env.wasm.numThreads=1;try{caches.delete('eraser-1')}catch{}
const FILES=['ort.wasm','n0.bin','n1.bin'],TOTAL=70237180;let got=0,ses;
const get=async u=>{let c;try{c=await caches.open('eraser-2')}catch{}const k=new URL(u,import.meta.url).href;let r=c&&await c.match(k).catch(()=>0);
  if(!r){r=await fetch(k);if(!r.ok)throw Error('load '+r.status);if(c)c.put(k,r.clone()).catch(()=>{})}
  const rd=r.body.getReader(),parts=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);n+=value.length;got+=value.length;postMessage({p:Math.min(1,got/TOTAL)})}
  const a=new Uint8Array(n);let o=0;for(const p of parts){a.set(p,o);o+=p.length}return a};
const ready=(async()=>{const w=await get(FILES[0]);ort.env.wasm.wasmBinary=w.buffer;const a=await get(FILES[1]),b=await get(FILES[2]),m=new Uint8Array(a.length+b.length);m.set(a);m.set(b,a.length);
  ses=await ort.InferenceSession.create(m,{executionProviders:['wasm'],enableMemPattern:false,enableCpuMemArena:false});postMessage({ready:1})})();
ready.catch(e=>postMessage({err:String(e)}));
onmessage=async e=>{try{await ready;const o=await ses.run({x:new ort.Tensor('float32',e.data,[1,4,384,384])});const y=o.y.data.slice();postMessage({out:y},[y.buffer])}catch(x){postMessage({err:String(x)})}};
