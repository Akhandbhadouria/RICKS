import * as T from 'three'
import {PostChain} from '../film/postfx'
import {nightFX} from './studio'

// Alpha-tested cards must have the same silhouettes in colour, AO and focus depth.
// Attribute 0 is reserved for ordinary geometry without this vertex stream.
export function daylight(gl:T.WebGLRenderer,s:T.Scene,cam:T.PerspectiveCamera,cards:T.Mesh[],w:number,h:number){
 const fx={...nightFX,exposure:1.16,
  ao:{...nightFX.ao!,radius:.145,blend:.27,thickness:.048},
  bloom:{strength:.065,radius:.29,threshold:1.14},
  dof:{aperture:.00048,maxblur:.003,bgOnly:true},
  grade:{...nightFX.grade!,sat:.986,vib:.035,contrast:.055,lift:[.004,.006,.011] as [number,number,number],
   shadowTint:[-.016,.005,.03] as [number,number,number],hiTint:[.023,.012,-.012] as [number,number,number],vignette:.075}}
 gl.toneMapping=fx.toneMapping!;gl.toneMappingExposure=fx.exposure
 const chain=new PostChain(gl,s,cam,w,h,fx)
 const maps=cards.map((m,i)=>{
  m.geometry.setAttribute('cardId',new T.BufferAttribute(new Float32Array(m.geometry.attributes.position.count).fill(i+1),1))
  return {value:null as T.Texture|null}
 })
 for(const material of [(chain.ao as any).normalMaterial,(chain.dof as any).materialDepth]){
  material.onBeforeCompile=(shader:any)=>{
   shader.vertexShader='attribute float cardId; varying vec3 cardUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncardUV=vec3(uv,cardId);')
   let def='varying vec3 cardUV;\n',mask=''
   maps.forEach((u,i)=>{
    shader.uniforms['cut'+i]=u;def+='uniform sampler2D cut'+i+';\n'
    mask+='if(abs(cardUV.z-'+(i+1)+'.)<0.1 && texture2D(cut'+i+',cardUV.xy).a<.38)discard;\n'
   })
   shader.fragmentShader=def+shader.fragmentShader.replace('void main() {','void main() {\n'+mask)
  }
 }
 return (distance:number)=>{
  maps.forEach((u,i)=>u.value=(cards[i].material as T.MeshStandardMaterial).map)
  chain.render(distance)
 }
}
