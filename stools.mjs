import * as T from 'three';
import {art} from './surfaces.mjs';

let seed=43177;
const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const patches=[[],['tape'],[],['split','short'],['side'],['split'],['corner'],['tape','short','side'],['wide'],['split'],['side'],[]];
const greens=[1,4,7,8,10];
const fabric=art(1536,1536,c=>{
  for(let id=0;id<12;id++){
    c.save();c.translate(id%3*512,Math.floor(id/3)*384);
    c.beginPath();c.rect(0,0,512,384);c.clip();
    const base=greens.includes(id)?'#37564b':'#92373c';
    c.fillStyle=base;c.fillRect(0,0,512,384);
    const gradient=c.createRadialGradient(212,180,25,214,180,245);
    gradient.addColorStop(0,'#ebdcc322');gradient.addColorStop(.79,'#bdac9024');gradient.addColorStop(1,'#190f1038');
    c.fillStyle=gradient;c.fillRect(0,0,512,384);
    for(let i=0;i<18000;i++){
      c.fillStyle=noise()<.5?'#fff5dc20':'#18141423';
      c.fillRect(noise()*512,noise()*384,noise()*3,noise()*3);
    }
    // Wrinkles radiate from the piping towards the compressed centre.
    for(let j=0;j<90;j++){
      const y=noise()>.5?33:351,x=24+noise()*386;
      const dx=(218-x)*.23*noise(),dy=(190-y)*noise()**3*.58;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.strokeStyle='#190f142b';c.lineWidth=noise()*2.3;c.stroke();
      c.beginPath();c.moveTo(x+2,y);c.lineTo(x+dx+1,y+dy);c.strokeStyle='#ebe2d025';c.lineWidth=1;c.stroke();
    }
    for(const y of [32,351]){
      c.fillStyle='#130a0d65';c.fillRect(0,y,510,2);c.fillStyle='#e6c9ac55';c.fillRect(0,y+2,510,1);
    }
    for(const type of patches[id]){
      c.save();
      if(type==='split'||type==='short'){
        const len=type==='short'?105:239;
        c.translate(type==='short'?280:95,97+noise()*126);c.rotate(noise()*.5-.25);
        for(let x=0;x<len;x++){
          const y=5*Math.sin(x/31)+noise()*4;
          const w=Math.sin(Math.PI*x/len)*(6+noise()*5);
          c.fillStyle='#cfab8b';c.fillRect(x,y-w-1,1.5,w*2+4);
          c.fillStyle='#1f1011';c.fillRect(x,y-w,1.5,w*2);
        }
      }else{
        const [x,y,a,l,w]={corner:[353,53,.31,162,76],side:[79,352,-.19,136,53],tape:[154,119,.44,310,56],wide:[221,247,-.05,293,105]}[type];
        c.translate(x,y);c.rotate(a);
        c.fillStyle='#100e0c96';c.fillRect(-1,-w/2,l+3,w+3);
        c.fillStyle='#999993';c.fillRect(0,-w/2,l,w);
        for(let i=0;i<640;i++){
          c.fillStyle=noise()>.55?'#ffffee42':'#37333333';
          c.fillRect(noise()*l*.94,noise()*w-w/2,noise()*l*.06,noise()*2);
        }
        for(let i=0;i<12;i++){
          const start=noise()*l;c.strokeStyle='#ddd8c9a3';c.lineWidth=noise()*3;
          c.beginPath();c.moveTo(start,-w/2);c.lineTo(start+noise()*18,w/2);c.stroke();
        }
      }
      c.restore();
    }
    c.restore();
  }
});
fabric.anisotropy=8;

// Round a subdivided shell and depress the crown. The vinyl texture wraps over the aisle edge.
export function cushion(shape,id){
  id=id%12;
  const geo=new T.BoxGeometry(.402,.121,.365,22,8,20);
  const {position:p,normal:n,uv}=geo.attributes;
  const q=new T.Vector3(),b=new T.Vector3(),r=new T.Vector3(.165,.0245,.1465);
  for(let j=0;j<p.count;j++){
    q.fromBufferAttribute(p,j);
    b.copy(q).clamp(r.clone().negate(),r);
    q.sub(b).normalize();n.setXYZ(j,q.x,q.y,q.z);
    q.multiplyScalar(.036).add(b);
    const {x,z}=q;
    const high=Math.max(0,q.y/.0605);
    const sag=.009*Math.exp(-115*(x*x+z*z));
    const wear=.0015*Math.sin(51*x+id)*Math.cos(z*53)+.002*Math.sin(z*25+id);
    q.y+=high*(wear-sag+.004);
    p.setXYZ(j,x,q.y,z);
    const u=Math.min(.99,(x+.212+Math.max(0,.06-q.y)*Math.max(0,x*4.89))/.546);
    uv.setXY(j,(id%3+u)/3,(3-Math.floor(id/3)+.5-z/.412)/4);
  }
  geo.computeVertexNormals();
  shape(geo,0,.739,0,0xffffff,fabric,'seat');
}
