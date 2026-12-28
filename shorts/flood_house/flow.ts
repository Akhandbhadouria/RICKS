import * as T from 'three'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import {RealWorld} from '../../kit/real/world'
import {water,river,ramp,section} from './layout'

// One continuous kit river. Fine cells near the breach and coarser cells beyond the houses.
export function floodFlow(world:RealWorld){
 const mesh=world.water({path:[[-75,0],[0,0],[75,0]],width:120,speed:.87})
 const m=mesh.material,g=mesh.geometry,compile=m.onBeforeCompile.bind(m)
 const nx=226,nz=176,N=(nx+1)*(nz+1),P=new Float32Array(N*3),flow=new Float32Array(2*N),index:number[]=[]
 for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
  const n=i*(nz+1)+j
  P[3*n]=i===0?-78:i===nx?78:(i-113)*.08
  P[3*n+2]=j===0?-75:j===nz?75:(j-74)*.08
  if(i<nx&&j<nz)index.push(n,n+1,n+nz+1,n+nz+1,n+1,n+nz+2)
 }
 g.setIndex(index);g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('flow',new T.BufferAttribute(flow,2));g.setAttribute('rim',new T.BufferAttribute(new Float32Array(N).fill(.8),1))
 g.deleteAttribute('normal');g.computeVertexNormals();mesh.frustumCulled=false
 const mirror=new Reflector(new T.PlaneGeometry(),{textureWidth:360,textureHeight:640,clipBias:.002,multisample:0})
 mirror.rotation.x=-Math.PI/2
 const back=new T.WebGLRenderTarget(432,768,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(432,768)})
 const U={sec:{value:0},cutaway:{value:0},storm:{value:1},surge:{value:0},leak:{value:0},reflection:{value:mirror.getRenderTarget().texture},projectionR:(mirror.material as T.ShaderMaterial).uniforms.textureMatrix,behind:{value:back.texture},bed:{value:back.depthTexture},planes:{value:new T.Vector2()}}
 // Oblique planar reflection and the undistorted bed, captured only for the colour pass.
 mesh.onBeforeRender=(gl,scene,cam,geo,mat,group)=>{
  if(scene.overrideMaterial||mat!==m)return
  const camera=cam as T.PerspectiveCamera
  U.planes.value.set(camera.near,camera.far)
  const rt=gl.getRenderTarget(),sh=gl.shadowMap.autoUpdate
  mesh.visible=false;gl.shadowMap.autoUpdate=false
  try{
   mirror.onBeforeRender(gl,scene,cam,geo,mirror.material as T.Material,group)
   gl.setRenderTarget(back);gl.clear();gl.render(scene,cam)
  }finally{gl.setRenderTarget(rt);gl.shadowMap.autoUpdate=sh;mesh.visible=true}
 }
 m.transparent=false;m.side=T.FrontSide;m.roughness=.26;m.envMapIntensity=.43
 m.customProgramCacheKey=()=> 'maas-continuous'
 m.onBeforeCompile=(s,r)=>{
  compile(s,r);Object.assign(s.uniforms,U)
  s.vertexShader='varying vec4 screenPos;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n screenPos=gl_Position;')
  s.fragmentShader=`
  varying vec4 screenPos;
  uniform float sec,cutaway,storm,surge,leak;
  uniform sampler2D reflection,behind,bed;
  uniform mat4 projectionR;
  uniform vec2 planes;
  float hashWet(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);}
  vec2 impact(vec2 p){
   vec2 id=floor(p),v=fract(p)-.3-.4*vec2(hashWet(id),hashWet(id+5.));
   float time=fract(sec*1.8+hashWet(id+18.)),d=length(v)-.29*time;
   return v/max(.01,length(v))*sin(d*104.)*exp(-abs(d)*32.)*(1.-time);
  }
  float depthAt(vec2 uv){return planes.x*planes.y/(planes.y-texture2D(bed,uv).x*(planes.y-planes.x));}
  `+s.fragmentShader.replace('float sp =',`
   if(vWp.x>.31 && vWp.x<6.97 && vWp.z<.15+cutaway && vWp.z> -4.98) discard;
   float sp =`).replace(/float deep = smoothstep[^\n]*/,`
   vec2 pos=vWp.xz;
   vec2 uv=screenPos.xy/screenPos.w*.5+.5;
   float dep=max(0.,depthAt(uv)-screenPos.w);
   if(sec<12.27 && pos.y<2.94 && pos.y>.12 && pos.x<1.4 && texture2D(tH,pos*.24).r<.42 && dep<.16)discard;
   float dist1=length((pos-vec2(-2.,2.52))*vec2(.82,.57));
   float dist2=length((pos-vec2(2.,2.67))*vec2(1.9,.74));
   float whirl=surge*exp(-dist1*dist1*.93)+leak*exp(-dist2*dist2*1.6);
   vec2 drift=pos*.55-vec2(.13,-.23)*sec;
   float crest=surge*exp(-pow(abs(length(pos-vec2(-2.,3.13))-(sec*30.-369.)*.099)*1.64,2.));
   vec2 ripple=texture2D(tN,drift*.65).xy-texture2D(tN,drift.yx*1.52+sec*.04).yx;
   vec2 rings=storm*(impact(pos*1.94)+impact(pos*3.12+1.7))*smoothstep(-.5,1.,pos.y);
   vec2 slope=(vec2(.028*sin(18.*pos.x+12.*pos.y+sec),.056*cos(23.*pos.y+3.*sec+sin(pos.x*17.)))+nn*.39+ripple*1.23)*(.68+whirl*.56)+rings*.092;
   float fleck=texture2D(tH,drift*.63).r+texture2D(tH,drift.yx*1.7).r*.54;
   float wake=length((pos-vec2(-3.82,1.17))*vec2(.78,1.13));
   slope+=.045*vec2(cos(52.*wake-sec*14.),sin(52.*wake-sec*14.))*exp(-abs(wake-.44)*6.)*surge;
   float foamLine=(1.-smoothstep(.015,.145,dep))*(.055+.51*whirl);
   float bubbles=clamp(foamLine+(whirl+.39*crest)*(.038+smoothstep(.63,1.02,fleck+length(slope)*1.06)*.63)+length(rings)*.10,0.,.97);
   diffuseColor.rgb=mix(vec3(.101,.147,.126),vec3(.036,.104,.118),smoothstep(.01,2.2,dep));
   `).replace('vec3(nn.x, 0.0, nn.y) * 1.5','vec3(slope.x, 0.0, slope.y)').replace('#include <opaque_fragment>',`
   vec2 refr=uv+slope*.036*min(dep,1.);
   if(depthAt(refr)<screenPos.w)refr=uv;
   vec3 through=texture2D(behind,refr).rgb;
   vec4 pr=projectionR*vec4(pos.x,-pos.y,0.,1.);
   vec2 suv=clamp(pr.xy/pr.w+slope*.24+normal.xy*.032,.002,.998);
   vec2 blur=vec2(.003,.006)*(1.+whirl);
   vec3 reflected=(texture2D(reflection,suv+blur).rgb+texture2D(reflection,suv-blur).rgb+
     texture2D(reflection,suv+vec2(blur.x,-blur.y)).rgb+texture2D(reflection,suv+vec2(-blur.x,blur.y)).rgb)*.25;
   reflected=mix(reflected,vec3(.21,.29,.33),.25);
   float grazing=1.-abs(dot(normal,normalize(vViewPosition)));
   float fresnel=.075+.49*pow(grazing,3.);
   vec3 body=mix(outgoingLight,through*vec3(.83,.95,.91),exp(-dep*3.8)*.74);
   outgoingLight=mix(body,reflected,clamp(fresnel+.033,.0,.53)*(1.-.66*whirl));
   outgoingLight=mix(outgoingLight,vec3(.62,.71,.69),bubbles);
   #include <opaque_fragment>`)
 }
 return (f:number)=>{
  const h=water(f),t=f/30,head=Math.max(0,river(f)-h)*(1-ramp(f,393,430))
  const surge=ramp(f,368,379)*(1-ramp(f,398,445)),leak=ramp(f,117,136)*(1-ramp(f,369,419))
  U.sec.value=t;U.storm.value=1-ramp(f,806,1530);U.cutaway.value=section(f)*1.14;U.surge.value=surge;U.leak.value=leak
  mirror.position.y=h+head*(1-ramp(f,370,401));mirror.updateMatrixWorld()
  for(let n=0;n<N;n++){
   const x=P[n*3],z=P[3*n+2],dx=x+2,run=Math.max(0,3.13-z),d=Math.hypot(dx,run)
   const open=(1-ramp(Math.abs(dx),.33,1.05))*ramp(f,369,386)
   const slot=(1-ramp(Math.abs(x-2),.19,.4))*leak
   const a=ramp(z,2.95,3.19),b=ramp(z,1.87,3.18)*open,c=ramp(z,2.05,3.17)*slot
   const jet=surge*ramp(f-4*d,369,383)*Math.exp(-.5*d*d)+slot*Math.exp(-run*run)
   const wave=surge*Math.exp(-((d-(f-369)*.099)**2)*3)
   const wet=ramp(h,-.05,.3)+a*(1-ramp(h,-.05,.3))
   const chop=Math.sin(10*x+6*z+6*t)*Math.cos(5*x-9*z-4*t)+.48*Math.sin(21*x+12*z+8*t)
   const puddle=.014*(1-ramp(f,90,210))*ramp(z,.18,.36)*(1-ramp(z,2.7,2.95))
   P[n*3+1]=Math.max(h,puddle-.04*(1-ramp(z,.12,.28)))+head*Math.max(a,b,c)+jet*(.047+.055*chop)+.079*wave+wet*(.012*chop+.016*Math.sin(3*x+4*z+t*3))
   flow[2*n]=.22+.38*a+jet*dx;flow[2*n+1]=-.11-jet*.75
  }
  g.attributes.position.needsUpdate=g.attributes.flow.needsUpdate=true;g.computeVertexNormals()
 }
}
