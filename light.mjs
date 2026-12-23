// Static diffuse lighting is evaluated once. The camera-dependent glints stay live.
export function bake(geometry,lights){
  const {position,normal,color}=geometry.attributes;
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
    const nx=normal.getX(i),ny=normal.getY(i),nz=normal.getZ(i);
    let light=0;
    for(const p of lights){
      const dx=p.x-x,dy=p.y-y,dz=p.z-z;
      const r=dx*dx+dy*dy+dz*dz;
      if(r>12)continue;
      const facing=Math.max(0,(nx*dx+ny*dy+nz*dz)/Math.sqrt(.0001+r));
      light+=(.32+facing)*(1/(.52+r)-.08);
    }
    const daylight=.92/(1+.18*(x*x+(1.94-y)**2+z*z));
    const ambient=(1.02+.27*ny)*(x>2.5&&z<-4.8&&z>-11?.72:1);
    const beam=y>2.35?Math.max(.36,1-(y-2.35)*.61):1;
    const floor=y<.014;
    const aisle=floor?Math.exp(-((x+.16)**2)*.73):0;
    let falloff=beam;
    if(floor)falloff*=.51+.49*Math.min(1,Math.max(0,4.19-Math.abs(x))*1.48);
    else falloff*=Math.min(1,.5+y);
    if(x>2.65&&z<-4.69&&z>-11.1){
      falloff*=y>1.26?.36:.63;
      if(y<.08)falloff*=.54;
    }
    if(x<-3.55&&y>1.08&&z<-5&&z>-13.79){
      const shelf=(y-1.047)% .465;
      falloff*=.33*(.62+.49*Math.exp(-shelf*5))*(.88+.24*Math.cos(z*4.98));
    }
    if(y>2.23&&Math.abs(x)>1.8)falloff*=Math.max(.45,1-(y-2.23)*.85);
    if(y>1.04&&y<1.62&&x< -1.59&&x> -2.49&&z< -5&&z> -13.8)falloff*=.64;
    if(y<1.22&&Math.abs(x)<1.55)falloff*=1.16;
    if(y>1.37&&x>2.61&&z<-4.7&&z>-11.2)falloff*=.74;
    if(y>1.05&&z<-14&&x< -3.9)falloff*=.67;
    if(x< -1.58&&x> -2.48&&z< -5.01&&z> -13.81&&y<1.015)falloff*=.63-.29*Math.max(0,y-.58);
    const r=ambient*.32+light*1.11+daylight*1.15+aisle*.52;
    const g=ambient*.317+light*.94+daylight*1.08+aisle*.41;
    const b=ambient*.316+light*.796+daylight+aisle*.28;
    color.setXYZ(i,color.getX(i)*r*falloff,color.getY(i)*g*falloff,color.getZ(i)*b*falloff);
  }
}
export function finish(shader,mode){
  shader.vertexShader='varying vec3 wp, wn;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\nwp=position;wn=normal;');
  const wall=["masonry","paint","plaster"].includes(mode);
  shader.fragmentShader=(wall?noise:"")+'varying vec3 wp, wn;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 n=normalize(wn);
    vec3 eye=normalize(cameraPosition-wp);
    float band=abs(fract((wp.z+1.16)*.5)-.5);
    vec3 l=vec3(-1.8-wp.x,2.16-wp.y,band*2.-.5);
    float h=max(0.,dot(n,normalize(eye+normalize(l))));
    float sheen=pow(h,34.)/(1.+dot(l,l));
    outgoingLight+=vec3(.51,.39,.28)*sheen;
    ${wall?patina(mode):mode==='hide'?leatherFinish:mode==='floor'?floorFinish:mode==='seat'?seatFinish:mode==='glass'?glassFinish:mode==='polish'?barFinish:''}
    if(wp.x< -3.5 && wp.y>1.1 && wp.y<2.88 && wp.z< -5. && wp.z> -13.8){
      outgoingLight+=vec3(.009,.008,.007)*pow(max(0.,dot(n,normalize(eye+vec3(.5,.54,.42)))),12.);
    }
    #include <opaque_fragment>`);
}

// Approximate wide reflected light sources at the mirror ray's intersection
// with their height. The lights travel across the varnish as the camera turns.
const floorFinish=`
    if(n.y>.98){
      vec2 q=wp.xz;
      float wear=texture2D(map,vMapUv).g;
      float tooth=texture2D(map,vMapUv*2.73+.21).r;
      vec2 ray=-eye.xz/max(.08,eye.y);
      vec2 spot=q+ray*2.45;
      spot.x+=(wear-.21)*1.31+(tooth-.43)*.51;
      float distanceFactor=1.+.063*length(ray);
      float dx=(spot.x+.37)/distanceFactor;
      float core=exp(-dx*dx*2.48);
      float broad=exp(-dx*dx*.45);
      float depth=-spot.y;
      float lane=smoothstep(-2.8,3.,depth)*(1.-smoothstep(17.,29.,depth));
      float breaks=.74+.22*cos(depth*1.5)+.1*cos(depth*2.88);
      float coverage=clamp(.39+wear*1.53+tooth*.31,.21,1.14);
      vec3 pools=vec3(1.,.813,.64)*(.67*core+.193*broad)*lane*breaks;
      vec2 front=q+ray*1.75;
      float windowLight=exp(-front.x*front.x*.42-front.y*front.y*.045);
      float blue=exp(-pow(abs(front.x+1.38),2.)*3.-front.y*front.y*.048);
      pools+=vec3(.48,.409,.31)*windowLight+vec3(.12,.12,.52)*blue;
      vec2 pend=q+ray*2.1;
      float pendX=pend.x+1.81;
      float pendZ=mod(pend.y+.39,1.98)-.99;
      pools+=vec3(.20,.15,.085)*exp(-pendX*pendX*1.7-pendZ*pendZ*.98)*step(-14.,pend.y)*step(pend.y,-4.);
      float aisle=exp(-pow(abs(q.x+.18),2.)*.79);
      float toe=1.-.39*exp(-pow(abs(q.x+1.68),2.)*4.)*step(-13.9,q.y)*step(q.y,-4.9);
      outgoingLight*=vec3(1.68,1.68,1.57)*toe;
      outgoingLight+=toe*coverage*(pools+vec3(.105,.079,.051)*aisle*(1.-eye.y)+vec3(.074,.051,.036)*clamp(1.-abs(q.x)*.39,0.,1.));
    }`;

const glassFinish=`
    vec3 ref=reflect(-eye,n);
    float glint=pow(max(0.,1.-abs(ref.z-.34)),23.)+.64*pow(max(0.,1.-abs(ref.z+.66)),17.);
    float rim=pow(1.-abs(dot(n,eye)),3.);
    float glitter=pow(max(0.,dot(ref,normalize(vec3(.68,.59,-.51)))),54.);
    float source=.69+.31*sin(wp.z*17.+wp.y*7.);
    outgoingLight+=vec3(1.,.888,.69)*(glint*.227*source+glitter*2.2+.117*rim);
    outgoingLight+=vec3(.29,.49,.39)*pow(max(0.,ref.x),19.)*.166;
`;
const barFinish=`
    vec3 ref=reflect(-eye,n);
    float fresnel=pow(1.-abs(dot(n,eye)),3.);
    vec2 pos=wp.xz+ref.xz*1.07/max(.06,ref.y);
    float lamp=mod(pos.y+.36,1.98)-.99;
    float k=exp(-pow(abs(pos.x+1.8),2.)*5.-lamp*lamp*2.);
    float neon=exp(-pow(abs(pos.y+7.),2.)*7.-pow(abs(pos.x+3.66),2.)*1.2);
    float edgeLight=pow(abs(n.y),3.)*(.64+.36*cos(wp.z*3.2));
    outgoingLight+=vec3(.64,.53,.431)*(.46*k+fresnel*edgeLight*.59+sheen*.73);
    outgoingLight+=vec3(.5,.096,.234)*neon;
`;
const seatFinish=`
    vec3 ref=reflect(-eye,n);
    float crown=max(0.,n.y);
    float wrap=pow(1.-abs(dot(eye,n)),3.);
    float strip=pow(max(0.,1.-abs(ref.y-.51)*.6),12.);
    float gloss=pow(max(0.,dot(ref,normalize(vec3(-.86,.51,.13)))),24.);
    outgoingLight*=.74+.39*crown;
    outgoingLight+=vec3(1.,.902,.829)*(.13*wrap+.12*strip+.15*gloss+.09*crown*wrap);
`;
const leatherFinish=`
    vec3 lightRay=reflect(-eye,n);
    float glitter=pow(max(0.,dot(lightRay,normalize(vec3(-.34,.71,.6)))),22.);
    float strip=pow(max(0.,1.-abs(lightRay.y-.54)),14.);
    float edge=pow(1.-clamp(abs(dot(n,eye)),0.,1.),3.);
    outgoingLight*=vec3(1.34,1.02,1.05)*(.71+.29*smoothstep(.21,.44,wp.y));
    outgoingLight+=vec3(1.,.82,.72)*(.034*edge+.042*strip+.12*glitter);
`;
const noise=`
float wearHash(vec2 p){
  vec3 p3=fract(p.xyx*vec3(.1031,.11369,.13787));
  p3+=dot(p3,p3.yzx+19.19);
  return fract((p3.x+p3.y)*p3.z);
}
float wearNoise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(wearHash(i),wearHash(i+vec2(1,0)),f.x),mix(wearHash(i+vec2(0,1)),wearHash(i+vec2(1,1)),f.x),f.y);
}
`;
function patina(mode){
  return `
    vec2 uvWall=vec2(wp.x+wp.z,wp.y);
    float dirt=wearNoise(uvWall*2.4)*.44+wearNoise(uvWall*8.6)*.28+wearNoise(uvWall*33.)*.18+wearNoise(uvWall*104.)*.1;
    float sheenWall=wearNoise(uvWall*vec2(15.,.86));
    float graze=pow(1.-abs(dot(eye,n)),2.);
    float smudge=smoothstep(.11,.39,wp.y)*(1.-smoothstep(.88,1.18,wp.y));
    ${mode==='paint'?`
      outgoingLight*=(.41+dirt*.73+sheenWall*.4)*(.67+.35*smudge);
      outgoingLight+=vec3(.05,.044,.021)*graze*sheenWall;
    `:mode==='masonry'?`
      vec2 warp=(vec2(wearNoise(uvWall*14.),wearNoise(uvWall*24.))-.5)*.009;
      vec3 original=texture2D(map,vMapUv).rgb;
      vec3 clay=texture2D(map,vMapUv+warp).rgb;
      outgoingLight=outgoingLight/(.004+original)*(.004+clay);
      outgoingLight*=vec3(.94,.99,.94)*(.17+1.62*dirt);
      outgoingLight+=vec3(.057,.045,.034)*smoothstep(.56,.77,dirt);
    `:`
      outgoingLight*=vec3(1.,.94,.87)*(.42+.96*dirt+.14*sheenWall);
      outgoingLight*=.64+.36*smoothstep(1.15,1.39,wp.y);
    `}
  `;
}
