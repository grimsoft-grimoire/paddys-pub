import * as T from 'three';
import {art} from './surfaces.mjs';

// Crimped foil in two curtains, with the ragged edge of the second visible below the first.
export function hangFringe(scene,box,rand){
  let seed=734;
  const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const curtains=new Map();
  function foil(green,version){
    const key=green+'-'+version;
    if(curtains.has(key))return curtains.get(key);
    const tex=art(2048,192,(c,w,h)=>{
      for(let pass=0;pass<3;pass++){
        for(let j=0;j<2250;j++){
          let x=roll()*w,y=0;
          const lean=7*Math.sin(x*.053)+roll()*17-8;
          const tip=112+Math.sin(.038*x)*8+Math.cos(.13*x)*5+roll()*44-pass*12+roll()**7*20;
          const hue=green?133+roll()*23:32+roll()*13;
          const tint=green?15+roll()*17:32+roll()*21;
          const width=1.1+roll()*3.4;
          while(y<tip){
            const dy=Math.min(tip-y,4+roll()*15);
            const dx=lean*dy/tip+(roll()-.5)*(y*.06+4);
            const light=tint*(.52+roll()*.75)*(.6+.52*Math.min(1,y/86))+roll()**23*43;
            c.strokeStyle='hsl('+hue+' '+(green?48:74)+'% '+light+'%)';
            c.lineWidth=width*(.38+roll());c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y+dy);c.stroke();
            x+=dx;y+=dy;
          }
        }
      }
    });
    tex.wrapT=T.ClampToEdgeWrapping;
    curtains.set(key,tex);return tex;
  }
  // Keep the original sequence for furniture and frames.
  for(let i=0;i<8*2*512*3;i++)rand();
  const beams=[3.32,5.25,7.46,9.72,12.14,13.88,16.51];
  beams.forEach((d,i)=>{
    const center=i===0?-.65:0,length=i===0?5.4:8.19;
    box(center,3.33,d,length,.36,.3,0x383439);
    box(center,3.151,d,length,.036,.332,0x686057);
    for(let k=0;k<2;k++){
      const gold=(i+k)%2===0;
      const cloth=new T.PlaneGeometry(length,k?.467:.402,112,4);
      const {position,uv}=cloth.attributes;
      const cols=[];
      for(let j=0;j<position.count;j++){
        const x=position.getX(j),bottom=1-uv.getY(j);
        const sag=.014*Math.sin(2.65*x+d)+.006*Math.sin(13*x+i);
        position.setY(j,position.getY(j)+sag*bottom);
        position.setZ(j,(Math.sin(9*x+i)+Math.cos(19*x))*bottom*.026);
        uv.setX(j,uv.getX(j)*length/4.35+roll()*.009+i*.34);
        const lamp=Math.exp(-((x+1.8)**2)*1.9)+Math.exp(-((x-.61)**2)*1.6);
        const value=(i===0||i===5?.164:.722)*(.28+bottom*.78+lamp*.76+.12*Math.cos(11*x))*Math.max(.35,1-Math.abs(x)*.12);
        cols.push(value,value*.91,value*.66);
      }
      cloth.setAttribute('color',new T.Float32BufferAttribute(cols,3));
      const mat=new T.MeshBasicMaterial({vertexColors:true,map:foil(!gold,i%2),side:T.DoubleSide,alphaTest:.37});
      const strip=new T.Mesh(cloth,mat);
      strip.position.set(center,2.977-k*(i>=4?-.01:.034),-d+(k?-.118:.118));scene.add(strip);
    }
    for(const x of [-1.81,.61]){
      box(x,3.19,d,.168,.091,.346,0x353231,null);
      box(x,3.149,d-.175,.15,.018,.011,0xc5bb95,null);
    }
  });
}
