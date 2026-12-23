import * as T from 'three';
import {art,vinyl,wood} from './surfaces.mjs';

let seed=1344;
export const draw=()=>((seed=Math.imul(seed,22695477)+1>>>0)/4294967296);
const choose=a=>a[Math.floor(draw()*a.length)];
const labels=art(1024,768,c=>{
  const names=['RYE','Emerald','AMARO','London','FOX','Port','STOUT','Old Hill','GIN','OAK','Malt','Royal'];
  for(let i=0;i<12;i++){
    c.save();c.translate(i%4*256,Math.floor(i/4)*256);
    const dark=i%3===0;
    c.fillStyle=['#27231e','#ecdfc1','#b98f5b','#622219','#ded3b7','#e8dcc5','#152d25','#eceacc','#aa5421','#262224','#e2b462','#d9d6bf'][i];c.fillRect(0,0,256,256);
    c.strokeStyle=dark?'#dcba70':'#713824';c.lineWidth=5;c.strokeRect(9,10,238,236);
    c.lineWidth=2;c.strokeRect(16,17,224,222);c.textAlign='center';
    c.fillStyle=dark?'#efdfb6':'#271f1c';c.font='bold 17px Georgia';c.fillText('•  SELECT  •',128,49);
    c.font='bold 79px Georgia';c.fillText(names[i],128,137,198);
    c.fillStyle=dark?'#c99651':'#952e1c';c.beginPath();c.arc(128,177,27,0,7);c.fill();
    c.fillStyle='#ffe7ae';c.font='bold 27px Georgia';c.fillText('★',128,185);
    c.fillStyle=c.strokeStyle;c.font='bold 14px Georgia';c.fillText('B O T T L E D   ·   75  CL',128,226);
    c.restore();
  }
});
export function makeStock({shape,cyl,box,rod,ball,glow,point,group,image,paper}){
  function stock(x,y,d,scale=1){
    const h=(.213+draw()*.16)*scale,r=.031+draw()*.02;
    const color=choose([0x333e26,0x441e0c,0x733514,0x516450,0x7e8583,0x3d4a40,0x281810,0x182d1c,0x955222,0x44656c]);
    const waist=.46+draw()*.23,neck=.3+draw()*.23;
    const profile=[[0,.003],[.86,.003],[1,.031],[1,waist],[.92,waist+.054],[neck,waist+.14],[neck,.955],[neck*1.25,.96],[neck*1.23,.982],[0,.99]];
    const body=new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(r*a,b*h)),12);
    shape(body,x,y,d,color,null,'glass');
    const lid=choose([0xc69553,0xd2cda5,0x312221,0x832118,0x132923]);
    cyl(x,y+h*.959,d,r*neck*1.29,r*neck*1.28,.023,lid,9,'glass');
    if(draw()<.6)cyl(x,y+h*.856,d,r*neck*1.1,r*neck*1.1,.013,0xc5a571,9);
    const index=Math.floor(draw()*12);
    const label=new T.CylinderGeometry(r+.001,r+.001,h*waist*(.52+draw()*.32),8,1,true,.1+draw()*.51,2.49);
    const uv=label.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setXY(j,(index%4+.015+.97*uv.getX(j))/4,(2-Math.floor(index/4)+.01+.98*uv.getY(j))/3);
    shape(label,x,y+h*waist*.54,d,0xf9eddb,labels);
  }
  function litSign(x,y,d,w,h,text,colour,oval){
    const artboard=art(768,oval?640:270,(c,w,h)=>{
      c.fillStyle=oval?'#211718':'#291514';c.fillRect(0,0,w,h);
      c.translate(w*.5,h*.5);c.rotate(-.09);c.textAlign='center';c.textBaseline='middle';
      for(const [line,blur,tint] of [[22,56,colour],[13,26,colour],[6,9,'#ffe5de']]){
        c.lineWidth=line;c.lineJoin='round';c.strokeStyle=tint;c.shadowColor=colour;c.shadowBlur=blur;
        if(oval){
          c.beginPath();c.arc(0,0,279,0,Math.PI*2);c.stroke();
          c.shadowColor='#792bff';c.beginPath();c.arc(0,0,244,.14,2.62);c.stroke();
        }
        c.font='bold '+(oval?216:162)+'px "Brush Script MT","Segoe Script",cursive';
        c.strokeText(text,0,oval?5:-8,oval?566:665);
        if(!oval){
          c.beginPath();c.moveTo(-191,92);c.quadraticCurveTo(4,49,195,93);c.stroke();
        }
      }
    });
    image(x,y,d,w,h,artboard,true);glow(x,y,d-.08,w*1.58,colour,.4);
    if(oval)glow(x+.13,y-.09,d-.089,.44,0x604aff,.95);
  }
  function detail(){
    group(-3.63,9.41,Math.PI/2,()=>{
      litSign(-2.44,1.93,-.055,.581,.501,'Beer','#ff5734',true);
      litSign(1.795,2.796,-.084,1.19,.42,'Whiskey','#fd2532',false);
      const silver=art(768,480,c=>{
        c.fillStyle='#494333';c.fillRect(0,0,768,480);
        c.fillStyle='#436854';c.fillRect(0,300,768,180);
        c.strokeStyle='#211c1b';c.lineWidth=7;c.strokeRect(14,15,740,446);
        c.lineWidth=3;c.strokeRect(26,27,716,422);
        c.fillStyle='#181912';c.textAlign='center';c.font='bold 157px Georgia';
        for(const [i,ch] of Array.from('PADDY’S').entries()){
          c.save();const a=(i-3)*.119;c.translate(384+Math.sin(a)*799,936-Math.cos(a)*712);c.rotate(a);c.fillText(ch,0,0,89);c.restore();
        }
        c.font='bold 54px Georgia';c.fillText('—   P U B   —',384,312);
        for(let k=0;k<4000;k++){
          c.fillStyle=k%2?'#fefff122':'#1715162a';c.fillRect(draw()*768,draw()*480,1+draw()*5,draw()*4);
        }
      });
      image(1.762,2.062,.154,1.49,.931,silver);
      for(const u of [-3.55,-3.05,-2.03,-.97,-.36,.59,.87,2.67,3.06,3.81]){
        const y=1.76+draw()*.83;
        paper(u,y,-.136,.118+draw()*.106,.133+draw()*.138,Math.floor(draw()*16),draw()-.5);
        rod([u,2.839,-.091],[u,y+.08,-.128],.003,0x968869);
      }
      for(const u of [-3.28,-1.88,-.91,.57,2.72,3.63]){
        ball(u,1.472,-.138,.032,0xffedbd,'glow');
        glow(u,1.472,-.151,.39,0xffae56,.46);
      }
    });
    // Small register with angled key bank, brass drawer pull and raised price window.
    box(-3.54,1.09,11.086,.49,.088,.509,0x28463b,wood,.014);
    box(-3.638,1.207,11.086,.283,.261,.466,0x6a9471,vinyl,.04);
    box(-3.676,1.378,11.086,.093,.097,.297,0x224734,vinyl,.015);
    box(-3.626,1.379,11.086,.008,.055,.233,0x84dba7,null,0,0,null,'glow');
    for(let row=0;row<4;row++){
      const x=-3.336-row*.046,y=1.142+row*.029;
      box(x,y,11.086,.058,.047,.455,0x496450,vinyl,.009);
      for(let j=-4;j<=4;j++){
        cyl(x,y+.035,11.086+j*.046,.015,.013,.022,j===-4?0xb44927:0xe0d3ac,8);
      }
    }
    rod([-3.268,1.092,11],[-3.268,1.092,11.168],.011,0xab9469);
    for(let i=0;i<10;i++){
      const z=10.41+i*.14;
      cyl(-3.781,1.608,z,.046,.033,.184,0x5b9881,14,'glass');
      cyl(-3.781,1.704,z,.047,.047,.006,0xcde7d5,14,'glass');
    }
    box(-3.815,1.482,11.04,.24,.012,1.38,0x87f9ce,null,0,0,null,'glow');
    point(-3.29,1.79,11.04);glow(-3.34,1.395,11.036,1.17,0x21ffa3,.43);
    for(const depth of [6.21,8.65,9.82,12.49])point(-3.347,1.81,depth);
    for(const z of [9.27,10.23]){
      box(-2.21,1.186,z,.147,.141,.163,0x211c19,vinyl,.011);
      for(let k=0;k<16;k++)rod([-2.21,1.228,z],[-2.21+draw()*.106-.053,1.34+draw()*.069,z+draw()*.132-.066],.0036,0x191515);
    }
  }
  return {stock,detail};
}
