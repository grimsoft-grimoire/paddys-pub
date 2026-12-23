import {varnish} from './varnish.mjs';
import {makeFinish} from './finish.mjs';
import {loadMaterials} from './surfaces.mjs';
import {reference} from './reference.mjs';
import * as T from 'three';
import {scene} from './scene.mjs';
import {views,move} from './layout.mjs';
const $=id=>document.getElementById(id);
const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});

const prepReflections=varnish(scene);
const renderView=makeFinish(renderer);
const canvas=renderer.domElement;
$('model').appendChild(canvas);
const camera=new T.PerspectiveCamera(65,1,.027,52);
const rad=Math.PI/180;
let x,d,heading,pitch,drag,previous,dirty=true,current=0;
const down=new Set();
let movingResolution=false, lastMotion=0, slow=false;
function motion(){
  lastMotion=performance.now();
  dirty=true;
}
function resize(){
  const w=$('model').clientWidth,h=$('model').clientHeight;
  const limit=movingResolution?780:1920;
  renderer.setPixelRatio(Math.min(devicePixelRatio,limit/w,limit*.7/h));
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();dirty=true;
}
new ResizeObserver(resize).observe($('model'));
function pose(i){
  current=i;
  const [name,cx,cd,yaw,tilt,fov]=views[i];x=cx;d=cd;heading=yaw*rad;pitch=-tilt*rad;
  camera.fov=fov;camera.updateProjectionMatrix();dirty=true;
  $('places').value=i;reference(current);
}
views.forEach(([name],i)=>$('places').add(new Option((i+1)+'   '+name,i)));
$('places').onchange=e=>{pose(+e.target.value);e.target.blur()};
$('reset').onclick=()=>pose(current);
$('compare').onclick=()=>{
  const on=document.body.classList.toggle('compare');$('compare').textContent=on?'Walkthrough':'Compare with FX';
  
  reference(current);resize();
};
$('help').onclick=()=>$('tips').hidden=!$('tips').hidden;
window.addEventListener('keydown',e=>{
  if(e.target.tagName==='SELECT'||e.ctrlKey||e.altKey||e.metaKey)return;
  if(/^Digit[1-9]$/.test(e.code))pose(Number(e.key)-1);
  if(e.code==='KeyR')pose(current);
  if(e.code==='KeyH')document.body.classList.toggle('clean');
  if(e.code==='Escape')document.body.classList.remove('clean');
  if(e.code.startsWith('Arrow'))e.preventDefault();
  if(!e.repeat && /^(Key[WASD]|Arrow(Up|Down|Left|Right)|ShiftLeft)$/.test(e.code)){
    advance(performance.now());
    down.add(e.code);
  }
});
window.addEventListener('keyup',e=>{advance(performance.now());down.delete(e.code)});
window.addEventListener('blur',()=>{down.clear();drag=null});
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];canvas.focus()};
canvas.tabIndex=0;
canvas.onpointermove=e=>{
  if(!drag)return;
  heading+=(e.clientX-drag[0])*.0032;pitch-=(e.clientY-drag[1])*.0032;
  drag=[e.clientX,e.clientY];motion();
};
canvas.onlostpointercapture=()=>drag=null;
canvas.onwheel=e=>{
  e.preventDefault();camera.fov=T.MathUtils.clamp(camera.fov+e.deltaY*.025,38,87);camera.updateProjectionMatrix();dirty=true;
};
const held=k=>Number(down.has(k));
function advance(now){

  const step=Math.min((now-(previous||now))*.001,4);
  previous=now;
  if(down.size){
    heading+=(held('ArrowRight')-held('ArrowLeft'))*step*1.6;
    pitch+=(held('ArrowUp')-held('ArrowDown'))*step;
    const f=held('KeyW')-held('KeyS'),s=held('KeyD')-held('KeyA');
    const travel=step*(down.has('ShiftLeft')?3.3:1.83)/Math.max(1,Math.hypot(f,s));
    const co=Math.cos(heading),si=Math.sin(heading);
    [x,d]=move(x,d,travel*(f*si+s*co),travel*(f*co-s*si));motion();
  }
}
function tick(){
  requestAnimationFrame(tick);
  const now=performance.now();
  if(down.size&&now-previous>60)slow=true;
  advance(now);
  const reduced=slow&&now-lastMotion<225;
  if(reduced!==movingResolution){
    movingResolution=reduced;
    resize();
  }
  if(!dirty)return;
  pitch=T.MathUtils.clamp(pitch,-1.44,1.44);
  camera.position.set(x,1.61,-d);camera.rotation.set(pitch,-heading,0,'YXZ');
  prepReflections(camera,movingResolution);
  renderView(scene,camera,movingResolution);dirty=false;
  $('stats').textContent='X '+x.toFixed(2)+' m   ·   Depth '+d.toFixed(2)+' m   ·   Heading '+((Math.round(heading/rad)%360+360)%360)+'°   ·   FOV '+Math.round(camera.fov)+'°';
}
loadMaterials(()=>{dirty=true});pose(0);resize();requestAnimationFrame(tick);
