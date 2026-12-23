import * as T from 'three';
import {bar,block} from './layout.mjs';
import {art,wood} from './surfaces.mjs';

// Local x follows the public edge, with the service side behind the panels.
// Keep the inlaid bands continuous around the two clipped corners.
export function buildCounter({group,box,shape,shadow,ball}){
  const {front,end,rail,width}=bar, span=end-front,mid=(end+front)/2;
  const back=rail-width, tip=back-.421;

  let seed=17;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const oak=art(1024,512,(c,w,h)=>{
    c.fillStyle='#845340';c.fillRect(0,0,w,h);
    for(let i=0;i<1750;i++){
      const y=rnd()*h,b=rnd()*21;
      c.beginPath();c.moveTo(0,y);c.bezierCurveTo(350,y+b,693,y-b,w,y);
      c.lineWidth=.3+rnd()*2.6;c.strokeStyle=rnd()<.6?'#240b031a':'#ffda9921';c.stroke();
    }
    for(let i=0;i<18;i++){
      const y=h*rnd(),x=w*rnd();
      c.strokeStyle='#f1d4af33';c.lineWidth=1.7;c.beginPath();c.arc(x,y,27+rnd()*15,rnd()*5,rnd()*6);c.stroke();
    }
    for(let i=0;i<1800;i++){
      const y=h*rnd(),x=w*rnd();
      c.fillStyle=rnd()<.65?'#f1d4af4a':'#2a0b0066';c.fillRect(x,y,rnd()**5*24+.6,rnd()*1.8);
    }
  });
  // Three top slabs share a world-space grain direction and meet at mitres.
  const cut=.187,len=.693;
  function topStrip(d0,d1,r0,r1,left){
    const g=new T.PlaneGeometry(1,1,6,Math.ceil(Math.abs(d1-d0)/.23));
    const {position:p,uv}=g.attributes;
    for(let i=0;i<p.count;i++){
      const t=uv.getY(i),x=left+uv.getX(i)*(r0+(r1-r0)*t-left),d=d0+(d1-d0)*t;
      p.setXYZ(i,x,1.115,-d);uv.setXY(i,d/1.44,x/.78);
    }
    g.computeVertexNormals();
    shape(g,0,0,0,0xe3c6b2,oak,'polish');
  }
  topStrip(front+len,end-len,rail,rail,back);
  const run=(x1,d1,x2,d2,n)=>{
    const len=Math.hypot(x2-x1,d2-d1);
    group((x1+x2)/2,(d1+d2)/2,Math.atan2(d2-d1,x2-x1),()=>{
      const band=(h,z,thick,depth,color,r=0,mode='lit',overlap=.002)=>
        box(0,h,z,len+overlap,thick,depth,color,wood,r,0,[Math.max(1,len/1.2),1],mode);
      band(.533,.118,.964,.083,0x3f281f);
      band(.086,-.009,.169,.214,0x342e29,.01,'lit',.084);
      band(.171,-.016,.023,.218,0x685e51,.006,'lit',.093);
      band(.188,-.003,.016,.181,0x544638,.004,'lit',.077);
      band(.215,.021,.038,.129,0x674030,.008);
      band(.256,.027,.05,.101,0x362019,.009);
      band(.276,.024,.012,.106,0x845738,.004);
      band(.91,.035,.083,.086,0x492b1c);
      band(.957,.012,.033,.113,0x5a3427,.01);
      band(.993,.021,.054,.156,0x341f19,.012);
      band(1.053,.003,.094,.119,0x59382b,.027,'polish',.038);
      band(1.088,.004,.071,.096,0x956d53,.031,'polish',.033);
      if(n===1)band(1.118,.031,.003,.021,0xe5cfad,0,'polish',.022);
      band(1.116,.081,.003,.009,0xceb08a,0,'polish',.065);
      band(1.116,.098,.003,.004,0xa87851,0,'polish',.079);
      if(n===0){
        band(.588,.023,.624,.111,0x75432d,.011);
        for(let i=-2;i<=2;i++)box(.036*i,.589,-.033,.018,.546,.015,0x996948,wood,.007);
        for(let i=0;i<70;i++){
          const u=(rnd()-.5)*len,h=1.077+rnd()*.033;
          box(u,h,-.046,.005+rnd()*.021,.002+rnd()*.007,.005,0xc9b8a1);
        }
        return;
      }
      const w=len/n;
      for(let i=0;i<n;i++){
        const x=(i+.5)*w-len/2;
        box(x,.58,.055,w-.083,.574,.042,0x44281c);
        box(x,.58,.044,w-.128,.521,.036,0x865438,wood,.015);
        box(x,.58,.028,w-.147,.496,.032,0x6a422f,wood,.014);
        for(const s of [-1,1]){
          box(x+s*(w/2-.02),.578,.024,.037,.6,.085,0x754b33,wood,.006);
          box(x,.58+s*.272,.019,w-.087,.015,.023,0x855238,wood,.005);
        }
      }
    });
  };
  run(rail,front+cut,rail,end-cut,12);
  box((rail+back)/2,.516,mid,width-.17,1.03,span-.22,0x492c23);
  box((rail+back)/2,1.058,mid,width,.112,span-.38,0x482d23);
  box(back+.009,1.089,mid,.026,.058,span-.09,0x65402c,wood,.008);
  for(let i=0;i<12;i++)shadow(rail-.39,front+span*(i+.5)/12,1.79,2);
  for(const s of [-1,1]){
    const d=s<0?front:end;
    const toward=(a,b)=>s<0?run(...a,...b,1):run(...b,...a,1);
    topStrip(d+(s>0?-cut:0),d+(s>0?0:cut),s>0?rail:rail-cut,s>0?rail-cut:rail,tip);
    topStrip(Math.min(d-s*cut,d-s*len),Math.max(d-s*cut,d-s*len),rail,rail,tip);
    toward([tip,d],[rail-cut,d]);
    if(s<0)run(rail-cut,d,rail,d+cut,0);else run(rail,d-cut,rail-cut,d,0);
    box((tip+rail-cut)/2,.526,d-s*.353,rail-cut-tip,1.052,.564,0x553422);
    box((tip+rail-cut)/2,1.062,d-s*len/2,rail-cut-tip,.104,len,0x633a2b);
    box(tip+.033,.54,d-s*len/2,.066,1.08,len-.028,0x482a1f,wood,.015);
    box(tip+.018,1.066,d-s*len/2,.055,.098,len,0x795038,wood,.014);
    for(const v of [.128,.567]){
      box(tip+.071,1.118,d-s*v,.109,.006,.06,0xba925b,null,.003,0,null,'glass');
      for(const u of [.041,.101])ball(tip+u,1.121,d-s*v,.005,0x473325);
    }
    for(const u of [.04,.214,.4]){
      shadow(back-u,d-s*.3,.929,1.49);
    }
    block((tip+back)/2,d-s*len/2,back-tip,len,'bar');
    // Thick, stepped kickboard around the gate end.
    box(tip+.027,.112,d-s*len/2,.113,.22,len,0x201713);
  }
}
