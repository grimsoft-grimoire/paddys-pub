import * as T from 'three';

// One offscreen scene render. Reuse its depth for short-range contact shading,
// and the mip chain of the colour buffer for scattered light around lamps.
export function makeFinish(renderer){
  const size=new T.Vector2();
  const target=new T.WebGLRenderTarget(1,1,{
    minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true,
    depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)
  });
  const screen=new T.Scene(), ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const uniforms={sceneMap:{value:target.texture},depthMap:{value:target.depthTexture},
    pixel:{value:new T.Vector2()},cameraRange:{value:new T.Vector2()},projection:{value:1}};
  const material=new T.ShaderMaterial({
    depthWrite:false,depthTest:false,uniforms,
    vertexShader:`
      varying vec2 coord;
      void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,
    fragmentShader:`
      varying vec2 coord;
      uniform sampler2D sceneMap,depthMap;
      uniform vec2 pixel,cameraRange;
      uniform float projection;
      float zAt(vec2 p){
        float z=texture2D(depthMap,p).r;
        return cameraRange.x/(1.-z*(1.-cameraRange.x/cameraRange.y));
      }
      float closer(float z,vec2 offset,float r){
        float d=z-zAt(coord+offset);
        return smoothstep(.004+r*.12,.012+r*.78,d)*(1.-smoothstep(.08,.37,d));
      }
      float pubLuma(vec3 c){return dot(c,vec3(.26,.61,.13));}
      vec3 sampleColor(vec2 p){return textureLod(sceneMap,p,0.).rgb;}
      void main(){
        float z=zAt(coord);
        float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        float ao=0.;
        vec2 spin=vec2(cos(seed*3.14159),sin(seed*3.14159));
        for(int i=0;i<8;i++){
          float r=.011+float(i)*.017;
          vec2 o=spin*pixel*clamp(r*projection/z,1.45,64.);
          // Opposing samples cancel the slope of unobstructed planar surfaces.
          float a=closer(z,o,r),b=closer(z,-o,r);
          float across=abs(2.*z-zAt(coord+o)-zAt(coord-o));
          ao+=(a+b)*smoothstep(.002,.018,across);
          spin=mat2(-.737,.676,-.676,-.737)*spin;
        }
        vec3 center=sampleColor(coord);
        vec3 a=sampleColor(coord+pixel*vec2(-.58,-.58));
        vec3 b=sampleColor(coord+pixel*vec2(.58,-.58));
        vec3 c=sampleColor(coord+pixel*vec2(-.58,.58));
        vec3 d=sampleColor(coord+pixel*vec2(.58,.58));
        float edge=abs(pubLuma(a-d))+abs(pubLuma(c-b));
        vec3 col=mix(center,(a+b+c+d)*.25,.24+.52*smoothstep(.032,.32,edge));
        col*=max(.40,1.-ao*.094);
        vec3 small=textureLod(sceneMap,coord,3.).rgb;
        vec3 large=textureLod(sceneMap,coord,5.).rgb;
        col+=max(small-.39,vec3(0.))*.13+max(large-.235,vec3(0.))*.17;
        col=mix(col,vec3(pubLuma(col)),.097);
        vec2 p=coord-.5;
        col*=1.035-.43*dot(p,p);
        col+=vec3(.004,.004,.006);
        col+=vec3(seed-.5)*.027*sqrt(max(col,vec3(0.)));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }
    `});
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),material);
  quad.frustumCulled=false;screen.add(quad);
  return (scene,camera,fast)=>{
    if(fast){renderer.render(scene,camera);return}
    renderer.getDrawingBufferSize(size);
    target.setSize(size.x,size.y);
    uniforms.pixel.value.set(1/size.x,1/size.y);
    uniforms.cameraRange.value.set(camera.near,camera.far);
    uniforms.projection.value=.5*size.y*camera.projectionMatrix.elements[5];
    renderer.setRenderTarget(target);renderer.render(scene,camera);
    renderer.setRenderTarget(null);renderer.render(screen,ortho);
  };
}
