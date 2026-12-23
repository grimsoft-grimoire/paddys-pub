// Standalone geometry proof. Uses the same camera, triangles, textures and baked vertex
// colours as the viewer. Omits WebGL highlights, transparent effects and postprocessing.
import * as T from 'three';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {writeFileSync} from 'node:fs';
import {views} from './layout.mjs';
globalThis.document={createElement:()=>createCanvas(1,1)};
const {scene}=await import('./scene.mjs');
const mats=await import('./surfaces.mjs');
for(const [key,file] of [['parquet','parquet.png'],['prints','ephemera.png']]){
  const image=await loadImage(file);
  const canvas=createCanvas(image.width,image.height);
  canvas.getContext('2d').drawImage(image,0,0);mats[key].image=canvas;
}
const W=960,H=540, factor=2, w=W*factor,h=H*factor;
const buf=new Uint8ClampedArray(w*h*4),depth=new Float32Array(w*h);
const canvas=createCanvas(w,h), c=canvas.getContext('2d');
const keys=process.argv.slice(2).map(Number);
if(!keys.length)keys.push(1,3,5);
const out=createCanvas(W*(keys.length>1?2:1),H*Math.ceil(keys.length/2)), screen=out.getContext('2d');
const textures=new Map();
function raster(mesh,proj){
  const {position:p,color:col,uv}=mesh.geometry.attributes;
  if(!col)return;
  const map=mesh.material.map?.image;
  if(map&&!textures.has(map))textures.set(map,map.getContext('2d').getImageData(0,0,map.width,map.height).data);
  const tex=textures.get(map);
  const coords=new Float32Array(p.count*3),pt=new T.Vector4();
  for(let i=0;i<p.count;i++){
    pt.set(p.getX(i),p.getY(i),p.getZ(i),1).applyMatrix4(proj);
    coords[3*i]=(1+pt.x/pt.w)*w/2;
    coords[3*i+1]=(1-pt.y/pt.w)*h/2;
    coords[3*i+2]=1/pt.w;
  }
  const indices=mesh.geometry.index.array;
  for(let k=0;k<indices.length;k+=3){
    const a=indices[k],b=indices[k+1],d=indices[k+2];
    const ax=coords[3*a],ay=coords[3*a+1],az=coords[3*a+2];
    const bx=coords[3*b],by=coords[3*b+1],bz=coords[3*b+2];
    const dx=coords[3*d],dy=coords[3*d+1],dz=coords[3*d+2];
    if(Math.min(az,bz,dz)<=0)continue;
    const area=(bx-ax)*(dy-ay)-(dx-ax)*(by-ay);
    if(area>=0)continue;
    const x0=Math.max(Math.ceil(Math.min(ax,bx,dx)),0),x1=Math.min(w-1,Math.max(ax,bx,dx));
    const y0=Math.max(Math.ceil(Math.min(ay,by,dy)),0),y1=Math.min(h-1,Math.max(ay,by,dy));
    if(x0>x1)continue;
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      let j=((x-ax)*(dy-ay)-(y-ay)*(dx-ax))/area;
      let m=((y-ay)*(bx-ax)-(x-ax)*(by-ay))/area;
      let i=1-j-m;
      if(i<0||j<0||m<0)continue;
      i*=az;j*=bz;m*=dz;
      const z=i+j+m,index=y*w+x;
      if(depth[index]>=z)continue;
      depth[index]=z;i/=z;j/=z;m/=z;
      let t=0;
      if(tex){
        const u=uv.getX(a)*i+uv.getX(b)*j+uv.getX(d)*m,v=1-(uv.getY(a)*i+uv.getY(b)*j+uv.getY(d)*m);
        t=4*(Math.floor((u-Math.floor(u))*map.width)+map.width*Math.floor((v-Math.floor(v))*map.height));
      }
      for(let l=0;l<3;l++){
        const val=i*col.array[a*3+l]+j*col.array[b*3+l]+m*col.array[d*3+l];
        buf[4*index+l]=(tex?tex[t+l]:255)*Math.pow(val,.4545);
      }
      buf[4*index+3]=255;
    }
  }
}
for(const [n,key] of keys.entries()){
  const [,x,d,yaw,pitch,fov]=views[key-1],cam=new T.PerspectiveCamera(fov,w/h,.027,52);
  cam.position.set(x,1.61,-d);cam.rotation.set(-pitch*Math.PI/180,-yaw*Math.PI/180,0,'YXZ');cam.updateMatrixWorld();
  const proj=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  depth.fill(0);buf.fill(0);
  for(const child of scene.children)if(child.isMesh&&!child.material.transparent)raster(child,proj);
  const im=c.createImageData(w,h);im.data.set(buf);c.putImageData(im,0,0);
  screen.drawImage(canvas,n%2*W,Math.floor(n/2)*H,W,H);
}
writeFileSync('proof.jpg',out.toBuffer('image/jpeg',92));
