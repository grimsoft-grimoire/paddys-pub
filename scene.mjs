import {entryCabinet,vanity,barGlass} from './entry.mjs';
import {pendant,ceiling} from './pendants.mjs';
import {banquette} from './banquette.mjs';
import {buildCounter} from './counter.mjs';
import {cushion} from './stools.mjs';
import {makeStock,draw} from './backbar.mjs';
import {hangFringe} from './fringe.mjs';
import {bake,finish} from './light.mjs';
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {wood,bricks,parquet,glass,vinyl,tile,halo,prints,lettering,art,pick,rand} from './surfaces.mjs';
import {bar,posts,booths,tops,pool,block,solids} from './layout.mjs';

export const scene=new T.Scene();
scene.background=new T.Color(0x1d1714);
const brown=0x604335, dark=0x452820, edge=0x301e18, oak=0xa8673d, green=0x51613c;
const gold=0xcd9c52, iron=0x2c2523, red=0xa0383c, pine=0x174733;
const plain=new T.MeshBasicMaterial();
const materials=new Map(), batches=new Map();
const lights=[];
let parent=scene;
function group(x,d,angle,fn){
  const before=parent;
  parent=new T.Group();before.add(parent);parent.position.set(x,0,-d);parent.rotation.y=angle;
  parent.updateMatrixWorld(true);fn();before.remove(parent);parent=before;
}
const pi=Math.PI;
function material(map,mode){
  const id=(map?.uuid||'solid')+mode;
  if(materials.has(id))return materials.get(id);
  const mat=plain.clone();mat.vertexColors=true;mat.map=map||null;
  mat.customProgramCacheKey=()=>mode;
  if(mode!=='glow')mat.onBeforeCompile=shader=>finish(shader,mode);
  materials.set(id,mat);return mat;
}
function shape(geometry,x,h,d,color,map=null,mode='lit',rot=[0,0,0],repeat=null){
  const mat=material(map,mode);
  const matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot));
  matrix.setPosition(x,h,-d);matrix.premultiply(parent.matrixWorld);
  const geo=geometry;
  if(!geo.index)geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i));
  geo.applyMatrix4(matrix);
  const c=new T.Color(color),count=geo.attributes.position.count;
  const colors=new Float32Array(count*3);
  const uv=geo.attributes.uv;
  for(let i=0;i<count;i++){
    c.toArray(colors,i*3);
    if(repeat)uv.setXY(i,uv.getX(i)*repeat[0],uv.getY(i)*repeat[1]);
  }
  geo.setAttribute('color',new T.BufferAttribute(colors,3));
  if(!batches.has(mat))batches.set(mat,[]);
  batches.get(mat).push(geo);
}
function box(x,y,d,w,h,l,color,map=wood,r=0,angle=0,repeat=null,mode='lit'){
  const geo=r?new RoundedBoxGeometry(w,h,l,1,r):new T.BoxGeometry(w,h,l,Math.ceil(w/.42),Math.ceil(h/.39),Math.ceil(l/.42));
  shape(geo,x,y,d,color,map,mode,[0,angle,0],repeat);
}
function cyl(x,y,d,rt,rb,h,color,n=16,mode='lit'){
  shape(new T.CylinderGeometry(rt,rb,h,n),x,y,d,color,null,mode);
}
function ball(x,y,d,r,color,mode='lit'){
  shape(new T.SphereGeometry(r,r<.02?5:9,r<.02?3:6),x,y,d,color,null,mode);
}
function rod(a,b,r,color,n=8,mode='lit'){
  const start=new T.Vector3(a[0],a[1],-a[2]),end=new T.Vector3(b[0],b[1],-b[2]);
  const mid=start.clone().lerp(end,.5);
  const geo=new T.CylinderGeometry(r,r,start.distanceTo(end),n);
  geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize()));
  shape(geo,mid.x,mid.y,-mid.z,color,null,mode);
}
function image(x,y,d,w,h,texture,glowing=false){
  shape(new T.PlaneGeometry(w,h),x,y,d,0xffffff,texture,glowing?'glow':'lit');
}
function point(x,y,d){
  lights.push(new T.Vector3(x,y,-d).applyMatrix4(parent.matrixWorld));
}
function glow(x,y,d,w,color,opacity=.35){
  const m=new T.SpriteMaterial({map:halo,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending});
  const sprite=new T.Sprite(m);sprite.position.set(x,y,-d).applyMatrix4(parent.matrixWorld);
  sprite.scale.set(w,w,1);scene.add(sprite);
}
const shadeMat=new T.MeshBasicMaterial({map:halo,color:0x150d09,transparent:true,opacity:.85,depthWrite:false});
function shadow(x,d,w,l){
  const mesh=new T.Mesh(new T.PlaneGeometry(w,l),shadeMat);
  mesh.rotation.x=-pi/2;mesh.position.set(x,.009,-d);mesh.updateMatrix();mesh.applyMatrix4(parent.matrixWorld);scene.add(mesh);
}
let printIndex=0;
function paper(x,y,d,w,h,index,rotation=0,shade=0xffffff){
  const plane=new T.PlaneGeometry(w,h);
  const uv=plane.attributes.uv;
  for(let i=0;i<uv.count;i++){
    const u=uv.getX(i),v=uv.getY(i);
    const crop=Math.min(1,w/h/1.5);
    uv.setXY(i,(index%4+.5+(u-.5)*.963*crop)/4,(3-Math.floor(index/4)+.023+.954*v)/4);
  }
  shape(plane,x,y,d,shade,prints,'lit',[0,0,rotation]);
}
function frame(x,h,d,w,l,index){
  box(x,h,d,w,l,.043,pick([dark,edge,brown,iron]),wood,.01);
  box(x,h,d-.026,w-.045,l-.045,.014,pick([0xd6bb8e,0x867053,0xc2b79e]),null);
  rand();
  const id=index??((printIndex++*7+3)%12);
  paper(x,h,d-.035,w-.065,l-.065,id,0,0xeadfcf);
  box(x,h-l/2+.012,d-.024,w,.015,.021,0x483325);
  box(x,h+l/2-.009,d-.024,w,.009,.017,0x907455);
}
function pictures(left,right,d,rows=2){
  for(let j=0;j<rows;j++){
    let x=left+rand()*.12;
    while(x<right-.22){
      const w=Math.min(.24+rand()*.3,right-x);
      frame(x+w/2,1.52+j*.546+rand()*.108,d,w,.26+rand()*.31);x+=w+.07+rand()*.11;
    }
  }
}
function sign(x,h,d,w,l,text,color,bg='#211b19',neon=true){
  box(x,h,d,w+.025,l+.025,.034,iron,null);
  image(x,h,d-.019,w,l,lettering(text,color,bg,neon,w/l),neon);
  if(neon)glow(x,h,d-.11,w*1.32,color,.32);
}
function stringLights(x,y,d,width){
  for(let i=0;i<width;i+=.124){
    const h=y-.035*Math.sin(i*6);
    ball(x+i,h,d,.013,0xfff2c4,'glow');
    if(i%.372<.11)glow(x+i,h,d-.027,.134,0xffbc74,.55);
  }
}
function panel(width,brick=false,lit=true){
  if(!brick)for(let i=-width/2+.31;i<width/2;i+=.31)box(i,2.32,-.004,.007,2.23,.012,0x735338,null);
  box(0,2.32,.074,width,2.38,.15,brick?0xffffff:0xab814d,brick?bricks:vinyl,0,0,[width/(brick?1.55:2.2),brick?3.05:2],brick?'masonry':'plaster');
  box(0,.59,.06,width,1.18,.14,green,vinyl,0,0,null,'paint');
  for(let xx=-width/2+.18;xx<width/2;xx+=.18)box(xx,.57,-.012,.007,1.08,.004,0x343b27,null);
  box(0,1.16,-.036,width,.07,.16,dark,wood,.012);
  box(0,.083,-.029,width,.16,.075,edge);
  if(lit)stringLights(-width/2+.04,1.22,-.113,width-.04);
}
function wall(x,d,w,angle=0,brick=false,decor=false,lit=false){
  group(x,d,angle,()=>{panel(w,brick,lit);if(decor)pictures(-w/2+.08,w/2-.08,-.03)});
  const side=Math.abs(Math.sin(angle))>.5;
  block(x,d,side?.12:w,side?w:.12,'wall');
}
function door(x,d,angle,width,open,label=''){
  group(x,d,angle,()=>{
    for(const s of [-1,1])box(s*(width/2+.045),1.135,0,.09,2.27,.21,dark);
    box(0,2.25,0,width+.18,.12,.21,dark);
    box(0,2.91,.026,width+.18,1.21,.13,x<0?0xffffff:0xb08760,x<0?bricks:vinyl);
    if(open && label==='RESTROOMS'){
      group(-width/2,0,1.14,()=>{
        box(.46,1.09,0,.92,2.17,.065,0x1c3023,vinyl);
        sign(.469,1.77,-.041,.358,.358*.23/.44,'ANIMAL|SHITHOUSE','#181612','#dbc8a4',false);
      });
    }
    if(!open)box(0,1.1,0,width,2.2,.07,pine,vinyl);
    if(label && label!=='RESTROOMS')sign(0,2.43,-.1,.73,.18,label,'#c3a279','#36231b',false);
    if(!open)ball(width*.39,.95,-.075,.035,gold);
  });
  if(!open)block(x,d,.13,width,'wall');
}
const L=pi/2,R=-pi/2;
box(0,-.07,9,9,.14,18,0xffffff,parquet,0,0,[2.5,5],'floor');
box(0,3.62,9,9,.22,18,0x282525,wood);
wall(-3.44,1.37,2.74,L,false,false);
wall(-3.81,2.72,.76,pi);
wall(-4.18,3.06,.68,L);
// Visible recess only. The FX footage doesn't establish where the passage leads.
door(-4.18,3.95,L,.92,true);
block(-4.18,3.95,.13,.92,'wall');
group(-4.18,3.95,L,()=>{
  box(0,.015,.41,1,.029,.89,0x666471,vinyl);
  for(const s of [-1,1])box(.491*s,1.09,.421,.062,2.18,.899,0x543c33);
  box(0,2.21,.41,1,.06,.86,edge);
  group(-.45,.446,pi/2,()=>{
    box(0,1.09,0,.82,2.18,.012,0x3a414f,vinyl);
    box(0,1.67,-.013,.784,.22,.023,0x202138,null);
    for(let i=0;i<3;i++){
      box(-.239+i*.235,1.62+.055*Math.cos(i*3),-.031,.202,.156,.011,i%2?0x475392:0x8188a2,null,0,0,null,'glow');
      paper(-.239+i*.235,1.62+.055*Math.cos(i*3),-.038,.176,.125,i+6,0,0xb9cdfb);
    }
    box(.119,1.247,-.038,.31,.113,.057,0x6d2531,null);
    box(0,.876,-.03,.819,.062,.065,0x858ca9,null);
    glow(0,1.611,-.133,.92,0x758fe6,.28);
  });
  box(0,1.1,.85,.98,2.24,.05,0x283036,vinyl);
  box(0,1.53,.817,.91,.15,.031,0x242c51,null);
  for(const h of [.4,.91,1.83,2.07])box(0,h,.79,.91,.035,.086,0x201916);
  for(let j=0;j<3;j++)paper(-.28+j*.267,1.451+.14*Math.cos(j*3),.763,.202,.23,4+j,-.052*j,0xabc9f4);
  box(.245,.665,.562,.29,1.33,.29,0x1d2435);
  box(.245,1.283,.408,.288,.1,.016,0x475484,null,0,0,null,'glow');
  box(-.31,1.639,.779,.202,.112,.015,0x8395bb,null,0,0,null,'glow');
  glow(0,1.344,.33,.934,0x789cee,.2);
  box(0,2.539,.001,.94,.309,.039,0x392821);
  paper(0,2.539,-.023,.83,.23,3,0,0x87694b);
});
wall(-4.18,9.43,9.86,L,true,false,true);
door(-4.18,14.94,L,1,true);
group(-4.18,14.94,L,()=>{frame(0,2.53,-.08,.54,.38);box(-.46,1.07,.46,.064,2.14,.92,pine,vinyl);});
block(-4.64,14.48,.92,.07,'wall');
wall(-4.18,16.71,2.58,L,true,false);
wall(0,18,8.36,0,true,false);
wall(4.18,16.32,3.36,R,true,true);
door(4.18,14.08,R,.96,false,'EXIT');
wall(4.18,12.28,2.46,R,false,false,true);
wall(4.35,11.05,.34,pi);
wall(4.5,7.9,6.3,R,false,true,true);
wall(3.29,4.75,2.42,pi,false,true,true);
wall(2.08,4.14,1.22,R,false,false,true);
group(2.08,4.14,R,()=>{
  frame(-.46,2.51,-.041,.241,.333,10);
  frame(-.057,2.528,-.04,.29,.35,2);
  frame(.368,2.448,-.04,.259,.321,5);
  frame(-.416,1.78,-.046,.284,.68,13);
  frame(.036,1.64,-.046,.309,.39,7);
  frame(.062,2.064,-.046,.36,.318,4);
  frame(.448,1.699,-.046,.227,.264,9);
  frame(.455,2.094,-.046,.213,.306,3);
});
door(2.08,2.96,R,.94,true,'RESTROOMS');
wall(2.08,2.08,.66,R);
door(2.08,1.17,R,.98,true);
wall(2.08,.295,.59,R);
wall(-2.74,0,1.4,pi,false,true);
block(-.66,-.04,5.55,.1,'wall');
group(0,0,pi,()=>{
  for(const x of [-1.42,0,1.42]){
    const w=x===0?1.02:1.14;
    box(x,1.72,.06,w,3.5,.13,x===0?pine:green,vinyl);
    box(x,1.64,-.03,w,1.28,.04,0xfffffa,glass,0,0,[3,4],'glow');
    if(x<0)box(x,1.323,-.052,w,.625,.002,0xffd988,glass,0,0,[3,2],'glow');
    box(x,2.71,-.03,w,.51,.05,0xfff7ed,glass,0,0,[3,2],'glow');
    for(const y of [.995,2.32,2.445,2.97])box(x,y,-.062,w+.08,.08,.1,dark);
    for(const s of [-1,1])box(x+s*(w/2+.07),1.76,-.02,.15,3.52,.14,dark);
    box(x,2.71,-.067,.035,.51,.035,edge);
    if(x===0){
      for(let i=1;i<=3;i++)box(x,1+i*.316,-.062,.99,.055,.05,pine);
      ball(.403,.903,-.12,.04,gold);
      sign(0,2.38,-.14,.47,.17,'EXIT','#ddffbd','#275633',false);
    }else{
      box(x,1.65,-.07,.035,1.27,.04,edge);
      box(x,1.66,-.066,w,.04,.05,edge);
      if(x<0){
        for(let j=0;j<640*Math.round(640*.31/.81);j++)rand();
        for(const s of [-1,1]){
          rod([x+.34*s,1.93,-.129],[x+.34*s,2.314,-.129],.006,0x2c2221);
          box(x,1.843+.163*s,-.129,.869,.017,.039,iron,null);
          box(x+s*.418,1.843,-.13,.017,.342,.038,iron,null);
        }
        image(x,1.843,-.137,.824,.317,barGlass,true);
        box(x-.248,1.699,-.155,.207,.084,.082,0x14141d,null);
      }else sign(x,1.82,-.13,.81,.31,'BEER','#56a3ff','#142042');
      glow(x,1.85,-.25,1.32,0x145dff,.29);
    }
  }
  for(const x of [-.72,.72])box(x,1.75,0,.31,3.5,.11,brown);
});
group(-3.44,1.37,L,()=>{
  pictures(-1.3,-.46,0);pictures(.46,1.29,0);
  sign(0,1.9,-.06,.81,.51,'COLD|BEER','#ff5368','#261f30');
  frame(0,1.46,-.04,.35,.25);
});
group(4.18,12.28,R,()=>{
  sign(-.24,2.4,-.09,.65,.24,'BEER','#ffe637');
  box(-.25,1.87,-.046,1.17,.72,.1,oak);
  const dart=art(256,256,c=>{
    for(let i=0;i<20;i++)for(const [r,col] of [[126,'#221c18'],[110,i%2?'#eecc91':'#231d18'],[101,i%2?'#345537':'#b03629'],[94,i%2?'#eecc91':'#231d18'],[64,i%2?'#345537':'#b03629'],[58,i%2?'#eecc91':'#231d18'],[9,'#972a24']]){
      c.fillStyle=col;c.beginPath();c.moveTo(128,128);c.arc(128,128,r,i*pi/10,(i+1)*pi/10);c.fill();
    }
  });image(-.25,1.87,-.102,.64,.64,dart);
});
group(3.3,4.75,pi,()=>sign(0,2.47,-.12,1.12,.24,'BEER ON TAP','#ff5844'));
const baseball=art(384,384,c=>{
  c.fillStyle='#281c1a';c.fillRect(0,0,384,384);
  c.lineWidth=7;c.beginPath();c.arc(192,192,180,0,2*pi);
  c.shadowColor='#938aff';c.shadowBlur=18;c.strokeStyle='#e3f3ff';c.stroke();c.stroke();
  c.translate(192,195);c.rotate(.17);c.textAlign='center';
  c.font='italic bold 76px Georgia';c.fillStyle='#ffea74';c.shadowColor='#ffb200';c.fillText('Baseball',0,-4,311);
  c.font='italic bold 41px Arial';c.fillStyle='#b8d9ff';c.shadowColor='#91b2ff';c.fillText('Live Tonight',0,80,270);
  c.strokeStyle='#ff4932';c.shadowColor='red';
  for(const row of [-100,25])for(let i=-4;i<=4;i++){
    c.beginPath();c.moveTo(i*20,row);c.lineTo(i*20+11,row+17);c.stroke();
  }
});
group(-4.18,16.64,L,()=>{image(.12,1.95,-.08,.71,.71,baseball,true);glow(.12,1.95,-.19,1.1,0xff9246,.22);frame(-.64,1.68,-.03,.47,.54);frame(.88,1.67,-.03,.44,.58)});
pictures(-4,-1.9,17.95);pictures(-.42,2.37,17.95);
sign(2.95,2.17,17.89,1,.32,'LIGHT','#6c9aff');
const guitar=art(450,320,c=>{
  c.fillStyle='#39191a';c.fillRect(0,0,450,320);c.shadowBlur=24;c.shadowColor='red';c.lineWidth=10;
  for(const color of ['#ff2424','#ffc0ad']){
    c.strokeStyle=color;c.beginPath();c.moveTo(199,173);c.lineTo(382,28);c.lineTo(407,46);c.lineTo(219,197);
    c.bezierCurveTo(247,239,208,207,189,257);c.bezierCurveTo(147,359,-21,218,82,165);c.bezierCurveTo(147,162,141,94,181,139);c.closePath();c.stroke();c.lineWidth=4;
  }
  c.strokeStyle='#99baff';for(let k=0;k<4;k++){c.beginPath();c.moveTo(110+k*17,193-k*12);c.lineTo(148+k*17,236-k*12);c.stroke()}
});
image(-1.14,1.97,17.9,1.18,.84,guitar,true);glow(-1.14,2,17.72,2,0xff1708,.44);


// The short walls at the entrance step out into the booth bay and back bar.
for(const [x,d,w,l] of [[3.63,2.36,3.1,4.72],[-5.95,15.01,3.55,3.75]]){
  const office=x<0;
  box(x,-.036,d,w,.08,l,0xffffff,office?parquet:tile,0,0,[w/(office?2:.55),l/(office?2:.55)]);
  box(x,3.12,d,w,.18,l,0x38312b);
  wall(x,d+l/2-(office?0:.142),w);wall(x,d-l/2,w,pi);
  wall(x+(office?-w/2:w/2),d,l,office?L:R);
  point(x,2.52,d);box(x,2.78,d,1,.06,.39,0xfff8db,null,0,0,null,'glow');
}
wall(3.63,2.08,3.1);
for(let j=0;j<5;j++)block(2.08+.17*j,3.43-.078*j,.18,.087,'wall');
vanity({group,box,cyl,ball,rod,shape,paper});
for(const d of [3.33]){
  const end=4.59;
  box(4.86,.425,d,.58,.85,1.74,0xb27f4e);block(4.86,d,.58,1.74);
  box(4.86,.89,d,.62,.085,1.74,0xebe7d8,null,.025);
  for(const dz of [-.44,.44]){
    cyl(4.8,.93,d+dz,.201,.18,.016,0x726555);
    rod([5,.94,d+dz],[5,1.09,d+dz],.019,0xc3c2af);
    box(5.1,1.49,d+dz,.07,.8,.73,0x858a82,null);
  }
  box(3.62,1,end-.42,.055,1.6,1.05,0x928b69,vinyl);
  block(3.62,end-.42,.055,1.05);
  cyl(4.06,.27,end-.46,.24,.17,.54,0xece6db);block(4.06,end-.46,.48,.48);
  box(4.06,.6,end-.18,.52,.53,.2,0xf3f0e4,null,.04);
}
box(-6.58,.77,15,1.04,.11,2.12,brown,wood,.025);block(-6.58,15,1.04,2.12);
for(const dz of [-.74,.74])box(-6.58,.38,15+dz,.9,.76,.47,dark);
box(-6.53,1.03,14.57,.44,.4,.48,0xd4c2a4,vinyl,.04);
box(-6.765,1.03,14.57,.018,.32,.4,0x3b3d34,null);
group(-7.68,15,L,()=>{
  box(0,1.6,0,1.38,.92,.07,oak);
  for(let i=0;i<18;i++)box(rand()*1.1-.55,1.34+rand()*.53,-.04-i*.002,.22,.28,.004,pick([0xd4c696,0xecdfcc,0xdab89b]),vinyl);
  pictures(-1.7,-.8,0);pictures(.8,1.7,0);
});
group(-5.9,16.86,0,()=>pictures(-1.5,1.5,0));
const lamp=(x,y,d,r)=>pendant({shape,rod,ball,cyl,glow,point},x,y,d,r);
ceiling({shape,box,rod,cyl});
hangFringe(scene,box,rand);
for(const d of posts){
  box(.69,1.7,d,.34,3.4,.34,brown);
  block(.69,d,.79,.74,'post');
  box(.69,1.07,d,.81,.079,.76,brown,wood,.016);
  box(.69,3.03,d,.44,.21,.44,dark);
  shadow(.69,d,1.12,1.12);
  for(let j=0;j<4;j++)group(.69,d,j*pi/2,()=>{
    // The old sparse cards consumed five draws apiece.
    for(let k=0;k<140;k++)rand();
    const face=(j+(d>10?2:0))%4;
    for(let k=0;k<6;k++)paper(0,1.227+.224*k,-.171,.338,.225,12+(k+face)%4,0,0xe4ded8);
    for(let k=0;k<16;k++){
      const a=.52*Math.sin(k*13.8+face),x=.117*Math.cos(7.7*k+face);
      const y=1.174+.084*k+.02*Math.cos(k*3);
      const w=.078+.038*(.5+.5*Math.cos(k+face)),h=w*(.63+.12*Math.sin(k));
      shape(new T.BoxGeometry(w,h,.002),x,y,-.174-k*.0004,[0x355661,0xe2c79f,0x651514,0xf2e6d2,0x151511][(face+k)%5],vinyl,'lit',[0,0,a]);
      paper(x,y,-.1753-k*.0004,w-.011,h-.009,(face+5*k)%12,a);
    }
  });
}
function stool(x,d,index,round=false){
  const a=rand()*.36-.18;
  group(x,d,a,()=>{
    const c=pick([0x42291c,0x523522,0x342117]);
    for(const i of [-1,1])for(const j of [-1,1]){
      rod([i*.163,.02,j*.163],[i*.112,.685,j*.112],.028,c);
      shadow(i*.163,j*.163,.237,.228);
      ball(i*.114,.625,j*.114,.038,c);
      cyl(i*.163,.025,j*.163,.033,.03,.04,iron,8);
    }
    for(const s of [-1,1]){
      box(0,.26,.143*s,.31,.033,.031,c);
      box(.143*s,.28,0,.03,.033,.31,c);
    }
    shape(new T.TorusGeometry(.209,.012,6,24),0,.315,0,0xab906d,null,'glass',[pi/2,0,0]);
    if(round){
      cyl(0,.723,0,.177,.16,.073,0x2f2521,36,'seat');
      cyl(0,.772,0,.167,.181,.027,0x332826,36,'seat');
      cyl(0,.753,0,.183,.183,.006,0x624739,36,'glass');
    }
    else{
      cushion(shape,index);
      box(0,.669,0,.37,.034,.34,edge,wood,.009);
    }
  });
  shadow(x,d,1.08,1.09);block(x,d,.348,.35,'seat');
}
function table(x,d,i){
  cyl(x,.026,d,.267,.295,.041,0x282320,32);
  cyl(x,.056,d,.13,.261,.038,iron,32);
  cyl(x,.543,d,.046,.054,.984,0x201d1b);
  cyl(x,.956,d,.168,.066,.074,iron,24);
  shape(new T.TorusGeometry(.271,.012,8,40),x,.204,d,0x8c8269,null,'glass',[pi/2,0,0]);
  for(let j=0;j<4;j++)rod([x,.218,d],[x+.267*Math.cos(j*pi/2),.205,d+.267*Math.sin(j*pi/2)],.01,iron);
  cyl(x,1.028,d,.467,.462,.031,0x9a6340,48);
  cyl(x,1.041,d,.473,.471,.013,0xd6a86e,48);
  const disc=new T.CircleGeometry(.471,64);
  shape(disc,x,1.048,d,0xf4bd79,wood,'lit',[-pi/2,0,i*.842],[1.3,2.9]);
  const ax=x+.045*Math.cos(i*1.84),ad=d+.104*Math.sin(i*1.84);
  cyl(ax,1.066,ad,.084,.061,.036,i===0?0x264b36:0xb55d29,28,'glass');
  cyl(ax,1.085,ad,.069,.066,.004,0x482619,24);
  shape(new T.TorusGeometry(.076,.007,6,24),ax,1.085,ad,0xe2b26c,null,'glass',[pi/2,0,0]);
  rod([ax-.049,1.09,ad-.041],[ax-.111,1.099,ad-.079],.0045,0xf9f2d6);
  for(let j=1;j<=5;j++)cyl(ax+.107+.022*Math.cos(j*11),1.05+j*.00035,ad+.037*Math.sin(j*11),.012,.012,.002,0xbda986,12,'glass');
  block(x,d,.856,.86,'table');shadow(x,d,1.82,1.82);
  const offsets=[[[.68,.16],[-.53,.526]],[[.655,.31],[-.45,-.537]],[[.65,-.17],[-.562,.426]],[[.54,.63],[-.435,-.566]]][i];
  for(const [j,[dx,dz]] of offsets.entries())stool(x+dx,d+dz,i===3?2:i+j);
}
tops.forEach(([x,d],i)=>table(x,d,i));
let benchIndex=0;
function booth(x,d,side){
  banquette({shape,box,group,rod,ball,shadow},x,d,side<0?pi:0,1.46,benchIndex++);
  block(x,d,1.46,.6,'seat');
}
for(const d of [6.82,8.86]){
  box(3.69,.637,d,1.474,1.01,.04,0x43291b);
  box(3.69,1.136,d,1.489,.04,.093,0x79543a,wood,.018);
  box(2.947,.285,d,.033,.324,.172,0x6c4b39,wood,.009);
}
box(3.6,2.94,7.9,1.86,.44,6.36,0x66402a);
box(3.59,2.641,7.9,1.923,.078,6.42,0x754d2a,wood,.018);
box(3.59,2.586,7.9,1.917,.041,6.416,0x47291b,wood,.01);
box(3.59,2.799,7.9,1.94,.047,6.435,0x503421,wood,.012);
box(3.55,2.75,7.83,2.08,.704,.374,0x74502d);
box(3.56,2.41,7.83,2.089,.048,.383,0x8b6537,wood,.012);
for(const d of [5.35,6.81,8.85,10.39]){
  box(3.116,2.558,d,.53,.026,.28,0x342519);
  for(let j=0;j<9;j++)box(3.116,2.541,d-.114+.028*j,.47,.009,.014,0x181513);
}

box(3.65,2.695,7.9,1.89,.081,6.42,dark);
for(const d of booths){
  booth(3.69,d-.706,-1);booth(3.69,d+.706,1);
  box(3.75,.794,d,1.32,.047,.689,0x9b643e,wood,.012,0,[1,2]);box(3.75,.786,d,1.327,.015,.697,0xbd966e,wood,.006);block(3.75,d,1.32,.69,'table');
  cyl(3.7,.359,d,.048,.081,.72,iron);
  cyl(3.59,.836,d,.083,.067,.04,0x934324,24,'glass');cyl(3.59,.857,d,.069,.063,.003,0x3a2118);
  const cx=3.74,cy=1.89;
  const bands=[[0,.217],[.039,.216],[.055,.21],[.119,.185],[.144,.146],[.159,.098],[.168,.048]];
  for(let i=0;i<bands.length;i++){
    const [h,r]=bands[i];
    shape(new T.TorusGeometry(r,.006,5,16),cx,cy+h,d,0x412b1f,null,'lit',[pi/2,0,0]);
    if(!i)continue;
    const [ph,pr]=bands[i-1];
    for(let j=0;j<16;j++){
      const a=j*pi/8;
      const color=i===2||i===4?0x8c3e18:[0xf5ac58,0xc9873c,0xffd89c,0xefba78][(j*7+i)%4];
      shape(new T.CylinderGeometry(r,pr,h-ph,1,1,true,a,pi/8),cx,cy+(h+ph)/2,d,color,null,'glow');
      if(!(j%2))rod([cx+pr*Math.sin(a),cy+ph,d-pr*Math.cos(a)],[cx+r*Math.sin(a),cy+h,d-r*Math.cos(a)],.004,0x442815,5);
    }
  }
  cyl(cx,cy+.002,d,.209,.206,.007,0xffdea7,24,'glow');
  cyl(cx,cy+.187,d,.024,.066,.048,0x6d4024);
  rod([cx,cy+.19,d],[cx,2.63,d],.006,iron);
  point(cx,cy-.13,d);glow(cx,cy+.024,d,.641,0xffb545,.28);
}
banquette({shape,box,group,rod,ball,shadow},-3.06,1.52,L,1.35,6);
block(-3.06,1.52,.67,1.35,'seat');
box(-2.39,.755,1.52,.77,.084,1.39,0xb47847,wood,.02);block(-2.39,1.52,.77,1.39,'table');
box(-1.73,.44,1.5,.33,.093,1.43,brown);block(-1.73,1.5,.34,1.43,'seat');
for(const d of [1,2])box(-1.73,.21,d,.26,.42,.14,brown);
cyl(-2.39,.39,1.52,.055,.079,.72,iron);lamp(-2.35,2.12,1.58);
function machine(x,d,angle,wide,blue){
  group(x,d,angle,()=>{
    box(0,.51,0,wide,1.02,.63,blue?0x291c16:0xa47a53,wood,.054);
    box(0,1.091,0,wide,.44,.58,iron,vinyl,.045);
    box(0,1.12,-.299,wide*.86,.27,.02,blue?0x63e2f5:0xe4ca9d,null,0,0,null,'glow');
    for(let j=0;j<6;j++)box(0,1.014+j*.043,-.314,wide*.85,.008,.012,0x655847,null);
    for(let j=0;j<9;j++)box(wide*(j-4)/10,1.12,-.32,.011,.28,.01,0x443c33,null);
    sign(0,.82,-.334,wide*.74,.11,blue?'STEREO SOUND':'SELECT','#ffd459','#39261c',false);
    box(0,.41,-.324,wide*.8,.53,.039,iron,vinyl);
    for(let j=-7;j<=7;j++)box(j*wide/20,.41,-.35,.009,.46,.014,gold);
    glow(0,1.11,-.41,.68,blue?0x49e9ff:0xffcb65,.39);
  });block(x,d,wide,.72,'fixture');shadow(x,d,1.56,1.24);
}
entryCabinet({group,box,cyl,rod,ball,shape,paper});
for(let j=0;j<640*Math.round(640*.11/(1.07*.74));j++)rand();
machine(3.73,12.47,R,.97,true);
for(let j=0;j<4;j++)box(-1.36,.123+j*.214,.204,.36,.046,.267,0xc6baa6,vinyl);
block(-1.36,.204,.36,.27);
stool(1.764,2.215,0,true);
const span=bar.end-bar.front,mid=(bar.front+bar.end)/2;
const bx=bar.rail-bar.width/2;
block(bx,mid,bar.width,span,'bar');block(-3.91,mid,.62,span,'bar');
buildCounter({group,box,shape,shadow,ball});
for(const side of [-1,1]){
  const d=mid+side*(span/2-.387);
  
  shape(new T.BoxGeometry(.061,.669,.753),-3.523,1.491,d,0xae8565,wood,'lit',[0,0,-.19]);
}
for(let i=0;i<11;i++){
  const d=bar.front+.76+i*.741;
  stool(bar.rail+.328+rand()*.12,d+rand()*.049,i);
}
stool(bx-.113,bar.front-.335,0,true);stool(bx-.164,bar.end+.348,2);
for(const d of [5.34,7.61,9.04,10.39,11.79,13.52])lamp(-2.008,2.034,d,.135);
for(const d of [6.18,8.39,11.02,12.52])lamp(.61,2.239,d,.168);
box(-3.905,.475,mid,.55,.95,span,dark);
box(-3.88,1.004,mid,.61,.081,span,brown,wood,.017);
const {stock:bottle,detail}=makeStock({shape,cyl,box,rod,ball,glow,point,group,image,paper});
for(let i=0;i<5;i++){
  const d=bar.front+(i+.5)*span/5;
  const w=span/5;
  box(-4.07,1.92,d,.14,1.87,w-.04,i===3?0x293129:0x161413);
  box(-3.919,1.952,d-w/2,.419,2.06,.113,brown);
  box(-3.937,2.949,d,.482,.122,w,brown,wood,.02);
  group(-3.695,d,L,()=>stringLights(-w/2,2.85,0,w));
  for(let j=0;j<4;j++){
    const y=1.047+j*.465;
    if(j>0 && (i!==3||j===1)){
      box(-3.886,y-.024,d,.369,.05,w-.066,0x674631);
      box(-3.696,y-.017,d,.022,.024,w-.078,0xa27d53);
    }
    if(i===3&&j>0)continue;
    for(let z=d-w*.43;z<d+w*.435;z+=.104+draw()*.03){
      if(i===3&&z>10.47&&z<11.53)continue;
      bottle(-3.93+draw()*.04,y,z,1.03);
      if(draw()>.24)bottle(-3.77+draw()*.026,y,z+.037,.67+draw()*.37);
    }
  }
  for(let j=0;j<3;j++){
    box(-3.616,.455,d+(j-1)*.598,.05,.729,.536,0x784430,wood,.02);
    ball(-3.56,.715,d+(j-1)*.598,.026,gold);
  }
}
group(-3.63,mid,L,()=>{
  sign(-3.22,2.35,-.04,.39,.29,'CASH|ONLY','#1f1512','#e2d3b4',false);
  sign(-1.26,2.41,-.056,.48,.281,'NO|MINORS','#251912','#d3c4a6',false);
});
detail();
for(let j=0;j<3;j++){
  const d=9.55+j*.21;
  cyl(-2.215,1.32,d,.068,.073,.418,0x603c29,22,'glass');cyl(-2.215,1.53,d,.079,.079,.026,0x795232,24,'glass');
  for(const h of [1.185,1.467,1.497])cyl(-2.215,h,d,.072,.072,.008,0x8c663a,24,'glass');
  ball(-2.381,1.604,d,.035,iron,'glass');
  rod([-2.22,1.42,d],[-2.37,1.42,d],.025,0x9c998d);
  rod([-2.35,1.41,d],[-2.39,1.61,d],.022,iron);
}
// Service mat, condiments, a folded towel and the green glass lamp by the register.
box(-2.192,1.12,9.776,.349,.007,1.26,0x271e1b,vinyl,.002);
for(let i=0;i<43;i++)box(-2.181,1.125,9.179+i*.028,.282,.003,.006,0x5e4a39,null);
for(const [d,h,col] of [[10.216,.146,0xeab62a],[10.321,.119,0x2d8039]]){
  cyl(-2.04,1.121+h/2,d,.037,.041,h,col,16,'glass');
  cyl(-2.04,1.137+h,d,.017,.037,.032,col,16);
  cyl(-2.04,1.171+h,d,.004,.012,.043,0xf1deac,12);
}
for(let i=0;i<3;i++)box(-2.33,1.127+i*.009,10.54,.18,.012,.288,0xc4b8a5,vinyl,.005,-.094+.03*i);
rod([-3.968,1.68,11.91],[-3.44,2.041,11.91],.013,0x857354,12);
shape(new T.SphereGeometry(.185,20,8,0,pi*2,0,pi/2).scale(.73,.751,1.26),-3.446,1.959,11.91,0x207944,null,'glass');
shape(new T.CylinderGeometry(.18,.181,.012,24).scale(.73,1,1.26),-3.446,1.956,11.91,0x8decaa,null,'glow');
glow(-3.38,1.922,11.9,.67,0x39ef8f,.28);
for(let i=0;i<18;i++){
  const d=bar.front+.38+rand()*(span-.8),x=-2.15+rand()*.214;
  if((d>9.083&&d<10.76)||i%4===1)continue;
  if(i%3===0){
    cyl(x,1.185,d,.041,.031,.136,0x797366,18,'glass');
    cyl(x,1.253,d,.042,.042,.004,0xd2ccb3,18,'glass');
    cyl(x,1.256,d,.038,.038,.003,0x4c3620);
  }
  else cyl(x,1.132,d,.076,.058,.032,0x9f522c,18,'glass');
}


const {x:px,d:pd,width:pw,length:pl}=pool;
block(px,pd,pw,pl,'pool');shadow(px,pd,3.9,2.44);
box(px,.606,pd,pw,.278,pl,0x71402e,wood,.046);
box(px,.752,pd,pw-.162,.041,pl-.154,0x12604e,vinyl);
for(const s of [-1,1]){
  box(px,.777,pd+s*(pl/2-.05),pw,.1,.102,0x69322a,wood,.021);
  box(px+s*(pw/2-.05),.777,pd,.101,.1,pl,0x69322a,wood,.021);
  for(const j of [-1,1])box(px+s*.84,.26,pd+j*.437,.224,.52,.222,edge,wood,.019);
  for(const j of [-1,0,1])cyl(px+j*(pw/2-.087),.829,pd+s*(pl/2-.08),.062,.061,.012,iron);
}
for(let j=0;j<8;j++)ball(px+rand()*1.73-.85,.805,pd+rand()*.99-.48,.032,pick([0xf2ecdd,0xe6af21,red,iron,0x25456d]));
rod([px-.68,.813,pd-.467],[px+.637,.813,pd+.264],.011,0xd8b57b);
for(const s of [-1,1])rod([px+s*.5,2.17,pd],[px+s*.5,3.49,pd],.012,gold);
box(px,2.07,pd,1.63,.249,.51,0x156144,vinyl,.03);
box(px,1.946,pd,1.72,.042,.59,gold);
box(px,1.919,pd,1.62,.015,.52,0xfff9d0,null,0,0,null,'glow');
for(let j=-2;j<=2;j++){
  shape(new T.BoxGeometry(.132,.132,.539),px+j*.308,2.076,pd,0xfff9cb,null,'glow',[0,0,pi/4]);
}
point(px,1.87,pd);glow(px,1.88,pd,1.68,0xffcb6b,.21);
box(3.493,.816,15.95,1,.292,1.435,brown);block(3.493,15.95,1,1.435,'table');
box(3.493,.976,15.95,.921,.035,1.36,green,vinyl);
for(let i=0;i<6;i++){
  const d=15.43+i*.205;rod([2.794,.996,d],[4.131,.996,d],.012,iron);
  for(let j=0;j<3;j++)box(3.233+j*.26,1.017,d,.047,.115,.039,i%2?red:0xd3bd91);
}
for(let j=0;j<5;j++)rod([-.51+j*.07,.11,17.69],[-.432+j*.061,1.58,17.88],.017,oak);
point(-2.74,2.1,15.8);point(1.65,1.84,2.21);
point(3.62,2.1,13.64);point(-.19,2.49,4.21);
function sconce(x,h,d){
  box(x,h,d,.115,.236,.066,0x7e5632,wood,.019);
  rod([x,h,d],[x,h,d-.182],.017,gold);
  cyl(x,h+.103,d-.188,.051,.104,.119,0x847969,24);
  cyl(x,h+.033,d-.188,.15,.15,.009,0xe5d4b4,24,'glow');
  cyl(x,h+.022,d-.188,.149,.147,.007,gold);
  ball(x,h+.013,d-.188,.037,0xffedbf,'glow');
  glow(x,h+.062,d-.22,.64,0xffc475,.18);
}
group(2.08,2.08,R,()=>{
  sign(0,2.415,-.099,.69,.235,'RESTROOMS','#644f3d','#2c1c19',false);
  sign(-.975,2.415,-.084,.55,.124,'Ladies','#c7b598','#35271e',false);
  sconce(.035,2.024,-.047);
  rod([.035,2.024,-.05],[.035,2.024,-.145],.08,0x8b632e,24);
  rod([.035,2.024,-.146],[.035,2.024,-.16],.059,0xaf9351,24);
  rod([.035,1.905,-.23],[.035,2.069,-.23],.009,gold);
  ball(.035,1.905,-.23,.017,gold);
  frame(0,1.718,-.046,.399,.302,0);frame(0,1.379,-.046,.45,.237,1);
  for(const a of [0,2.094,4.189]){
    shape(new T.CylinderGeometry(.034,.034,.009,16),-.176+.035*Math.sin(a),2.016+.035*Math.cos(a),-.038,0x1c5833,vinyl,'lit',[pi/2,0,0]);
  }
  rod([-.176,2.016,-.038],[-.196,1.931,-.038],.005,0x1c5833);
  box(.057,.232,-.026,.089,.125,.019,0x1b1914,null);
  frame(.91,2.55,-.04,.99,.27,0);frame(1.613,1.9,-.045,.28,.407,9);frame(1.61,1.452,-.047,.27,.352,1);
});
group(0,0,pi,()=>sconce(.73,2.067,-.1));
group(4.49,7.9,R,()=>{sconce(-1.5,1.97,-.1);sconce(1.47,1.97,-.1)});
// Previously placed a second pair of pictures over the framed end wall.
for(let i=0;i<6;i++)rand();
for(const d of posts){
  for(const s of [-1,1]){
    rod([.69,2.29,d],[.69+.396*s,2.32,d],.02,gold);
    cyl(.69+.397*s,2.19,d,.077,.117,.2,0xffedc8,16,'glow');
    glow(.69+.397*s,2.18,d,.512,0xffc874,.28);
  }
}
for(let i=0;i<40;i++){
  const d=bar.front+.16+rand()*(span-.35);
  if(d<10.32||d>11.74)bottle(-3.98,3.018,d);
}
group(-3.61,mid,L,()=>{
  for(const i of [-3.35,-1.78,-.62,.66,1.05,3.15]){
    const h=2.52+rand()*.21;
    frame(i,h,-.087,.28,.28);
  }
});
for(let j=0;j<50;j++){
  const d=bar.front+.54+rand()*(span-1.08);
  if(d>10.18&&d<11.55)continue;
  bottle(-3.633+rand()*.013,1.055,d);
}
for(let j=0;j<9;j++){
  const d=bar.front+.35+rand()*(span-.6);
  for(let i=0;i<4;i++)cyl(-3.71,1.071+i*.04,d,.048,.033,.05,0x9d9984);
}
for(let j=0;j<6;j++){
  const x=-2.132+rand()*.29,d=bar.front+.36+rand()*(span-.87);
  for(let k=0;k<7;k++)cyl(x+rand()*.147,1.126,d+rand()*.11,.012,.014,.008,0xc8a662,8);
}
for(const d of [5.407,13.413]){
  for(const z of [-.381,0,.381])rod([-3.54,1.166,d+z],[-3.409,1.819,d+z],.02,dark);
}
for(let i=0;i<3;i++){
  const d=9.55+i*.21;
  cyl(-2.215,1.166,d,.078,.084,.028,gold);
  cyl(-2.215,1.51,d,.069,.069,.029,0x4b2a16);
}
for(const [mat,geometries] of batches){
  const geometry=mergeGeometries(geometries);
  if(mat.customProgramCacheKey()!=='glow')bake(geometry,lights);
  const mesh=new T.Mesh(geometry,mat);
  scene.add(mesh);geometries.length=0;
}
