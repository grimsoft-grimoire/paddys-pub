// Metres, street door at (0,0). Positive depth runs toward the pool table.
export const bar = {front:5.02, end:13.8, rail:-1.67, width:.78, back:-3.62};
export const posts = [5.25, 13.88];
export const booths = [5.8, 7.84, 9.88];
export const tops = [[.94,12.46],[.65,8.27],[.94,10.99],[-3.18,16.86]];
export const pool = {x:1.02, d:15.78, width:2.48, length:1.4};
export const views = [
  ['Entrance',0,.76,16,1.6,67.67],
  ['Along the rail',-1.07,3.6,1,4,66],
  ['Back bar',.67,9.82,-96,0,67.67],
  ['Behind the taps',-3,9.64,92,4,68],
  ['Pool table',-.57,16.04,196,0,67.67],
  ['Front wall',.67,9.82,164,0,67.67],
  ['Booths',.67,9.82,121,0,67.67],
  ['Office',-.57,16.04,-93,0,67.67],
  ['Restrooms',0,.76,92,1.65,67.67]
];

export const solids=[];
export function block(x,d,w,l,kind='wood'){
  solids.push({x,d,w,l,kind});
}
export function move(x,d,dx,dd){
  const radius=.215;
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dd)/.075));
  for(let i=0;i<steps;i++){
    x+=dx/steps; d+=dd/steps;
    for(const b of solids){
      const vx=x-Math.max(b.x-b.w/2, Math.min(x,b.x+b.w/2));
      const vd=d-Math.max(b.d-b.l/2, Math.min(d,b.d+b.l/2));
      if(Math.abs(vx)>=radius||Math.abs(vd)>=radius)continue;
      const dist=Math.hypot(vx,vd);
      if(dist>0 && dist<radius){
        x+=vx*(radius/dist-1);d+=vd*(radius/dist-1);
      }
    }
  }
  return [x,d];
}
