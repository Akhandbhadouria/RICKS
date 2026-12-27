import * as T from 'three'
import {at,ramp} from './layout'

// The stream travels down the nozzle's own -Y axis. Density, light and flow
// depend on the narration frame, including when stills are rendered out of order.
const turbulence = `
float hash31(vec3 p) {
  p=fract(p*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float noise3(vec3 p){
  vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  vec2 a=vec2(0.,1.);
  return mix(mix(mix(hash31(i),hash31(i+a.yxx),f.x),mix(hash31(i+a.xyx),hash31(i+a.yyx),f.x),f.y),
             mix(mix(hash31(i+a.xxy),hash31(i+a.yxy),f.x),mix(hash31(i+a.xyy),hash31(i+a.yyy),f.x),f.y),f.z);
}
float eddies(vec3 p){return noise3(p)*.59+noise3(2.14*p+13.2)*.28+noise3(4.71*p+31.7)*.13;}
`
export function burn(f:number,upper:boolean){
  const pulse=(a:number,b:number)=>ramp(f,at[a]-4,at[a]+1)*(1-ramp(f,at[b]-7,at[b]))
  if(upper)return pulse(31,33)
  const sputter=ramp(f,at[18],at[19])*(.6+.28*Math.sin(f*1.27))
  return ramp(f,at[14]-5,at[14])*(1-ramp(f,at[19],at[19]+7))*(1-sputter)+pulse(22,23)+pulse(27,28)
}

export function makeJet(parent:T.Group,upper:boolean){
  const root=new T.Group()
  parent.add(root)
  root.position.y=-.498
  root.userData.vqSkip=true
  const uniforms={clock:{value:0},power:{value:1},vacuum:{value:upper?1:0}}
  // Only the bounds are meshed. Integrate emission and extinction along the
  // view ray through the jet. The outer mixing layer is translucent.
  const mat=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      varying vec3 entry, eye;
      void main(){
        entry=position;
        eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 entry, eye;
      uniform float clock,power,vacuum;
      ${turbulence}
      void main(){
        vec3 dir=normalize(entry-eye);
        vec3 bound=vec3(.82,1.,.82);
        vec3 dist=(sign(dir)*bound-(entry+vec3(0.,1.,0.)))/(dir+vec3(.000001));
        float stepLen=min(dist.x,min(dist.y,dist.z))/28.;
        if(stepLen<=0.)discard;
        vec3 rgb=vec3(0.);float alpha=0.;
        for(int i=0;i<28;i++){
          vec3 p=entry+dir*((float(i)+.5)*stepLen);
          float h=-p.y*.5;
          vec3 flow=vec3(p.xz*8.,h*4.4-clock*4.7);
          float n=eddies(flow+vec3(.43*sin(clock*5.+h*8.),0.,0.));
          float curl=(noise3(flow*.61+7.)-.5);
          vec2 axis=p.xz+h*h*vec2(.15*curl,.06*sin(21.*h-clock*13.));
          float r=length(axis);
          float shock=cos(32.*h-3.*h*h+.32*sin(clock*9.));
          float width=.233+.074*smoothstep(0.,.11,h)+vacuum*.13*h
             +.025*shock*(1.-h)-.22*pow(h,1.26);
          float edge=r/width+(n-.5)*(.32+1.7*h)+curl*.48*h;
          float end=1.-smoothstep(.45,1.,h+.63*(n-.5));
          float body=(1.-smoothstep(.46,1.21,edge))*end;
          float core=(1.-smoothstep(.08,.81,edge+.36*h-.072*shock))*(1.-smoothstep(.16,.81,h));
          float fringe=exp(-r*r/(.095+.045*h))*end;
          float density=body*7.2+fringe*.88+core*10.;
          float k=1.-exp(-density*stepLen*power);
          vec3 rim=mix(vec3(1.35,.055,.003),vec3(2.6,.48,.013),body);
          vec3 hot=mix(vec3(4.,1.52,.14),vec3(5.1,4.2,2.35),core);
          vec3 col=mix(rim,hot,smoothstep(.23,.95,body-.32*h));
          col=mix(col,vec3(2.35,3.35,5.6),(.85+.12*shock)*(1.-smoothstep(.01,.19+.17*vacuum,h))*body);
          rgb+=(1.-alpha)*k*col;
          alpha+=(1.-alpha)*k;
        }
        if(alpha<.006)discard;
        gl_FragColor=vec4(rgb/max(.001,alpha),alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})
  const jet=new T.Mesh(new T.BoxGeometry(1.64,2,1.64).translate(0,-1,0),mat)
  jet.renderOrder=9
  const light=new T.PointLight('#ff9c43',0,2.8)
  light.position.set(0,-.19,.22)
  root.add(jet,light)
  return (f:number)=>{
    const thrust=burn(f,upper)
    root.visible=thrust>.001
    uniforms.clock.value=f/30
    uniforms.power.value=thrust
    const pulse=1+.034*Math.sin(f*.83)+.025*Math.sin(f*1.47)
    const width=.62+.38*Math.sqrt(thrust)
    root.scale.set(width,(upper?1.06:.96)*pulse*(.08+.92*thrust),width)
    light.intensity=1.42*thrust*pulse
  }
}

// Re-entry is a bow of hot gas swept up the sides, separate from engine thrust.
export function makePlasma(heat:T.Group){
  const curve=Array.from({length:65},(_,i)=>{
    const v=i/64, r=1.32*Math.sin(Math.min(1,v/.42)*Math.PI/2)+.32*v*v
    return new T.Vector2(r,-1.49+.38*Math.pow(Math.min(1,v/.42),3)+1.74*Math.max(0,(v-.42)/.58))
  })
  const clock={value:0},power={value:0}
  const mat=new T.ShaderMaterial({uniforms:{clock,power},transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`varying vec3 p;varying float h;
      void main(){p=position;h=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 p;varying float h;uniform float clock,power;
      ${turbulence}
      void main(){
        float n=eddies(vec3(p.xz*6.,h*3.7-clock*4.6));
        float band=1.-smoothstep(.36,1.,h+(n-.5)*.79);
        float peak=exp(-pow(abs(h-.32)*6.,2.));
        float a=power*(.87*band+.12*peak)*(1.-smoothstep(.74,1.,h));
        vec3 c=mix(vec3(1.1,.027,.002),vec3(3.4,.47,.015),band);
        c+=vec3(2.5,2.,.63)*peak;
        gl_FragColor=vec4(c,a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})
  const shell=new T.Mesh(new T.LatheGeometry(curve,96),mat)
  heat.userData.vqSkip=true
  shell.renderOrder=9
  const light=new T.PointLight('#ff5e22',0,4.5)
  light.position.set(0,-1.44,1.4)
  heat.add(shell,light)
  return (f:number,start:number)=>{
    clock.value=f/30
    power.value=ramp(f,start,start+5)*(1-ramp(f,at[40],at[41]-4))
    heat.visible=power.value>0
    light.intensity=power.value*(6+.45*Math.sin(f*.83))
  }
}
