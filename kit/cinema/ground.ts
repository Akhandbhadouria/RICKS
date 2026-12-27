import * as T from 'three'
import {scatter,seeded,surfaceCanvas} from './studio'
/** Local XZ patch. Pass the road clearance field to preserve flat foundations and foot paths. */
export function groundPatch(width:number,depth:number,seed=19,clearance=(x:number,z:number)=>Math.abs(x)-.7){
 const rnd=seeded(seed),clamp=T.MathUtils.clamp
 const height=(x:number,z:number)=>T.MathUtils.smoothstep(clearance(x,z),0,1.2)*(.12*Math.cos(1.51*x+seed)*Math.sin(z*.91)+.038*Math.cos(z*4+x*3)+.016*Math.sin(z*12-x*6))
 const group=new T.Group(),geo=new T.PlaneGeometry(width,depth,128,128).rotateX(-Math.PI/2)
 const p=geo.attributes.position,col=new Float32Array(p.count*3)
 for(let i=0;i<p.count;i++)p.setY(i,height(p.getX(i),p.getZ(i)))
 geo.computeVertexNormals()
 for(let i=0;i<p.count;i++){
 const x=p.getX(i),z=p.getZ(i),h=p.getY(i),steep=1-geo.attributes.normal.getY(i)
 const c=new T.Color('#79543b').lerp(new T.Color('#d5b985'),clamp(-h*5,0,1))
 c.lerp(new T.Color('#79914c').lerp(new T.Color('#34553a'),clamp(.42-3*h,0,1)),T.MathUtils.smoothstep(clearance(x,z)+.13*Math.cos(8*z),-.12,.55))
 c.lerp(new T.Color('#837873'),T.MathUtils.smoothstep(steep,.02,.064)).multiplyScalar(.89+rnd()*.2).toArray(col,i*3)
 }
 geo.setAttribute('color',new T.BufferAttribute(col,3))
 const ground=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.93}));ground.receiveShadow=true;group.add(ground)
 const points=scatter(Math.min(650,Math.ceil(width*depth*5)),width,depth,.29,seed).map(([x,z])=>[x-width/2,z-depth/2]).filter(([x,z])=>clearance(x,z)>.38)
 const map=surfaceCanvas(128,128,d=>{
 d.fillStyle='#bccf68';for(let i=0;i<12;i++){d.beginPath();d.moveTo(60,128);d.quadraticCurveTo(32+rnd()*60,80,rnd()*128,rnd()*60);d.lineTo(69,128);d.fill()}
 })
 const grass=new T.InstancedMesh(new T.PlaneGeometry(.31,.34,1,4).translate(0,.17,0),new T.MeshStandardMaterial({map,alphaTest:.46,side:T.DoubleSide,roughness:.92}),points.length)
 const clock={value:0}
 grass.material.onBeforeCompile=s=>{s.uniforms.windTime=clock;s.vertexShader='uniform float windTime;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=.43*position.y*position.y*sin(windTime*2.+instanceMatrix[3].x+instanceMatrix[3].z);')}
 const pivot=new T.Object3D()
 points.forEach(([x,z],i)=>{pivot.position.set(x,height(x,z)-.018,z);pivot.rotation.y=6.28*rnd();pivot.scale.setScalar(.7+.7*rnd());pivot.updateMatrix();grass.setMatrixAt(i,pivot.matrix)})
 group.add(grass)
 return {group,height,update:(t:number)=>clock.value=t}
}
