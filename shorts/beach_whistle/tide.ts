import * as T from 'three'
import {finish,seeded} from '../../kit/cinema/studio'
import {paint,mesh} from './stage'

export const clock={value:0}
export function beachFloor(scene,grain){
 const geo=new T.PlaneGeometry(45,30,420,288)
 geo.rotateX(-Math.PI/2)
 const v=geo.attributes.position,colors=[]
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),z=v.getZ(i)+13
  const wave=Math.sin(x*4+1.7*Math.sin(z*3))+Math.sin(z*13+x*2)*.34
  const mask=T.MathUtils.smoothstep(Math.abs(x)+Math.abs(z)*.28,1.9,4)
  v.setY(i,.018*wave*mask-.003)
  const wet=1-T.MathUtils.smoothstep(z+.085*Math.sin(x*3),-1.95,-.94)
  colors.push(...new T.Color(0xffffff).lerp(new T.Color(0xc49572),wet).multiplyScalar(.96+.034*wave).toArray())
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 const bump=grain.clone();bump.colorSpace=T.NoColorSpace
 mesh(scene,geo,new T.MeshStandardMaterial({map:grain,bumpMap:bump,bumpScale:.019,roughness:.88,vertexColors:true}),0,0,13).castShadow=false
}
export function water(mat){
 mat.onBeforeCompile=shader=>{
  shader.uniforms.beachTime=clock
  shader.fragmentShader='uniform float beachTime;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
  #include <normal_fragment_maps>
  vec3 pos=-vViewPosition;
  vec2 p=(transpose(mat3(viewMatrix))*pos+cameraPosition).xz;
  float swell=sin(p.y*9.+p.x*1.5+beachTime*1.8);
  float ripple=sin(p.y*42.+swell*2.+p.x*6.+beachTime*3.)*.6+sin(p.y*22.-p.x*3.+beachTime*1.3);
  normal=normalize(normal+vec3(.05*swell,.072*ripple,0.));
  float grazing=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.45,.8,1.),grazing*.26);
  diffuseColor.rgb*=.93+.055*ripple;
  `)
 }
}
export function foam(scene,spots){
 const batch=new T.InstancedMesh(new T.SphereGeometry(1,10,6),new T.MeshStandardMaterial({color:0xe5ffff}),spots.length)
 const m=new T.Object3D()
 spots.forEach(([x,z,w,h,d],i)=>{m.position.set(x,.012,z);m.scale.set(w,h,d);m.updateMatrix();batch.setMatrixAt(i,m.matrix)})
 scene.add(batch)
 batch.material.onBeforeCompile=shader=>{
  shader.uniforms.beachTime=clock
  shader.vertexShader='uniform float beachTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  transformed.y+=1.25*sin(instanceMatrix[3].x*4.+instanceMatrix[3].z*6.+beachTime*2.);
  transformed.z+=1.4*sin(beachTime+instanceMatrix[3].x);
  `)
 }
}
const leaves=new Map()
export function frond(parent,length,b,color){
 if(!leaves.has(color)){
  const rng=seeded(32)
  const map=paint(512,192,c=>{
   c.strokeStyle='#d5eb99';c.lineWidth=5;c.beginPath();c.moveTo(0,96);c.lineTo(512,96);c.stroke()
   for(let j=0;j<46;j++)for(const side of [-1,1]){
    const x=j*10,h=(.82+.18*rng())*Math.sin(Math.PI*(x+8)/479)**.72*94*side
    c.fillStyle=rng()>.48?'#fffed6':'#cbdfbb';c.beginPath();c.moveTo(x,96);c.lineTo(x+14,96);c.lineTo(x+51,h+96);c.closePath();c.fill()
   }
  })
  const mat=new T.MeshStandardMaterial({color,map,alphaTest:.38,side:T.DoubleSide,roughness:.84})
  mat.onBeforeCompile=sh=>{
   sh.uniforms.beachTime=clock
   sh.vertexShader='uniform float beachTime;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.y+=.036*position.x*sin(beachTime*1.8+modelMatrix[3].x+position.x);')
  };leaves.set(color,mat)
 }
 const geo=new T.PlaneGeometry(1,1,20,4),v=geo.attributes.position
 for(let i=0;i<v.count;i++){const k=v.getX(i)+.5,z=v.getY(i);v.setXYZ(i,k*length,k*b-1.7*k*k-z*z*.46,z*.8)}
 geo.computeVertexNormals();mesh(parent,geo,leaves.get(color))
}
export function wood(color){
 const mat=finish('oak',12).clone();mat.color.set(color);mat.bumpScale=.006;mat.roughness=.76;return mat
}
