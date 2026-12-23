import * as T from 'three';
let seed=37011;
export function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
export const pick=xs=>xs[Math.floor(rand()*xs.length)];
export function art(w,h,draw){
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d');draw(c,w,h);
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.anisotropy=4;
  return texture;
}
function wear(c,w,h,scale){
  const img=c.getImageData(0,0,w,h);
  const data=img.data;
  for(let i=0;i<data.length;i+=4){
    const n=(rand()-.5)*scale;
    for(let k=0;k<3;k++)data[i+k]+=n;
  }
  c.putImageData(img,0,0);
}
function grain(c,x,y,w,h,tone){
  c.fillStyle=tone;c.fillRect(x,y,w,h);
  for(let i=0;i<h*2;i++){
    c.fillStyle=rand()<.55?'#21090024':'#ffefa41f';
    c.fillRect(x+rand()*w*.57,y+rand()*h,w*rand()*.43,rand()*1.7);
  }
}
export const wood=art(512,256,(c,w,h)=>{
  grain(c,0,0,w,h,'#dec3a9');
  for(let i=0;i<120;i++){
    const y=rand()*h;c.strokeStyle='#4c20141a';c.lineWidth=rand()*3;c.beginPath();c.moveTo(0,y);
    c.bezierCurveTo(150,y+rand()*10,310,y-rand()*10,w,y);c.stroke();
  }
  wear(c,w,h,30);
});
export const parquet=new T.Texture();
parquet.colorSpace=T.SRGBColorSpace;
parquet.wrapS=parquet.wrapT=T.RepeatWrapping;
parquet.anisotropy=8;
export const bricks=art(768,384,(c,w,h)=>{
  c.fillStyle='#887869';c.fillRect(0,0,w,h);
  for(let j=0;j<10;j++)for(let i=-1;i<6;i++){
    const x=i*128+j%2*64,y=j*38.4;
    c.fillStyle='hsl('+(12+rand()*15)+' 24% '+(22+rand()*16)+'%)';
    c.beginPath();c.roundRect(x+2,y+2,124,34.5,3);c.fill();
    c.fillStyle='#1c120f66';c.fillRect(x+3,y+32,122,4);
    c.fillStyle='#e6c4ac3a';c.fillRect(x+3,y+2,122,2);
  }
  wear(c,w,h,52);
});
export const vinyl=art(256,256,(c,w,h)=>{
  c.fillStyle='#efeae5';c.fillRect(0,0,w,h);
  for(let i=0;i<200;i++){c.fillStyle='#53402f22';c.fillRect(rand()*w,rand()*h,rand()*2,rand()*10)}
  wear(c,w,h,40);
});
export const glass=art(128,128,(c,w,h)=>{
  c.fillStyle='#fff2c4';c.fillRect(0,0,w,h);
  c.strokeStyle='#76482557';c.lineWidth=1;
  for(let j=-128;j<256;j+=16){
    c.beginPath();c.moveTo(j,0);c.lineTo(j+96,128);c.moveTo(j,0);c.lineTo(j-96,128);c.stroke();
  }
  wear(c,w,h,28);
});
export const tile=art(256,256,(c,w,h)=>{
  c.fillStyle='#bfb29b';c.fillRect(0,0,w,h);
  c.fillStyle='#875f54';c.fillRect(0,0,128,128);c.fillRect(128,128,128,128);
  c.strokeStyle='#4b3c34';c.lineWidth=3;c.strokeRect(0,0,256,256);c.strokeRect(0,0,128,128);c.strokeRect(128,128,128,128);
  wear(c,w,h,32);
});
export const halo=art(128,128,(c,w,h)=>{
  const grad=c.createRadialGradient(64,64,0,64,64,64);
  grad.addColorStop(0,'#fff');grad.addColorStop(.24,'#ffffff8c');grad.addColorStop(1,'#ffffff00');
  c.fillStyle=grad;c.fillRect(0,0,w,h);
});
// Keep the placement random stream independent of changes to the texture library.
seed=2619060308;
export const prints=new T.Texture();
prints.colorSpace=T.SRGBColorSpace;
prints.anisotropy=8;
export function loadMaterials(refresh){
  for(const [texture,url] of [[prints,__PRINTS__],[parquet,__PARQUET__]]){
    const page=new Image();
    page.onload=()=>{texture.image=page;texture.needsUpdate=true;refresh()};
    page.src=url;
  }
}
export function lettering(text,color,bg='#20151a',neon=false,ratio=2){
  return art(640,Math.round(640/ratio),(c,w,h)=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h);
    c.textAlign='center';c.textBaseline='middle';
    const lines=text.split('|');
    const size=Math.min(h*.73/lines.length,w*1.46/Math.max(...lines.map(t=>t.length)));
    c.font=(neon?'italic bold ':'bold ')+size+'px '+(neon?'Arial':'Georgia');
    if(neon){
      c.shadowBlur=24;c.shadowColor=color;c.strokeStyle=color;c.lineWidth=8;
      c.beginPath();c.roundRect(17,17,w-34,h-34,Math.min(h*.18,44));c.stroke();c.stroke();
    }
    lines.forEach((t,i)=>{
      let y=h*.53+(i-(lines.length-1)/2)*h*.81/lines.length;
      c.fillStyle=color;c.fillText(t,w/2,y,w*.91);
      if(neon){c.fillText(t,w/2,y,w*.91);c.lineWidth=2;c.strokeStyle='white';c.strokeText(t,w/2,y,w*.91)}
    });
    wear(c,w,h,12);
  });
}
