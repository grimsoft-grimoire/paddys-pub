import * as T from 'three';
import {wood,vinyl as hide} from './surfaces.mjs';
const oxblood=0x94222b,welt=0x641821;
// Positive local depth goes toward the back of the seat.
export function banquette({shape,box,group,rod,ball,shadow},x,d,angle,width,variant){
  const half=width/2;
  group(x,d,angle,()=>{
    shadow(0,0,width*1.55,1.08);
    box(0,.115,0,width-.069,.23,.515,0x261e1b,wood,.012);
    box(0,.194,0,width-.023,.049,.53,0x46342b,wood,.008);
    box(0,.335,-.015,width,.28,.565,oxblood,hide,.036,0,[2,1],'hide');
    box(0,.466,-.029,width+.002,.108,.551,0x932930,hide,.045,0,[2,.8],'hide');
    box(0,.412,-.026,width+.004,.012,.563,welt,hide,.006);
    box(0,.473,-.298,width-.04,.015,.015,0xa43938,hide,.007);
    const y0=.228,y1=1.108;
    const front=y=>.013+.163*(y-y0);
    const core=new T.BoxGeometry(width,y1-y0,1,10,10,1);
    const p=core.attributes.position;
    for(let j=0;j<p.count;j++){
      const y=p.getY(j)+(y1+y0)/2;
      p.setXYZ(j,p.getX(j),y,p.getZ(j)>0?-front(y):-.306);
    }
    core.computeVertexNormals();shape(core,0,0,0,0x8c252e,hide,'hide');
    const start=.512,H=.582,cols=8,dx=(width-.048)/cols,dy=.163;
    // Diagonal compressions run from one button into the next row.
    const cushion=new T.PlaneGeometry(width-.008,H,96,44);
    const pos=cushion.attributes.position,shade=[];
    for(let k=0;k<pos.count;k++){
      const u=pos.getX(k),v=pos.getY(k)+H/2,y=start+v;
      const a=(u+half-.024)/dx,b=(v-.119)/dy;
      const a1=Math.sin(Math.PI*(a+b*.5)),b1=Math.sin(Math.PI*(a-b*.5));
      const dent=Math.exp(-4.7*(a1*a1+b1*b1));
      const seam=Math.exp(-21*a1*a1)+Math.exp(-21*b1*b1);
      const rim=Math.min(1,Math.max(0,Math.min(half-Math.abs(u),v,H-v)/.044));
      const bulge=.025+.028*Math.abs(a1*b1)-.022*dent-.0028*seam;
      const grain=.0016*Math.cos(u*68+v*21+variant)*Math.sin(v*145+u*12);
      pos.setXYZ(k,u,y,-front(y)+.004+Math.max(.002,bulge+grain)*Math.sqrt(rim));
      shade.push(.73+.25*rim-.29*dent-.05*seam);
    }
    cushion.computeVertexNormals();
    shape(cushion,0,0,0,0x8e202a,hide,'hide',[0,0,0],[2,1]);
    const colour=cushion.attributes.color;
    shade.forEach((s,k)=>colour.setXYZ(k,colour.getX(k)*s,colour.getY(k)*s,colour.getZ(k)*s));
    for(let row=0;row<3;row++)for(let col=0;col<cols;col++){
      const u=(col+(row%2===0?1:.5))*dx-half+.024,y=start+.119+row*dy;
      if(u>half-.046)continue;
      ball(u,y,front(y)-.009,.013,0x6b1722,'hide');
    }
    box(0,1.099,.225,width+.002,.064,.168,0x7f1e27,hide,.03,0,[2,.3],'hide');
    for(const s of [-1,1]){
      const X=s*(half+.001);
      rod([X,.24,.022],[X,1.084,.156],.008,welt);
      rod([X,1.084,.156],[X,1.114,.2],.008,welt);
      rod([X,1.114,.2],[X,1.114,.292],.008,welt);
      rod([X,.426,-.266],[X,.426,.065],.007,welt);
      rod([X,.24,.299],[X,1.1,.299],.007,welt);
    }
    if(variant===2||variant===5){
      for(let j=0;j<9;j++){
        const a=.024*j;
        box(-.47+a,.521,-.17+.014*Math.sin(j),.026,.002,.012+.009*Math.cos(j*3),0xb39472,hide,.001,.15);
      }
    }
  });
}
