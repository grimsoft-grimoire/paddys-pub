import * as T from 'three';
const pi=Math.PI;
export function pendant({shape,rod,ball,cyl,glow,point},x,y,d,r=.141){
  const cap=y+r*.84,metal=0x38332a;
  cyl(x,3.448,d,.061,.036,.088,metal);
  rod([x,cap,d],[x,3.48,d],.0047,metal);
  const link=new T.TorusGeometry(.009,.0021,4,7).scale(1,1.64,1);
  for(let i=0;i*.027<3.395-cap;i++){
    shape(link.clone(),x,cap+.047+i*.027,d,0x796754,null,'lit',[0,i%2*pi/2+.29,0]);
  }
  cyl(x,cap+.012,d,.018,.042,.044,metal);
  ball(x,cap+.033,d,.014,0x94724c);
  const n=8;
  const rim=(k,R,H)=>[x+Math.sin((k+.5)*2*pi/n)*R,y+H,d-Math.cos((k+.5)*2*pi/n)*R];
  for(let k=0;k<n;k++){
    shape(new T.CylinderGeometry(.029,r,r*.8,1,1,true,(k+.5)*2*pi/n,2*pi/n),x,y+r*.4,d,[0x317945,0x4f9955,0x468650,0x34794a][k%4],null,'glow');
    rod(rim(k,r,0),rim(k,.029,r*.8),.006,0xcac4a2,6,'glow');
    rod(rim(k,r,0),rim(k+1,r,0),.007,0xf6edc8,6,'glow');
    rod(rim(k,r,-.013),rim(k+1,r,-.013),.004,metal);
  }
  shape(new T.CylinderGeometry(r,r*.955,.017,n,1,false,pi/n),x,y-.009,d,0xf4e7b3,null,'glow');
  glow(x,y-.014,d,.436,0xf8e8b3,.27);
  point(x,y-.11,d);
}
export function ceiling({shape,box,rod,cyl}){
  for(const x of [-2.72,-2.63,-.54,-.43,1.43]){
    rod([x,3.392,2.88],[x,3.392,17.85],.023,0x24262a,9);
    for(const d of [4.16,6.29,8.62,10.92,12.82,15.25])cyl(x,3.455,d,.009,.009,.127,0x55514c,6);
  }
  for(const d of [4.67,7.06,9.31,11.72,14.21,16.09]){
    rod([-3.7,3.298,d],[2.65,3.298,d],.027,0x373c42);
    for(const x of [-2.94,-.272,1.856]){
      const s=x<-.5?1:-1;
      box(x,3.242,d,.143,.082,.142,0x21232b,null);
      for(const side of [-1,1])box(x,3.136,d+.098*side,.019,.212,.018,0x626060,null);
      const pt=[x+.153*s,2.949,d];
      rod([x-.041*s,3.166,d],pt,.093,0x1b1d20,12);
      rod([x+.116*s,2.986,d],pt,.11,0x414040,14);
      rod(pt,[pt[0]+s*.015,2.932,d],.082,0x8e8a79,12);
      for(const side of [-1,1])shape(new T.BoxGeometry(.173,.124,.01),pt[0],2.918,d+.122*side,0x171819,null,'lit',[side*.34,0,s*.73]);
    }
    const cable=new T.QuadraticBezierCurve3(new T.Vector3(-2.94,3.39,-d),new T.Vector3(-2.21,2.915,-d-.2),new T.Vector3(-1.11,3.375,-d-.08));
    shape(new T.TubeGeometry(cable,14,.009,5),0,0,0,0x141316);
  }
}
