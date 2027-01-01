// The eraser paints a soft, low-detail patch. This puts sharp detail back by borrowing real texture from the same
// photo: for each small square it looks along the same height in the room (so the scale matches) for floor or wall of
// the same colour that also lines up with the squares already done, and adds that fine detail on top.
export function putBack(nr,hole,soft){const W=nr.width,H=nr.height,x=nr.getContext('2d',{willReadFrequently:true}),img=x.getImageData(0,0,W,H),d=img.data;
  const q=document.createElement('canvas');q.width=Math.max(1,Math.round(W/soft));q.height=Math.max(1,Math.round(H/soft));const qx=q.getContext('2d');qx.imageSmoothingQuality='high';qx.drawImage(nr,0,0,q.width,q.height);const l=document.createElement('canvas');l.width=W;l.height=H;const lx=l.getContext('2d',{willReadFrequently:true});lx.imageSmoothingQuality='high';lx.drawImage(q,0,0,W,H);const low=lx.getImageData(0,0,W,H).data;
  // running count of hole pixels, to test squares quickly
  const S=new Int32Array((W+1)*(H+1));let any=0;for(let y=0;y<H;y++){let r=0;for(let i=0;i<W;i++){if(hole[y*W+i]>.02){r++;any++}S[(y+1)*(W+1)+i+1]=S[y*(W+1)+i+1]+r}}if(!any)return;
  const cnt=(a,b,c,e)=>S[e*(W+1)+c]-S[b*(W+1)+c]-S[e*(W+1)+a]+S[b*(W+1)+a];
  const hi=new Float32Array(W*H*3),wt=new Float32Array(W*H);for(let i=0;i<W*H;i++){if(hole[i]>.02)continue;wt[i]=1;for(let k=0;k<3;k++)hi[i*3+k]=d[i*4+k]-low[i*4+k]}
  // Keep only fine, even texture. Strong lines such as grout would land in the wrong place, so squares holding one are skipped.
  const line=new Float32Array((W+1)*(H+1));for(let y=0;y<H;y++){let r=0;for(let i=0;i<W;i++){const t=(y*W+i)*3,v=Math.abs(hi[t]+hi[t+1]+hi[t+2])/3;r+=v>11?1:0;line[(y+1)*(W+1)+i+1]=line[y*(W+1)+i+1]+r}}const lines=(a,b,c,e)=>line[e*(W+1)+c]-line[b*(W+1)+c]-line[e*(W+1)+a]+line[b*(W+1)+a];
  const B=Math.max(20,Math.round(Math.max(W,H)/26)),ov=Math.round(B*.3),hop=B-ov;let sd=5;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let by=-ov;by<H;by+=hop)for(let bx=-ov;bx<W;bx+=hop){const X=Math.max(0,Math.min(W-B,bx)),Y=Math.max(0,Math.min(H-B,by));if(!cnt(X,Y,X+B,Y+B))continue;let best=1e18,sx=-1,sy=0;
    for(let n=0;n<420;n++){const sp=n<250?.05:n<340?.12:.3,a=Math.floor(rnd()*(W-B)),b=Math.round(Y+(rnd()*2-1)*sp*H);if(b<0||b>H-B||cnt(a,b,a+B,b+B)||lines(a,b,a+B,b+B)>B*B*.012)continue;let e=0,m=0;
      for(let j=2;j<B;j+=5)for(let i=2;i<B;i+=5){const s=((b+j)*W+a+i),t=((Y+j)*W+X+i);for(let k=0;k<3;k++){const v=low[s*4+k]-low[t*4+k];e+=v*v}m+=3}e=e/m;let o=0,c=0;
      for(let j=0;j<B;j+=3)for(let i=0;i<B;i+=3){const t=(Y+j)*W+X+i;if(wt[t]<=0)continue;const s=(b+j)*W+a+i;for(let k=0;k<3;k++){const v=hi[s*3+k]-hi[t*3+k];o+=v*v}c+=3}
      e=e*.35+(c?o/c*2:0)+Math.abs(b-Y)/H*200;if(e<best){best=e;sx=a;sy=b}}
    if(sx<0)continue;
    for(let j=0;j<B;j++)for(let i=0;i<B;i++){const t=(Y+j)*W+X+i;if(hole[t]<=.02)continue;const s=(sy+j)*W+sx+i,w=wt[t]<=0?1:Math.min(1,Math.min(i,B-1-i,j,B-1-j)/ov);for(let k=0;k<3;k++)hi[t*3+k]=wt[t]<=0?hi[s*3+k]:hi[t*3+k]*(1-w)+hi[s*3+k]*w;wt[t]=1}}
  for(let i=0;i<W*H;i++){const h=hole[i];if(h<=.02)continue;for(let k=0;k<3;k++)d[i*4+k]=d[i*4+k]+Math.max(-14,Math.min(14,hi[i*3+k]))*h*.9}x.putImageData(img,0,0)}
