import * as T from 'three'

// Continuous cloth over the mattress with a softly rounded turn at the edges.
export function bedding(scene:T.Scene){
  const {sin,cos,abs,max,exp,PI}=Math
  const smooth=(v:number)=>{const t=T.MathUtils.clamp(v,0,1);return t*t*(3-2*t)}
  function drape(u:number,r:number){
    const arc=Math.min(u/r,PI/2)
    return [r*sin(arc),r*(1-cos(arc))+max(0,u-r*PI/2)]
  }
  const geo=new T.PlaneGeometry(1,1,256,240)
  const p=geo.attributes.position
  const colors:number[]=[]
  for(let i=0;i<p.count;i++){
    const u=p.getX(i)*3.36, v=(.5-p.getY(i))*2.85
    const a=max(0,abs(u)-1.07), b=max(0,v-2.22)
    const [sx,dy]=drape(a,.172),[sz,dz]=drape(b,.185)
    const side=smooth(a/.26), foot=smooth(b/.26)
    const corner=side*foot
    let x=u-Math.sign(u)*(a-sx), z=v-.59-b+sz
    x+=Math.sign(u)*side*(.016*sin(v*15)+.014*sin(v*7)+corner*.055)
    z+=foot*(.014*sin(u*14+.6)+.013*sin(u*6)+corner*.037)
    const edge=Math.min(1.68-abs(u),2.85-v)
    const tuck=exp(-((x/.42)**2+((z-1.36)/.38)**2))
    const quilt=abs(sin(PI*(u+v)/.43)*sin(PI*(u-v)/.43))
    const cuff=1-smooth((v-.26)/.045)
    const h=3.109-Math.max(dy,dz)+.036*Math.sqrt(quilt)*(1-cuff)
      +.018*sin(8*u+3*v)+.012*cos(14*v-5*u)+.023*sin(5*u-2*v)
      +.042*cuff+.038*exp(-(((v-.27)/.055)**2))
      +.095*tuck+.024*tuck*cos(19*x+6*z)
      +.016*(side+foot)*sin(10*u+9*v)
    p.setXYZ(i,x,h,z)
    const stripe=(edge>.065&&edge<.108)||(edge>.14&&edge<.161)
    const color=new T.Color(edge<.03?0x09667e:stripe?0x9af6e0:v<.255?0x66dcca:v<.30?0x1398a7:0x12aabc)
    color.multiplyScalar(.87+.13*Math.sqrt(quilt))
    colors.push(...color.toArray())
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const cloth=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.94,side:T.DoubleSide}))
  cloth.castShadow=cloth.receiveShadow=true
  scene.add(cloth)
}
