import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {bar} from './layout.mjs';
import {wood} from './surfaces.mjs';

// Same horizontal plane across all five top slabs. Draw reflected light over
// the visible wood, keeping the inlaid strips, glasses and raised lip opaque.
export function varnish(scene){
  const {front:f,end:e,rail:r,width}=bar;
  const left=r-width,gate=left-.421;
  const path=new T.Shape();
  path.moveTo(gate,f);
  path.lineTo(r-.187,f);path.lineTo(r,f+.187);
  path.lineTo(r,e-.187);path.lineTo(r-.187,e);
  path.lineTo(gate,e);path.lineTo(gate,e-.693);path.lineTo(left,e-.693);
  path.lineTo(left,f+.693);path.lineTo(gate,f+.693);path.closePath();
  const layer=new Reflector(new T.ShapeGeometry(path),{
    textureWidth:768,textureHeight:432,multisample:0,
    shader:{
      name:'Aged lacquer',
      uniforms:{color:{value:null},textureMatrix:{value:null},tDiffuse:{value:null},grain:{value:null}},
      vertexShader:`
        uniform mat4 textureMatrix;
        varying vec4 screenUv;
        varying vec3 world;
        void main(){
          screenUv=textureMatrix*vec4(position,1.);
          world=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
        }`,
      fragmentShader:`
        uniform sampler2D tDiffuse,grain;
        varying vec4 screenUv;
        varying vec3 world;
        void main(){
          vec3 toEye=normalize(cameraPosition-world);
          float grazing=pow(1.-clamp(toEye.y,0.,1.),4.);
          vec2 p=world.zx*vec2(.7,1.4);
          float scratch=texture2D(grain,p).g;
          float stain=texture2D(grain,p*1.7+.49).r;
          vec2 uv=screenUv.xy/screenUv.w+vec2(.006*(stain-.68),.019*(scratch-.54));
          vec2 o=vec2(.0017,.0035)*(.55+stain);
          vec3 a=texture2D(tDiffuse,uv).rgb*.3;
          a+=.175*(texture2D(tDiffuse,uv+o).rgb+texture2D(tDiffuse,uv-o).rgb+
               texture2D(tDiffuse,uv+vec2(o.x,-o.y)).rgb+texture2D(tDiffuse,uv+vec2(-o.x,o.y)).rgb);
          float alpha=(.18+.39*grazing)*clamp(.34+scratch*1.19,.3,1.);
          gl_FragColor=vec4(a*vec3(1.18,1.09,1.02),alpha);
          #include <colorspace_fragment>
        }`
    }
  });
  layer.position.y=1.11565;
  layer.rotation.x=-Math.PI/2;
  layer.material.uniforms.grain.value=wood;
  layer.material.transparent=true;
  layer.material.depthWrite=false;
  layer.renderOrder=-1;
  const target=layer.getRenderTarget();
  target.texture.type=T.UnsignedByteType;
  scene.add(layer);
  // The long thin slab's bounding sphere extends well into the booth aisle.
  // Test its real extents to skip the reflected render when facing away.
  const bounds=new T.Box3(new T.Vector3(gate,1.115,-e),new T.Vector3(r,1.117,-f));
  const frustum=new T.Frustum(),vp=new T.Matrix4();
  return (camera,fast)=>{
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    layer.visible=!fast&&frustum.intersectsBox(bounds);
  };
}
