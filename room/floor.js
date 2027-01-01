// Works out how far the camera was tipped down, and whether it was level, from upright edges in the photo
// (walls, door frames, legs). When a camera points down, uprights lean in toward a point below the picture.
export function findTilt(room,f){const s=420/Math.max(room.width,room.height),w=Math.round(room.width*s),h=Math.round(room.height*s),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(room,0,0,w,h);const d=x.getImageData(0,0,w,h).data,g=new Float32Array(w*h);for(let i=0;i<w*h;i++)g[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;
  const F=f*s,E=[];for(let y=2;y<h-2;y++)for(let X=2;X<w-2;X++){const i=y*w+X,a=(g[i+1-w]+2*g[i+1]+g[i+1+w])-(g[i-1-w]+2*g[i-1]+g[i-1+w]),b=(g[i+w-1]+2*g[i+w]+g[i+w+1])-(g[i-w-1]+2*g[i-w]+g[i-w+1]),m=Math.hypot(a,b);if(m<50||Math.abs(a)<Math.abs(b)*1.7)continue;E.push([X-w/2,y-h/2,-Math.atan(b/a),Math.min(m,160)])}
  if(E.length<150)return null;const step=Math.ceil(E.length/5000);let best=[-1,0,0],all=0,n=0;
  for(let p=-4;p<=50;p+=1)for(let r=-5;r<=5;r+=.5){const P=p*Math.PI/180,R=r*Math.PI/180,sp=Math.sin(P),ux=Math.sin(R)*Math.cos(P),uy=Math.cos(R)*Math.cos(P);let t=0;
    // direction at (X,Y) of the image of a vertical line: V - z*point, V=(ux,uy,sp) in camera axes
    for(let i=0;i<E.length;i+=step){const e=E[i],dx=ux*F-sp*e[0],dy=uy*F-sp*e[1],q=(Math.atan2(dx,dy)-e[2])*57.3;t+=e[3]*Math.exp(-q*q/1.6)}all+=t;n++;t*=1-Math.abs(r)*.012;if(t>best[0])best=[t,p,r]}
  return best[0]>all/n*1.25?{p:best[1],r:best[2],q:best[0]/(all/n)}:null}
