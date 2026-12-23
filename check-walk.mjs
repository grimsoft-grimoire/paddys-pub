// Stub canvas calls to test the actual colliders, scene setup and walking routes in Node.
const noop=()=>{};
const ctx=new Proxy({getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop})},{get(t,p){return t[p]??noop}});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const {scene}=await import('./scene.mjs');
const {move,solids,views}=await import('./layout.mjs');

const blocked=(x,d)=>solids.some(b=>Math.hypot(Math.max(0,Math.abs(x-b.x)-b.w/2),Math.max(0,Math.abs(d-b.d)-b.l/2))<.218);
const queue=[[0,8]],parents=new Map([[8,null]]);
for(const [x,d] of queue)for(const [dx,dd] of [[1,0],[-1,0],[0,1],[0,-1]]){
  let a=x+dx,b=d+dd,id=a*1000+b;
  if(parents.has(id)||blocked(a/10,b/10))continue;
  if(a< -78||a>52||b<0||b>180)throw Error('Boundary leak '+a+' '+b);
  parents.set(id,[x,d]);queue.push([a,b]);
}
for(const [name,x,d] of [...views,['office interior',-5.3,15],['first WC',2.8,1.18],['vanity',4.1,1.04],['second WC',3.2,2.72],['booth aisle',2.5,6.5],['far pool',1.2,17.2]]){
  let a=Math.round(x*10),b=Math.round(d*10);
  let route=[];
  while(a!==0||b!==8){
    route.unshift([a/10,b/10]);
    if(!parents.has(a*1000+b))throw Error('Unreachable: '+name);
    [a,b]=parents.get(a*1000+b);
  }
  let pos=[0,.8];
  for(const [tx,td] of [...route,...route.reverse(),[0,.8]]){
    pos=move(...pos,tx-pos[0],td-pos[1]);
    if(Math.hypot(tx-pos[0],td-pos[1])>.01)throw Error(name+' blocked at '+pos);
  }
  console.log(name,route.length/10,'m outward, return passed');
}
for(const [start,sign] of [[4.4,1],[14.42,-1]]){
  const [x,d]=move(-3.147,start,0,sign*1.66);
  if(Math.abs(x+3.147)>.01||Math.abs(d-start-sign*1.66)>.01)throw Error('Counter gate blocked');
  console.log('Service gate passed from depth',start);
}
for (const child of scene.children) {
  const coords=child.geometry?.attributes?.position?.array;
  if(coords&&!coords.every(Number.isFinite))throw Error('Invalid vertex position');
}
